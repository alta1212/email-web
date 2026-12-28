import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { daysAgo, fullTime, shortTime } from "@/lib/format";
import type { EmailDetail, EmailListItem } from "@/lib/types";
import { db } from "../db";
import { embedInlineImages, extractAttachment } from "../mime";
import type { CurrentUser } from "../session";

const LIST_LIMIT = 300;

/** Domains whose mail this user may read. */
export function readableDomains(user: CurrentUser): Prisma.DomainWhereInput {
  return user.role === "ADMIN"
    ? { isManaged: true }
    : { isManaged: true, users: { some: { id: user.id } } };
}

const readableEmails = (user: CurrentUser): Prisma.EmailWhereInput => ({
  deletedAt: null,
  domain: readableDomains(user),
});

export async function listEmails(user: CurrentUser): Promise<EmailListItem[]> {
  const emails = await db.email.findMany({
    where: readableEmails(user),
    orderBy: { receivedAt: "desc" },
    take: LIST_LIMIT,
    select: {
      id: true,
      fromName: true,
      fromAddress: true,
      subject: true,
      recipient: true,
      domainId: true,
      status: true,
      receivedAt: true,
      domain: { select: { color: true } },
      reads: { where: { userId: user.id }, select: { userId: true } },
    },
  });
  return emails.map(({ domain, reads, receivedAt, ...email }) => ({
    ...email,
    color: domain.color,
    time: shortTime(receivedAt),
    daysAgo: daysAgo(receivedAt),
    unread: reads.length === 0,
  }));
}

/** Replaces `cid:` references with the images carried by the mail itself. */
async function withInlineImages(id: string, html: string) {
  if (!/cid:/i.test(html)) return html;
  const email = await db.email.findUnique({
    where: { id },
    select: { raw: true },
  });
  return email ? embedInlineImages(email.raw, html) : html;
}

export async function getEmail(
  user: CurrentUser,
  id: string,
): Promise<EmailDetail | null> {
  const email = await db.email.findFirst({
    where: { ...readableEmails(user), id },
    select: {
      id: true,
      fromName: true,
      fromAddress: true,
      subject: true,
      receivedAt: true,
      textBody: true,
      htmlBody: true,
      rawHeaders: true,
      attachments: {
        orderBy: { position: "asc" },
        select: { id: true, filename: true, mimeType: true, size: true },
      },
    },
  });
  if (!email) return null;
  return {
    ...email,
    htmlBody: email.htmlBody && (await withInlineImages(id, email.htmlBody)),
    receivedAt: fullTime(email.receivedAt),
  };
}

/** Callers must have checked access with getEmail first. */
export async function markRead(user: CurrentUser, emailId: string) {
  const key = { userId: user.id, emailId };
  await db.emailRead.upsert({
    where: { userId_emailId: key },
    create: key,
    update: {},
  });
}

export async function markUnread(user: CurrentUser, emailId: string) {
  await db.emailRead.deleteMany({ where: { userId: user.id, emailId } });
}

export async function setEmailDeleted(id: string, deleted: boolean) {
  await db.email.updateMany({
    where: { id },
    data: { deletedAt: deleted ? new Date() : null },
  });
}

export async function getAttachment(user: CurrentUser, id: string) {
  const attachment = await db.attachment.findFirst({
    where: { id, email: readableEmails(user) },
    select: {
      filename: true,
      position: true,
      email: { select: { raw: true } },
    },
  });
  if (!attachment) return null;
  const content = await extractAttachment(
    attachment.email.raw,
    attachment.position,
  );
  return content && { filename: attachment.filename, content };
}
