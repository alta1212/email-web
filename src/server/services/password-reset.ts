import "server-only";
import { randomBytes } from "node:crypto";
import type { ActionResult } from "@/lib/types";
import { db } from "../db";
import { hashPassword } from "../password";
import { formatSender, ResendError, sendEmail } from "../resend";
import { hashToken } from "../session";
import { findResendKey } from "./senders";

const VALID_MINUTES = 30;
/** Unused links per user, so nobody can flood a mailbox. */
const MAX_LINKS = 3;

/** Taken from the config: a Host header could point the link elsewhere. */
function appUrl() {
  if (process.env.APP_URL) return process.env.APP_URL;
  return process.env.NODE_ENV === "production" ? null : "http://localhost:3000";
}

/** What is needed to send a link, or null when the setup is incomplete. */
async function findMailer() {
  const url = appUrl();
  const [key, sender] = await Promise.all([
    findResendKey(),
    db.sender.findFirst({ orderBy: { createdAt: "asc" } }),
  ]);
  return url && key && sender ? { url, key, sender } : null;
}

export async function canSendResetLinks() {
  try {
    return (await findMailer()) !== null;
  } catch (error) {
    if (error instanceof ResendError) return false;
    throw error;
  }
}

/** Saves a new token, unless the user already has enough unused ones. */
async function createToken(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  const created = await db.$transaction(async (tx) => {
    // Locks the user, so parallel requests cannot get past the limit.
    await tx.$queryRaw`SELECT 1 FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
    await tx.passwordReset.deleteMany({
      where: { userId, expiresAt: { lte: new Date(now) } },
    });
    if ((await tx.passwordReset.count({ where: { userId } })) >= MAX_LINKS) {
      return false;
    }
    await tx.passwordReset.create({
      data: {
        tokenHash: hashToken(token),
        userId,
        expiresAt: new Date(now + VALID_MINUTES * 60_000),
      },
    });
    return true;
  });
  return created ? token : null;
}

export async function sendResetLink(email: string) {
  const user = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });
  const mailer = user && (await findMailer());
  const token = mailer && (await createToken(user.id));
  if (!token) return;

  const tokenHash = hashToken(token);
  const link = new URL("/reset-password", mailer.url);
  link.searchParams.set("token", token);
  const intro =
    "Có yêu cầu đặt lại mật khẩu cho tài khoản MailPost của bạn. Mở link dưới đây để chọn mật khẩu mới:";
  const outro = `Link dùng được một lần trong ${VALID_MINUTES} phút. Nếu bạn không yêu cầu, hãy bỏ qua thư này.`;
  try {
    // Not kept in SentEmail: admins could read the link there.
    await sendEmail(
      mailer.key,
      {
        from: formatSender(mailer.sender.name, mailer.sender.address),
        to: [email],
        cc: [],
        bcc: [],
        subject: "Đặt lại mật khẩu MailPost",
        text: `${intro}\n\n${link}\n\n${outro}`,
        html: `<p>${intro}</p><p><a href="${link}">Đặt lại mật khẩu</a></p><p>${outro}</p>`,
        attachments: [],
        headers: {},
      },
      tokenHash,
    );
  } catch (error) {
    // Never delivered, so it should not count towards the limit.
    if (error instanceof ResendError && error.rejected) {
      await db.passwordReset.deleteMany({ where: { tokenHash } });
    }
    throw error;
  }
}

/** The account a link belongs to, or null when the link no longer works. */
export async function findResetEmail(token: string) {
  const reset = await db.passwordReset.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true, user: { select: { email: true } } },
  });
  return reset && reset.expiresAt > new Date() ? reset.user.email : null;
}

/** Sets the password, uses up the user's links and signs them out everywhere. */
export async function completeReset(
  token: string,
  password: string,
): Promise<ActionResult> {
  const tokenHash = hashToken(token);
  const expired: ActionResult = {
    ok: false,
    error: "Link đã hết hạn hoặc đã được dùng. Hãy yêu cầu link mới.",
  };
  const reset = await db.passwordReset.findUnique({ where: { tokenHash } });
  if (!reset) return expired;
  const passwordHash = await hashPassword(password);
  return db.$transaction(async (tx) => {
    // Deleting first lets only one of two parallel requests through.
    const { count } = await tx.passwordReset.deleteMany({
      where: { tokenHash, expiresAt: { gt: new Date() } },
    });
    if (count === 0) return expired;
    await tx.user.update({
      where: { id: reset.userId },
      data: {
        passwordHash,
        sessions: { deleteMany: {} },
        passwordResets: { deleteMany: {} },
      },
    });
    return { ok: true };
  });
}
