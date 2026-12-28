import "server-only";
import { resolveMx } from "node:dns/promises";
import { z } from "zod";
import type { MxStatus } from "@/generated/prisma/enums";
import { CloudflareError, execute, getAll, getOne } from "./client";

/** The Email Worker that posts incoming mail to /api/v1/hook-mail. */
const WORKER = process.env.EMAIL_WORKER_NAME || "email-to-webhook";
export const CATCH_ALL = "*";

export type Zone = { token: string; zoneId: string; name: string };
export type Account = { token: string; accountId: string };

const zoneSchema = z.object({
  id: z.string(),
  name: z.string(),
  account: z.object({ id: z.string() }),
});
const settingsSchema = z.object({
  enabled: z.boolean(),
  status: z.string().optional(),
});
const actionsSchema = z.array(
  z.object({ type: z.string(), value: z.array(z.string()).nullish() }),
);
const ruleSchema = z.object({
  id: z.string(),
  enabled: z.boolean().default(true),
  priority: z.number().optional(),
  matchers: z.array(
    z.object({
      type: z.string(),
      field: z.string().optional(),
      value: z.string().optional(),
    }),
  ),
  actions: actionsSchema,
});
const catchAllSchema = z.object({
  enabled: z.boolean().default(false),
  actions: actionsSchema,
});
const addressSchema = z.object({
  id: z.string(),
  email: z.string(),
  verified: z.string().nullish(),
});

type Actions = z.output<typeof actionsSchema>;

const zonePath = (zone: Zone) => `/zones/${zone.zoneId}/email/routing`;
const addressPath = ({ accountId }: Account) =>
  `/accounts/${accountId}/email/routing/addresses`;

const usesWorker = (actions: Actions) =>
  actions.some(
    ({ type, value }) => type === "worker" && value?.includes(WORKER),
  );

const describe = (actions: Actions) =>
  actions
    .map(({ type, value }) => [type, ...(value ?? [])].join(" "))
    .join(", ");

export const listZones = (token: string) => getAll(token, "/zones", zoneSchema);

export const listAddresses = (account: Account) =>
  getAll(account.token, addressPath(account), addressSchema);

const listRules = (zone: Zone) =>
  getAll(zone.token, `${zonePath(zone)}/rules`, ruleSchema);

const getCatchAll = (zone: Zone) =>
  getOne(zone.token, `${zonePath(zone)}/rules/catch_all`, catchAllSchema);

const getSettings = (zone: Zone) =>
  getOne(zone.token, zonePath(zone), settingsSchema);

// ---------- token permissions ----------

export type TokenCheck = {
  zoneCount: number;
  zones: boolean;
  rules: boolean;
  addresses: boolean;
  settings: boolean;
};

async function isAllowed(call: Promise<object>) {
  try {
    await call;
    return true;
  } catch (error) {
    // Only a refusal says something about permissions.
    if (
      error instanceof CloudflareError &&
      (error.status === 401 || error.status === 403)
    ) {
      return false;
    }
    throw error;
  }
}

/** Reads only: Cloudflare offers no way to test edit rights without editing. */
export async function checkToken(token: string): Promise<TokenCheck> {
  const [first, ...rest] = await listZones(token);
  if (!first) {
    return {
      zoneCount: 0,
      zones: false,
      rules: false,
      addresses: false,
      settings: false,
    };
  }
  const zone = { token, zoneId: first.id, name: first.name };
  const [rules, addresses, settings] = await Promise.all([
    isAllowed(listRules(zone)),
    isAllowed(listAddresses({ token, accountId: first.account.id })),
    isAllowed(getSettings(zone)),
  ]);
  return { zoneCount: rest.length + 1, zones: true, rules, addresses, settings };
}

// ---------- MX ----------

async function hasForeignMx(domain: string) {
  try {
    const records = await resolveMx(domain);
    return records.some(
      ({ exchange }) =>
        exchange !== "" && !/\.mx\.cloudflare\.net\.?$/i.test(exchange),
    );
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : "";
    if (code === "ENODATA" || code === "ENOTFOUND") return false;
    throw new CloudflareError(`Không tra được bản ghi MX của ${domain}.`);
  }
}

export async function readMxStatus(zone: Zone): Promise<MxStatus> {
  if (await hasForeignMx(zone.name)) return "OTHER_PROVIDER";
  const { enabled, status } = await getSettings(zone);
  return enabled && status === "ready" ? "ACTIVE" : "MISSING";
}

export async function enableEmailRouting(zone: Zone) {
  // Adding records next to another provider's could break its mail delivery.
  if (await hasForeignMx(zone.name)) {
    throw new CloudflareError(
      `${zone.name} đang nhận mail qua dịch vụ khác. Hãy gỡ bản ghi MX cũ trước.`,
    );
  }
  await execute(zone.token, `${zonePath(zone)}/dns`, {
    method: "POST",
    body: { name: zone.name },
  });
}

// ---------- routing rules ----------

const workerActions = [{ type: "worker", value: [WORKER] }];

const conflict = (address: string, actions: Actions) =>
  new CloudflareError(
    `Cloudflare đã có rule cho ${address} (${describe(actions)}). Hãy xóa rule đó trên Cloudflare trước.`,
  );

async function findRule(zone: Zone, address: string) {
  const rules = await listRules(zone);
  return rules.find(({ matchers }) =>
    matchers.some(
      ({ field, value }) =>
        field === "to" && value?.toLowerCase() === address,
    ),
  );
}

const putCatchAll = (zone: Zone, enabled: boolean) =>
  execute(zone.token, `${zonePath(zone)}/rules/catch_all`, {
    method: "PUT",
    body: {
      name: "MailPost",
      enabled,
      matchers: [{ type: "all" }],
      actions: enabled ? workerActions : [{ type: "drop" }],
    },
  });

/** Sends an address to the Worker. Never takes over a rule made elsewhere. */
export async function saveRule(
  zone: Zone,
  localPart: string,
  enabled: boolean,
) {
  if (localPart === CATCH_ALL) {
    const current = await getCatchAll(zone);
    if (current.enabled && !usesWorker(current.actions)) {
      throw conflict("mọi địa chỉ khác", current.actions);
    }
    return putCatchAll(zone, enabled);
  }

  const address = `${localPart}@${zone.name}`;
  const existing = await findRule(zone, address);
  if (existing && !usesWorker(existing.actions)) {
    throw conflict(address, existing.actions);
  }
  const rules = `${zonePath(zone)}/rules`;
  await execute(zone.token, existing ? `${rules}/${existing.id}` : rules, {
    method: existing ? "PUT" : "POST",
    body: {
      name: `MailPost: ${address}`,
      enabled,
      priority: existing?.priority ?? 0,
      matchers: [{ type: "literal", field: "to", value: address }],
      actions: workerActions,
    },
  });
}

export async function removeRule(zone: Zone, localPart: string) {
  if (localPart === CATCH_ALL) {
    const current = await getCatchAll(zone);
    if (current.enabled && usesWorker(current.actions)) {
      await putCatchAll(zone, false);
    }
    return;
  }
  const existing = await findRule(zone, `${localPart}@${zone.name}`);
  if (existing && usesWorker(existing.actions)) {
    await execute(zone.token, `${zonePath(zone)}/rules/${existing.id}`, {
      method: "DELETE",
    });
  }
}

/** Addresses of this zone that already go to the Worker. */
export async function listWorkerRoutes(zone: Zone) {
  const [rules, catchAll] = await Promise.all([
    listRules(zone),
    getCatchAll(zone),
  ]);
  const suffix = `@${zone.name}`;
  const routes = rules
    .filter(({ actions }) => usesWorker(actions))
    .flatMap(({ enabled, matchers }) =>
      matchers.flatMap(({ field, value }) => {
        const address = value?.toLowerCase() ?? "";
        return field === "to" && address.endsWith(suffix)
          ? [{ localPart: address.slice(0, -suffix.length), enabled }]
          : [];
      }),
    );
  if (catchAll.enabled && usesWorker(catchAll.actions)) {
    routes.push({ localPart: CATCH_ALL, enabled: true });
  }
  return routes;
}

// ---------- destination addresses ----------

/** Cloudflare emails a verification link whenever an address is created. */
export const createAddress = (account: Account, email: string) =>
  execute(account.token, addressPath(account), {
    method: "POST",
    body: { email },
  });

export const deleteAddress = (account: Account, id: string) =>
  execute(account.token, `${addressPath(account)}/${id}`, {
    method: "DELETE",
  });
