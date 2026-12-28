import "server-only";
import PostalMime from "postal-mime";
import type { Prisma } from "@/generated/prisma/client";
import { fullTime } from "@/lib/format";
import type {
  ActionResult,
  ComposeDraft,
  ComposeInput,
  SentDetail,
  SentRow,
} from "@/lib/types";
import { db } from "../db";
import { type OutgoingEmail, ResendError, sendEmail } from "../resend";
import type { CurrentUser } from "../session";
import { readableEmails } from "./emails";
import { findResendKey, usableSenders } from "./senders";

const LIST_LIMIT = 200;
const UNKNOWN =
  "Chưa rõ thư đã gửi được hay chưa. Hãy kiểm tra trên Resend trước khi gửi lại.";

const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const paragraphs = (text: string) =>
  text
    .trim()
    .split(/(?:\r?\n){2,}/)
    .map((part) => `<p>${escapeHtml(part).replace(/\r?\n/g, "<br>")}</p>`)
    .join("");

// Mail clients collapse empty paragraphs, which would swallow blank lines.
const toEmailHtml = (html: string) => html.replaceAll("<p></p>", "<p><br></p>");

async function findOriginal(user: CurrentUser, id: string) {
  const email = await db.email.findFirst({
    where: { ...readableEmails(user), id },
  });
  if (!email) return null;
  const headers = await PostalMime.parse(`${email.rawHeaders}\r\n\r\n`);
  return { email, headers };
}

export async function getReplyDraft(
  user: CurrentUser,
  id: string,
): Promise<ComposeDraft | null> {
  const original = await findOriginal(user, id);
  if (!original) return null;
  const { email, headers } = original;
  const { fromName, fromAddress, subject, textBody, receivedAt } = email;
  return {
    replyToId: id,
    from: email.recipient,
    to: headers.replyTo?.[0]?.address || fromAddress,
    subject: /^re:/i.test(subject) ? subject : `Re: ${subject}`,
    html: textBody?.trim()
      ? `<p></p><p>${escapeHtml(fromName || fromAddress)} đã viết lúc ${fullTime(receivedAt)}:</p><blockquote>${paragraphs(textBody)}</blockquote>`
      : "",
  };
}

/** Headers that make mail clients show the reply in the same thread. */
async function threadHeaders(
  user: CurrentUser,
  id: string,
): Promise<Record<string, string>> {
  const original = await findOriginal(user, id);
  const messageId = original?.headers.messageId;
  if (!messageId) return {};
  const references = `${original.headers.references ?? ""} ${messageId}`;
  return {
    "In-Reply-To": messageId,
    References: references.trim().split(/\s+/).slice(-20).join(" "),
  };
}

export async function sendFromUser(
  user: CurrentUser,
  input: ComposeInput,
  attachments: OutgoingEmail["attachments"],
): Promise<ActionResult> {
  const { senderId, to, cc, bcc, subject, text, replyToId } = input;
  const html = toEmailHtml(input.html);
  const sender = await db.sender.findFirst({
    where: { ...usableSenders(user), id: senderId },
  });
  if (!sender) {
    return { ok: false, error: "Bạn không được cấp quyền gửi từ email này." };
  }
  const key = await findResendKey();
  if (!key) return { ok: false, error: "Admin chưa lưu key Resend." };
  const headers = replyToId ? await threadHeaders(user, replyToId) : {};

  // Recorded first, so an email that was sent never goes missing here.
  const { id } = await db.sentEmail.create({
    data: {
      userId: user.id,
      fromName: sender.name,
      fromAddress: sender.address,
      to,
      cc,
      bcc,
      subject,
      textBody: text,
      htmlBody: html,
      attachments: attachments.map(({ filename }) => filename),
    },
    select: { id: true },
  });
  const from = `"${sender.name.replace(/["\\<>\r\n]/g, "")}" <${sender.address}>`;
  try {
    const resendId = await sendEmail(
      key,
      { from, to, cc, bcc, subject, text, html, attachments, headers },
      id,
    );
    await db.sentEmail.update({ where: { id }, data: { resendId } });
    return { ok: true };
  } catch (error) {
    if (!(error instanceof ResendError)) throw error;
    if (!error.rejected) return { ok: false, error: UNKNOWN };
    await db.sentEmail.delete({ where: { id } });
    return { ok: false, error: error.message };
  }
}

/** Admins see everything that was sent, others only their own. */
const readableSent = (user: CurrentUser): Prisma.SentEmailWhereInput =>
  user.role === "ADMIN" ? {} : { userId: user.id };

const DELETED_USER = "User đã xóa";

export async function listSentEmails(user: CurrentUser): Promise<SentRow[]> {
  const emails = await db.sentEmail.findMany({
    where: readableSent(user),
    orderBy: { createdAt: "desc" },
    take: LIST_LIMIT,
    select: {
      id: true,
      fromAddress: true,
      to: true,
      subject: true,
      attachments: true,
      resendId: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });
  return emails.map((email) => ({
    id: email.id,
    sentBy: email.user?.name ?? DELETED_USER,
    fromAddress: email.fromAddress,
    to: email.to.join(", "),
    subject: email.subject,
    fileCount: email.attachments.length,
    time: fullTime(email.createdAt),
    confirmed: email.resendId !== null,
  }));
}

export async function getSentEmail(
  user: CurrentUser,
  id: string,
): Promise<SentDetail | null> {
  const email = await db.sentEmail.findFirst({
    where: { ...readableSent(user), id },
    include: { user: { select: { name: true } } },
  });
  if (!email) return null;
  return {
    id: email.id,
    sentBy: email.user?.name ?? DELETED_USER,
    from: `${email.fromName} <${email.fromAddress}>`,
    to: email.to.join(", "),
    cc: email.cc.join(", "),
    bcc: email.bcc.join(", "),
    subject: email.subject,
    text: email.textBody,
    html: email.htmlBody,
    attachments: email.attachments,
    time: fullTime(email.createdAt),
    confirmed: email.resendId !== null,
  };
}
