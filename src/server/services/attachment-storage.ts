import "server-only";
import { db } from "../db";
import { embedInlineImages, extractAttachments } from "../mime";
import { isStorageEnabled, putObject, StorageError } from "../object-storage";

/** Larger inline images are dropped from the text but stay as attachments. */
const MAX_INLINE_IMAGE = 500 * 1024;

const globalForOffload = globalThis as typeof globalThis & {
  offloadRunning?: boolean;
};

/** Bytes MailPost keeps on R2, or null when R2 is not configured. */
export async function getStorageUsage() {
  if (!isStorageEnabled()) return null;
  const { _sum } = await db.attachment.aggregate({
    where: { storageKey: { not: null } },
    _sum: { size: true },
  });
  return _sum.size ?? 0;
}

async function offloadEmail(id: string) {
  const email = await db.email.findUnique({
    where: { id },
    select: {
      raw: true,
      htmlBody: true,
      attachments: { orderBy: { position: "asc" } },
    },
  });
  if (!email?.raw) return;

  const contents = await extractAttachments(email.raw);
  for (const attachment of email.attachments) {
    if (attachment.storageKey) continue;
    const content = contents[attachment.position];
    if (content?.byteLength !== attachment.size) {
      throw new Error(`Attachment ${attachment.id} does not match its email`);
    }
    // The same key every time, so a retry overwrites instead of duplicating.
    const storageKey = `attachments/${attachment.id}`;
    await putObject(storageKey, content);
    await db.attachment.update({
      where: { id: attachment.id },
      data: { storageKey },
    });
  }

  // Every file is confirmed on R2, so the original can go.
  await db.email.update({
    where: { id },
    data: {
      raw: null,
      htmlBody:
        email.htmlBody &&
        (await embedInlineImages(email.raw, email.htmlBody, MAX_INLINE_IMAGE)),
    },
  });
}

/** Moves attachments still in the database to R2. Safe to call often. */
export async function offloadAttachments() {
  if (!isStorageEnabled() || globalForOffload.offloadRunning) return;
  globalForOffload.offloadRunning = true;
  try {
    const emails = await db.email.findMany({
      where: { raw: { not: null }, attachments: { some: {} } },
      orderBy: { receivedAt: "asc" },
      select: { id: true },
    });
    for (const { id } of emails) {
      try {
        await offloadEmail(id);
      } catch (error) {
        const reason = error instanceof Error ? error.message : "unknown error";
        console.error(`[storage] email ${id} stays in the database: ${reason}`);
        // Other files would fail as well, so wait for the next run.
        if (error instanceof StorageError) break;
      }
    }
  } finally {
    globalForOffload.offloadRunning = false;
  }
}
