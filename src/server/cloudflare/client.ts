import "server-only";
import { z } from "zod";

const API = "https://api.cloudflare.com/client/v4";
const TIMEOUT_MS = 15_000;
const PAGE_SIZE = 50;

/** An error whose message can be shown to the admin. */
export class CloudflareError extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: object;
};

const errorSchema = z.object({
  errors: z.array(z.object({ code: z.number(), message: z.string() })),
});

async function send(
  token: string,
  path: string,
  { method = "GET", body }: RequestOptions,
) {
  let response: Response;
  try {
    response = await fetch(API + path, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new CloudflareError("Không kết nối được tới Cloudflare.");
  }
  const text = await response.text();
  if (response.ok) return text;

  if (response.status === 401 || response.status === 403) {
    throw new CloudflareError(
      "Cloudflare từ chối: token không hợp lệ hoặc thiếu quyền.",
      response.status,
    );
  }
  throw new CloudflareError(
    `Cloudflare báo lỗi: ${errorMessage(text) ?? response.status}`,
    response.status,
  );
}

function errorMessage(text: string) {
  try {
    return errorSchema.parse(JSON.parse(text)).errors[0]?.message;
  } catch {
    return undefined;
  }
}

const envelopeSchema = z.object({ result: z.json() });

function parseResult<Schema extends z.ZodType>(schema: Schema, text: string) {
  try {
    return schema.parse(envelopeSchema.parse(JSON.parse(text)).result);
  } catch (error) {
    console.error("[cloudflare] unexpected response", error);
    throw new CloudflareError("Cloudflare trả về dữ liệu không đọc được.");
  }
}

/** For writes, whose response body is not needed. */
export async function execute(
  token: string,
  path: string,
  options: RequestOptions,
) {
  await send(token, path, options);
}

export async function getOne<Item extends z.ZodType>(
  token: string,
  path: string,
  item: Item,
) {
  return parseResult(item, await send(token, path, {}));
}

export async function getAll<Item extends z.ZodType>(
  token: string,
  path: string,
  item: Item,
) {
  const schema = z.array(item).nullable();
  const items: z.output<Item>[] = [];
  for (let page = 1; ; page++) {
    const text = await send(
      token,
      `${path}?per_page=${PAGE_SIZE}&page=${page}`,
      {},
    );
    const batch = parseResult(schema, text) ?? [];
    items.push(...batch);
    if (batch.length < PAGE_SIZE) return items;
  }
}
