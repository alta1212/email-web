import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { domainColor } from "@/lib/colors";
import { db } from "../db";
import { parseMime } from "../mime";

export type IngestResult =
  | "stored"
  | "dropped"
  | "duplicate"
  | "invalid-recipient";

/** Turns a header exactly as received into readable text. */
function decodeHeader(value: string) {
  const text = Buffer.from(value, "latin1").toString("utf8").trim();
  if (!/%[0-9a-f]{2}/i.test(text)) return text;
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

function parseAddress(header: string) {
  const text = decodeHeader(header);
  const address = (/<([^<>]+)>\s*$/.exec(text)?.[1] ?? text).toLowerCase();
  const at = address.lastIndexOf("@");
  if (at < 1 || at === address.length - 1 || /\s/.test(address)) return null;
  return {
    address,
    localPart: address.slice(0, at),
    domain: address.slice(at + 1),
  };
}

async function parseContent(raw: Uint8Array) {
  try {
    return await parseMime(raw);
  } catch (error) {
    // The raw bytes are stored regardless, so an odd message is never lost.
    console.error("[ingest] could not parse message", error);
    return {
      fromName: "",
      fromAddress: "",
      subject: "",
      textBody: null,
      htmlBody: null,
      rawHeaders: "",
      attachments: [],
    };
  }
}

async function findRouter(domainId: string, localPart: string) {
  const routers = await db.router.findMany({
    where: { domainId, enabled: true, localPart: { in: [localPart, "*"] } },
    select: { id: true, localPart: true, action: true },
  });
  return routers.find((r) => r.localPart === localPart) ?? routers[0] ?? null;
}

const eventExists = async (id: string) =>
  (await db.inboundEvent.count({ where: { id } })) > 0;

export async function ingestEmail(input: {
  eventId: string;
  fromHeader: string;
  toHeader: string;
  raw: Uint8Array<ArrayBuffer>;
}): Promise<IngestResult> {
  const { eventId, raw } = input;
  if (await eventExists(eventId)) return "duplicate";

  const recipient = parseAddress(input.toHeader);
  if (!recipient) return "invalid-recipient";

  // Mail can arrive before its domain was synced; register it instead of failing.
  const domain = await db.domain.upsert({
    where: { name: recipient.domain },
    create: {
      name: recipient.domain,
      color: domainColor(recipient.domain),
      mxStatus: "ACTIVE",
      isManaged: true,
    },
    update: {},
    select: { id: true },
  });
  const router = await findRouter(domain.id, recipient.localPart);
  const dropped = router?.action === "DROP";
  const { attachments, ...content } = await parseContent(raw);

  try {
    await db.inboundEvent.create({
      data: {
        id: eventId,
        routerId: router?.id,
        email: dropped
          ? undefined
          : {
              create: {
                ...content,
                fromAddress:
                  content.fromAddress || decodeHeader(input.fromHeader),
                domainId: domain.id,
                recipient: recipient.address,
                raw,
                status: router?.action === "FORWARD" ? "PENDING" : "STORED",
                attachments: { create: attachments },
              },
            },
      },
    });
  } catch (error) {
    // A concurrent retry of the same email may have won the race.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002" &&
      (await eventExists(eventId))
    ) {
      return "duplicate";
    }
    throw error;
  }
  return dropped ? "dropped" : "stored";
}
