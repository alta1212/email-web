import PostalMime, { type Attachment } from "postal-mime";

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

export async function extractAttachment(raw: Uint8Array, position: number) {
  const mail = await PostalMime.parse(raw);
  const item = mail.attachments[position];
  return item ? attachmentBytes(item) : null;
}
