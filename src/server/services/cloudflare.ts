import "server-only";
import { domainColor } from "@/lib/colors";
import type { ActionResult } from "@/lib/types";
import { CloudflareError } from "../cloudflare/client";
import {
  type Account,
  checkToken,
  createAddress,
  deleteAddress,
  enableEmailRouting,
  isApex,
  listAddresses,
  listWorkerRoutes,
  listZones,
  readMxStatus,
  type Zone,
} from "../cloudflare/email-routing";
import { db } from "../db";
import { canEncryptTokens, decryptToken, encryptToken } from "../token-cipher";

const SYNC_CONCURRENCY = 5;

/** Turns an expected Cloudflare failure into a message for the form. */
export async function reportCloudflareErrors<Result extends ActionResult>(
  task: () => Promise<Result>,
): Promise<Result | { ok: false; error: string }> {
  try {
    return await task();
  } catch (error) {
    if (error instanceof CloudflareError) {
      return { ok: false, error: error.message };
    }
    throw error;
  }
}

function readToken(encrypted: Uint8Array) {
  try {
    return decryptToken(encrypted);
  } catch {
    throw new CloudflareError(
      "Không giải mã được key đã lưu. TOKEN_ENCRYPTION_KEY đã bị đổi, hãy gỡ key và thêm lại.",
    );
  }
}

/** The zone behind a domain, or null when no key manages it. */
export async function findZone(domainId: string): Promise<Zone | null> {
  const domain = await db.domain.findUnique({
    where: { id: domainId },
    select: {
      name: true,
      parent: { select: { name: true } },
      cloudflareZoneId: true,
      cloudflareKey: { select: { tokenEncrypted: true } },
    },
  });
  if (!domain?.cloudflareZoneId || !domain.cloudflareKey) return null;
  return {
    name: domain.name,
    apex: domain.parent?.name ?? domain.name,
    zoneId: domain.cloudflareZoneId,
    token: readToken(domain.cloudflareKey.tokenEncrypted),
  };
}

async function listAccounts(): Promise<Account[]> {
  const domains = await db.domain.findMany({
    where: {
      cloudflareAccountId: { not: null },
      cloudflareKeyId: { not: null },
    },
    distinct: ["cloudflareAccountId"],
    select: {
      cloudflareAccountId: true,
      cloudflareKey: { select: { tokenEncrypted: true } },
    },
  });
  return domains.flatMap(({ cloudflareAccountId, cloudflareKey }) =>
    cloudflareAccountId && cloudflareKey
      ? [
          {
            accountId: cloudflareAccountId,
            token: readToken(cloudflareKey.tokenEncrypted),
          },
        ]
      : [],
  );
}

// ---------- keys ----------

export async function saveCloudflareKey(
  name: string,
  token: string,
): Promise<ActionResult> {
  if (!canEncryptTokens()) {
    return {
      ok: false,
      error:
        "Máy chủ thiếu TOKEN_ENCRYPTION_KEY nên chưa lưu được key an toàn.",
    };
  }
  const check = await checkToken(token);
  if (!check.zones || !check.rules || !check.addresses || !check.settings) {
    return { ok: false, error: "Token chưa đủ quyền." };
  }
  const key = await db.cloudflareKey.create({
    data: {
      name,
      tokenEncrypted: encryptToken(token),
      tokenLast4: token.slice(-4),
    },
  });
  try {
    await syncKey(key.id, token);
    await syncDestinations();
  } catch (error) {
    // Saving again must not leave the same key twice.
    await db.cloudflareKey.delete({ where: { id: key.id } });
    throw error;
  }
  return { ok: true };
}

// ---------- sync ----------

type RemoteZone = Awaited<ReturnType<typeof listZones>>[number];

async function syncZone(keyId: string, token: string, remote: RemoteZone) {
  const parentId = await syncDomain(keyId, token, remote, remote.name);
  const subdomains = await db.domain.findMany({
    where: { parentId },
    select: { name: true },
  });
  for (const { name } of subdomains) {
    await syncDomain(keyId, token, remote, name);
  }
}

/** Updates the apex or one of its subdomains and returns its id. */
async function syncDomain(
  keyId: string,
  token: string,
  remote: RemoteZone,
  name: string,
) {
  const zone: Zone = { token, zoneId: remote.id, name, apex: remote.name };
  const [mxStatus, routes] = await Promise.all([
    readMxStatus(zone),
    listWorkerRoutes(zone),
  ]);
  const synced = {
    cloudflareZoneId: remote.id,
    cloudflareAccountId: remote.account.id,
    cloudflareKeyId: keyId,
    lastSyncedAt: new Date(),
    mxStatus,
  };
  const domain = await db.domain.upsert({
    where: { name },
    create: { ...synced, name, color: domainColor(name) },
    update: synced,
    select: { id: true },
  });
  // Routes made on Cloudflare appear here; ones already known keep their setup.
  await db.router.createMany({
    data: routes.map((route) => ({
      ...route,
      domainId: domain.id,
      action: "STORE" as const,
    })),
    skipDuplicates: true,
  });
  return domain.id;
}

async function syncKey(keyId: string, token: string) {
  const zones = await listZones(token);
  for (let start = 0; start < zones.length; start += SYNC_CONCURRENCY) {
    await Promise.all(
      zones
        .slice(start, start + SYNC_CONCURRENCY)
        .map((zone) => syncZone(keyId, token, zone)),
    );
  }
  const gone = { notIn: zones.map(({ name }) => name) };
  await db.domain.updateMany({
    where: {
      cloudflareKeyId: keyId,
      OR: [{ parentId: null, name: gone }, { parent: { name: gone } }],
    },
    data: { cloudflareKeyId: null },
  });
}

export async function syncCloudflare(): Promise<ActionResult> {
  const keys = await db.cloudflareKey.findMany({
    select: { id: true, name: true, tokenEncrypted: true },
  });
  if (keys.length === 0) {
    return { ok: false, error: "Chưa có key Cloudflare nào." };
  }
  for (const key of keys) await syncKey(key.id, readToken(key.tokenEncrypted));
  await syncDestinations();
  return { ok: true };
}

export async function enableDomainMx(domainId: string): Promise<ActionResult> {
  const zone = await findZone(domainId);
  if (!zone) return { ok: false, error: "Domain này chưa gắn key Cloudflare." };
  await enableEmailRouting(zone);
  await db.domain.update({
    where: { id: domainId },
    data: { mxStatus: await readMxStatus(zone), isManaged: true },
  });
  return { ok: true };
}

/** Starts receiving mail on a subdomain of a connected domain. */
export async function addSubdomain(
  parentId: string,
  label: string,
): Promise<ActionResult> {
  const zone = await findZone(parentId);
  if (!zone || !isApex(zone)) {
    return { ok: false, error: "Domain này chưa gắn key Cloudflare." };
  }
  const suffix = `.${zone.apex}`;
  // Pasting the full name works as well.
  const name = label.endsWith(suffix) ? label : label + suffix;
  if (name.length > 253) return { ok: false, error: "Tên subdomain quá dài." };

  const existing = await db.domain.findUnique({
    where: { name },
    select: { cloudflareKeyId: true },
  });
  if (existing?.cloudflareKeyId) {
    return { ok: false, error: `${name} đã có trong danh sách.` };
  }
  await enableEmailRouting({ ...zone, name });

  const parent = await db.domain.findUniqueOrThrow({
    where: { id: parentId },
    select: {
      cloudflareZoneId: true,
      cloudflareAccountId: true,
      cloudflareKeyId: true,
    },
  });
  // Cloudflare has accepted the records; the next sync checks them in DNS.
  const data = {
    ...parent,
    parentId,
    mxStatus: "ACTIVE" as const,
    isManaged: true,
    lastSyncedAt: new Date(),
  };
  await db.domain.upsert({
    where: { name },
    create: { ...data, name, color: domainColor(name) },
    update: data,
  });
  return { ok: true };
}

// ---------- destination addresses ----------

export async function syncDestinations() {
  const accounts = await listAccounts();
  if (accounts.length === 0) return;
  const lists = await Promise.all(accounts.map(listAddresses));

  // An address shared by several accounts must be verified in each of them.
  const verifiedAt = new Map<string, Date | null>();
  for (const { email, verified } of lists.flat()) {
    const key = email.toLowerCase();
    const date = verified ? new Date(verified) : null;
    verifiedAt.set(key, verifiedAt.get(key) === null ? null : date);
  }
  await db.$transaction([
    ...[...verifiedAt].map(([email, date]) =>
      db.destination.upsert({
        where: { email },
        create: { email, verifiedAt: date },
        update: { verifiedAt: date },
      }),
    ),
    db.destination.updateMany({
      where: { email: { notIn: [...verifiedAt.keys()] } },
      data: { verifiedAt: null },
    }),
  ]);
}

/** Adds the address, or re-sends the link when it is still unverified. */
export async function requestVerification(
  email: string,
): Promise<ActionResult> {
  const accounts = await listAccounts();
  if (accounts.length === 0) {
    return {
      ok: false,
      error: "Hãy thêm key Cloudflare ở trang Domain trước.",
    };
  }
  for (const account of accounts) {
    const existing = (await listAddresses(account)).find(
      (address) => address.email.toLowerCase() === email,
    );
    if (existing?.verified) continue;
    // There is no resend call: only creating an address sends the email.
    if (existing) await deleteAddress(account, existing.id);
    await createAddress(account, email);
  }
  await syncDestinations();
  return { ok: true };
}
