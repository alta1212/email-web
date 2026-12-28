import { after } from "next/server";
import { isFreshTimestamp, isValidSignature } from "@/lib/webhook-signature";
import { offloadAttachments } from "@/server/services/attachment-storage";
import { ingestEmail } from "@/server/services/ingest";

export async function POST(request: Request) {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) {
    console.error("[hook-mail] WEBHOOK_SECRET is not configured");
    return Response.json({ error: "server misconfigured" }, { status: 500 });
  }

  const { headers } = request;
  const timestamp = headers.get("x-email-timestamp");
  const id = headers.get("x-email-id");
  const from = headers.get("x-email-from");
  const to = headers.get("x-email-to");
  const signature = headers.get("x-email-signature");

  // `from` may legitimately be empty (bounce messages), so only null is missing.
  if (!timestamp || !id || from === null || to === null || !signature) {
    return Response.json({ error: "missing headers" }, { status: 400 });
  }
  if (!isFreshTimestamp(timestamp)) {
    return Response.json({ error: "stale timestamp" }, { status: 401 });
  }

  const raw = new Uint8Array(await request.arrayBuffer());
  if (!isValidSignature(signature, secret, { timestamp, id, from, to }, raw)) {
    return Response.json({ error: "invalid signature" }, { status: 401 });
  }

  try {
    const status = await ingestEmail({
      eventId: id,
      fromHeader: from,
      toHeader: to,
      raw,
    });
    if (status === "invalid-recipient") {
      return Response.json({ error: "invalid recipient" }, { status: 400 });
    }
    // The email is safe already, so the sender does not wait for R2.
    if (status === "stored") after(offloadAttachments);
    return Response.json({ status });
  } catch (error) {
    // Non-2xx tells the sender the email was not stored.
    console.error("[hook-mail] failed to store email", error);
    return Response.json({ error: "storage failure" }, { status: 500 });
  }
}
