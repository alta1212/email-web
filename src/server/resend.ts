import "server-only";
import { z } from "zod";

const API = "https://api.resend.com";
const TIMEOUT_MS = 20_000;
/** Attachments take longer to upload. */
const SEND_TIMEOUT_MS = 90_000;
/** Closest region to Vietnam. Resend does not allow changing it later. */
const REGION = "ap-northeast-1";

export type OutgoingEmail = {
  from: string;
  to: string[];
  cc: string[];
  bcc: string[];
  subject: string;
  text: string;
  html: string;
  attachments: { filename: string; content: string }[];
  headers: Record<string, string>;
};

/** Its message can be shown to the user. */
export class ResendError extends Error {
  constructor(
    message: string,
    /** False when the request may have taken effect despite the error. */
    readonly rejected: boolean,
  ) {
    super(message);
  }
}

const idSchema = z.object({ id: z.string() });
const errorSchema = z.object({ message: z.string() });
const domainSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string(),
});
const domainListSchema = z.object({
  data: z.array(domainSchema),
  has_more: z.boolean().default(false),
});
const connectLinkSchema = z.object({
  supported: z.boolean(),
  dns_provider: z.string().optional(),
  links: z
    .array(
      z.object({
        purpose: z.string(),
        url: z.url({ protocol: /^https$/ }),
      }),
    )
    .default([]),
});
const domainDetailSchema = domainSchema.extend({
  records: z
    .array(
      z.object({
        record: z.string(),
        name: z.string(),
        type: z.string(),
        value: z.string(),
        priority: z.number().optional(),
        status: z.string(),
      }),
    )
    .default([]),
});

function rejection(status: number, message: string) {
  if (/restricted to only send/i.test(message)) {
    return "Key Resend này chỉ có quyền gửi. Hãy dùng key có quyền Full access.";
  }
  if (status === 401 || /api key/i.test(message)) {
    return "Key Resend không hợp lệ.";
  }
  if (status === 429) return "Resend báo đã hết hạn mức, hãy thử lại sau.";
  if (/domain is not verified/i.test(message)) {
    return "Domain của email gửi chưa được xác minh trên Resend.";
  }
  return `Resend từ chối: ${message || status}`;
}

function parse<Schema extends z.ZodType>(schema: Schema, body: string) {
  try {
    return schema.parse(JSON.parse(body));
  } catch {
    return null;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "DELETE";
  body?: object;
  headers?: Record<string, string>;
  timeout?: number;
};

async function request<Schema extends z.ZodType>(
  key: string,
  path: string,
  schema: Schema,
  { method = "GET", body, headers, timeout = TIMEOUT_MS }: RequestOptions = {},
) {
  const unknown = new ResendError("Không nhận được phản hồi từ Resend.", false);
  let response: Response;
  let text: string;
  try {
    response = await fetch(API + path, {
      method,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...headers,
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(timeout),
    });
    text = await response.text();
  } catch {
    throw unknown;
  }
  if (response.status >= 500) throw unknown;
  if (!response.ok) {
    const reason = parse(errorSchema, text)?.message ?? "";
    throw new ResendError(rejection(response.status, reason), true);
  }
  const result = parse(schema, text);
  if (!result) throw unknown;
  return result;
}

/** Builds a From header; characters that would break it are dropped. */
export const formatSender = (name: string, address: string) =>
  `"${name.replace(/["\\<>\r\n]/g, "")}" <${address}>`;

/** The idempotency key makes a repeated request deliver only once. */
export async function sendEmail(
  key: string,
  email: OutgoingEmail,
  idempotencyKey: string,
) {
  const { id } = await request(key, "/emails", idSchema, {
    method: "POST",
    body: email,
    headers: { "Idempotency-Key": idempotencyKey },
    timeout: SEND_TIMEOUT_MS,
  });
  return id;
}

export async function listDomains(key: string) {
  const domains: z.output<typeof domainSchema>[] = [];
  for (let after = ""; ;) {
    const page = await request(
      key,
      `/domains?limit=100${after && `&after=${after}`}`,
      domainListSchema,
    );
    domains.push(...page.data);
    const last = page.data.at(-1);
    if (!page.has_more || !last) return domains;
    after = last.id;
  }
}

export const getDomain = (key: string, id: string) =>
  request(key, `/domains/${id}`, domainDetailSchema);

/** A page at the DNS provider that adds the records after a sign-in. */
export async function getConnectLink(key: string, id: string) {
  const { dns_provider: provider, links } = await request(
    key,
    `/domains/${id}/connect-link`,
    connectLinkSchema,
  );
  const url = links.find(({ purpose }) => purpose === "mail")?.url;
  return url ? { url, provider: provider ?? "" } : null;
}

export const createDomain = (key: string, name: string) =>
  request(key, "/domains", idSchema, {
    method: "POST",
    body: { name, region: REGION },
  });

/** Starts a check of the DNS records; the result arrives a little later. */
export const verifyDomain = (key: string, id: string) =>
  request(key, `/domains/${id}/verify`, idSchema, { method: "POST" });

export const deleteDomain = (key: string, id: string) =>
  request(key, `/domains/${id}`, idSchema, { method: "DELETE" });
