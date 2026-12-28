import { createHmac, timingSafeEqual } from "node:crypto";

const MAX_SKEW_MS = 5 * 60 * 1000;

/** Accepts Unix time in seconds or milliseconds. */
export function isFreshTimestamp(timestamp: string, now = Date.now()) {
  if (!/^\d{1,16}$/.test(timestamp)) return false;
  const value = Number(timestamp);
  const ms = value >= 1e11 ? value : value * 1000;
  return Math.abs(now - ms) <= MAX_SKEW_MS;
}

export function isValidSignature(
  signature: string,
  secret: string,
  fields: { timestamp: string; id: string; from: string; to: string },
  rawBody: Uint8Array,
) {
  const { timestamp, id, from, to } = fields;
  // Header strings hold one char per received byte, so latin1 restores the
  // exact bytes that were sent, even for non-ASCII addresses.
  const prefix = Buffer.from(
    `v1\n${timestamp}\n${id}\n${from}\n${to}\n`,
    "latin1",
  );
  const digest = createHmac("sha256", secret)
    .update(prefix)
    .update(rawBody)
    .digest("hex");

  const expected = Buffer.from(`v1=${digest}`, "latin1");
  const actual = Buffer.from(signature, "latin1");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
