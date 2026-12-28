import PostalMime, { type Attachment } from "postal-mime";
import { mediaOf } from "../lib/media";

// Postgres text columns reject NUL characters.
const clean = (value: string) => value.replaceAll("\0", "");

function attachmentBytes({ content }: Attachment) {
  return typeof content === "string"
    ? new TextEncoder().encode(content)
    : new Uint8Array(content);
}

function headerBlock(raw: Uint8Array) {
  const text = Buffer.from(raw).toString("utf8");
  const end = text.search(/\r?\n\r?\n/);
  return clean(end === -1 ? "" : text.slice(0, end));
}

export async function parseMime(raw: Uint8Array) {
  const mail = await PostalMime.parse(raw);
  return {
    fromName: clean(mail.from?.name ?? ""),
    fromAddress: clean(mail.from?.address ?? ""),
    subject: clean(mail.subject ?? ""),
    textBody: mail.text ? clean(mail.text) : null,
    htmlBody: mail.html ? clean(mail.html) : null,
    rawHeaders: headerBlock(raw),
    attachments: mail.attachments.map((item, position) => ({
      position,
      filename: clean(item.filename ?? `tep-${position + 1}`),
      mimeType: clean(item.mimeType),
      size: attachmentBytes(item).byteLength,
    })),
  };
}

/** Contents in the same order as `position`. */
export async function extractAttachments(raw: Uint8Array) {
  const mail = await PostalMime.parse(raw);
  return mail.attachments.map(attachmentBytes);
}

const contentKey = (id: string) => id.replace(/^<|>$/g, "").toLowerCase();

export async function embedInlineImages(
  raw: Uint8Array,
  html: string,
  maxSize = Infinity,
) {
  const mail = await PostalMime.parse(raw);
  const images = new Map<string, string>();
  for (const item of mail.attachments) {
    const media = mediaOf(item.filename ?? "", item.mimeType);
    if (!item.contentId || media?.kind !== "image") continue;
    const bytes = attachmentBytes(item);
    if (bytes.byteLength > maxSize) continue;
    const data = Buffer.from(bytes).toString("base64");
    images.set(
      contentKey(item.contentId),
      `data:${media.type};base64,${data}`,
    );
  }
  return html.replace(
    /cid:([^"'\s)>]+)/gi,
    (match, id: string) => images.get(contentKey(id)) ?? match,
  );
}
