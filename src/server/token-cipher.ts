import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const IV_LENGTH = 12;
const TAG_LENGTH = 16;

function encryptionKey() {
  const hex = process.env.TOKEN_ENCRYPTION_KEY ?? "";
  return /^[0-9a-f]{64}$/i.test(hex) ? Buffer.from(hex, "hex") : null;
}

export const canEncryptTokens = () => encryptionKey() !== null;

function requireKey() {
  const key = encryptionKey();
  if (!key) throw new Error("TOKEN_ENCRYPTION_KEY must be 64 hex characters");
  return key;
}

/** Layout: iv | auth tag | ciphertext (AES-256-GCM). */
export function encryptToken(token: string) {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv("aes-256-gcm", requireKey(), iv);
  const body = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return new Uint8Array(Buffer.concat([iv, cipher.getAuthTag(), body]));
}

export function decryptToken(data: Uint8Array) {
  const bytes = Buffer.from(data);
  const decipher = createDecipheriv(
    "aes-256-gcm",
    requireKey(),
    bytes.subarray(0, IV_LENGTH),
  );
  decipher.setAuthTag(bytes.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH));
  return Buffer.concat([
    decipher.update(bytes.subarray(IV_LENGTH + TAG_LENGTH)),
    decipher.final(),
  ]).toString("utf8");
}
