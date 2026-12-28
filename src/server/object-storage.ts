import "server-only";
import { createHash } from "node:crypto";
import { AwsClient } from "aws4fetch";

const TIMEOUT_MS = 60_000;

/** The storage rejected a request or could not be reached. */
export class StorageError extends Error {}

function config() {
  const {
    R2_ENDPOINT: endpoint,
    R2_BUCKET: bucket,
    R2_ACCESS_KEY_ID: accessKeyId,
    R2_SECRET_ACCESS_KEY: secretAccessKey,
  } = process.env;
  if (!endpoint || !bucket || !accessKeyId || !secretAccessKey) return null;
  return {
    bucket,
    // The origin alone, because the dashboard also shows a URL with the bucket.
    baseUrl: `${new URL(endpoint).origin}/${bucket}`,
    client: new AwsClient({
      accessKeyId,
      secretAccessKey,
      service: "s3",
      region: "auto",
      retries: 2,
    }),
  };
}

/** The bucket in use, or null when R2 is not configured. */
export const storageBucket = () => config()?.bucket ?? null;

async function request(key: string, init: RequestInit) {
  const storage = config();
  if (!storage) throw new StorageError("R2 is not configured");
  let response: Response;
  try {
    response = await storage.client.fetch(`${storage.baseUrl}/${key}`, {
      ...init,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new StorageError("Could not reach R2");
  }
  if (!response.ok) {
    const code = /<Code>(\w+)<\/Code>/.exec(await response.text())?.[1];
    throw new StorageError(`R2 ${response.status}: ${code ?? "no details"}`);
  }
  return response;
}

/** Resolves only when the storage has verified the content against its hash. */
export async function putObject(key: string, body: Uint8Array<ArrayBuffer>) {
  await request(key, {
    method: "PUT",
    body,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-MD5": createHash("md5").update(body).digest("base64"),
    },
  });
}

export async function getObject(key: string) {
  const response = await request(key, { method: "GET" });
  return new Uint8Array(await response.arrayBuffer());
}
