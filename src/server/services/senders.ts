import "server-only";
import { Prisma } from "@/generated/prisma/client";
import type {
  ActionResult,
  ResendDomainRow,
  SenderInput,
  SenderOption,
  SenderOverview,
} from "@/lib/types";
import { db } from "../db";
import {
  createDomain,
  deleteDomain,
  getConnectLink,
  getDomain,
  listDomains,
  ResendError,
  verifyDomain,
} from "../resend";
import type { CurrentUser } from "../session";
import { canEncryptTokens, decryptToken, encryptToken } from "../token-cipher";

/** There is a single Resend account, so its key has a fixed id. */
const KEY_ID = "resend";
const VERIFIED = "verified";
/** Each needs two requests, and Resend allows 10 per second. */
const MAX_DETAILS = 4;

const domainOf = (address: string) =>
  address.slice(address.lastIndexOf("@") + 1);

/** Turns an expected Resend failure into a message for the form. */
export async function reportResendErrors(
  task: () => Promise<ActionResult>,
): Promise<ActionResult> {
  try {
    return await task();
  } catch (error) {
    if (error instanceof ResendError) {
      return { ok: false, error: error.message };
    }
    throw error;
  }
}

// ---------- key ----------

export async function findResendKey() {
  const row = await db.resendKey.findUnique({ where: { id: KEY_ID } });
  if (!row) return null;
  try {
    return decryptToken(row.tokenEncrypted);
  } catch {
    throw new ResendError(
      "Không giải mã được key Resend. TOKEN_ENCRYPTION_KEY đã bị đổi, hãy lưu lại key.",
      true,
    );
  }
}

async function requireResendKey() {
  const key = await findResendKey();
  if (!key) throw new ResendError("Chưa có key Resend.", true);
  return key;
}

export async function saveResendKey(token: string): Promise<ActionResult> {
  if (!canEncryptTokens()) {
    return {
      ok: false,
      error:
        "Máy chủ thiếu TOKEN_ENCRYPTION_KEY nên chưa lưu được key an toàn.",
    };
  }
  // Fails when the key is wrong or may only send.
  await listDomains(token);
  const data = {
    tokenEncrypted: encryptToken(token),
    tokenLast4: token.slice(-4),
  };
  await db.resendKey.upsert({
    where: { id: KEY_ID },
    create: { id: KEY_ID, ...data },
    update: data,
  });
  return { ok: true };
}

export async function deleteResendKey() {
  await db.resendKey.deleteMany({ where: { id: KEY_ID } });
}

// ---------- domains on Resend ----------

async function loadDomains(key: string): Promise<ResendDomainRow[]> {
  const domains = await listDomains(key);
  const waiting = domains.filter(({ status }) => status !== VERIFIED);
  const details = await Promise.all(
    waiting.slice(0, MAX_DETAILS).map(async ({ id }) => {
      const [{ records }, connect] = await Promise.all([
        getDomain(key, id),
        // Only a shortcut: the records can still be copied without it.
        getConnectLink(key, id).catch(() => null),
      ]);
      return { id, records, connect };
    }),
  );
  return domains.map(({ id, name, status }) => {
    const detail = details.find((item) => item.id === id);
    return {
      id,
      name,
      verified: status === VERIFIED,
      connect: detail?.connect ?? null,
      records: (detail?.records ?? []).map((record) => ({
        type: record.type,
        name: record.name,
        value: record.value,
        priority: record.priority,
        verified: record.status === VERIFIED,
      })),
    };
  });
}

export async function addResendDomain(name: string): Promise<ActionResult> {
  await createDomain(await requireResendKey(), name);
  return { ok: true };
}

export async function verifyResendDomain(id: string): Promise<ActionResult> {
  await verifyDomain(await requireResendKey(), id);
  return { ok: true };
}

/** Sender addresses stay listed, but cannot send until it is verified again. */
export async function deleteResendDomain(id: string): Promise<ActionResult> {
  await deleteDomain(await requireResendKey(), id);
  return { ok: true };
}

// ---------- sender addresses ----------

export async function getSenderOverview(): Promise<SenderOverview> {
  const [key, senders] = await Promise.all([
    db.resendKey.findUnique({
      where: { id: KEY_ID },
      select: { tokenLast4: true },
    }),
    db.sender.findMany({
      orderBy: { address: "asc" },
      select: {
        id: true,
        address: true,
        name: true,
        _count: { select: { users: { where: { role: "USER" } } } },
      },
    }),
  ]);
  let domains: ResendDomainRow[] = [];
  let error = "";
  if (key) {
    try {
      domains = await loadDomains(await requireResendKey());
    } catch (cause) {
      if (!(cause instanceof ResendError)) throw cause;
      error = cause.message;
    }
  }
  const verified = new Set(
    domains.filter((domain) => domain.verified).map(({ name }) => name),
  );
  return {
    keyLast4: key?.tokenLast4 ?? null,
    error,
    domains,
    senders: senders.map(({ _count, ...sender }) => ({
      ...sender,
      userCount: _count.users,
      ready: verified.has(domainOf(sender.address)),
    })),
  };
}

/** Adds an address, or changes it when an id is given. */
export async function saveSender(
  id: string | null,
  { address, name }: SenderInput,
): Promise<ActionResult> {
  const domain = domainOf(address);
  const domains = await listDomains(await requireResendKey());
  const status = domains.find((item) => item.name === domain)?.status;
  if (status !== VERIFIED) {
    return {
      ok: false,
      error: status
        ? `${domain} chưa được xác minh trên Resend.`
        : `${domain} chưa có trên Resend. Hãy thêm domain trước.`,
    };
  }
  try {
    if (id) {
      await db.sender.update({ where: { id }, data: { address, name } });
    } else {
      await db.sender.create({ data: { address, name } });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
        return { ok: false, error: `${address} đã có trong danh sách.` };
      }
      if (error.code === "P2025") {
        return { ok: false, error: "Email này không còn tồn tại." };
      }
    }
    throw error;
  }
  return { ok: true };
}

export async function deleteSender(id: string) {
  await db.sender.deleteMany({ where: { id } });
}

/** Admins may use every address, others only the ones granted to them. */
export const usableSenders = (user: CurrentUser): Prisma.SenderWhereInput =>
  user.role === "ADMIN" ? {} : { users: { some: { id: user.id } } };

export async function listSenderOptions(
  user: CurrentUser,
): Promise<SenderOption[]> {
  return db.sender.findMany({
    where: usableSenders(user),
    orderBy: { address: "asc" },
    select: { id: true, address: true, name: true },
  });
}

export async function canSend(user: CurrentUser) {
  return (await db.sender.count({ where: usableSenders(user) })) > 0;
}
