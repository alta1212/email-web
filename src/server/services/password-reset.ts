import "server-only";
import { randomBytes } from "node:crypto";
import type { ActionResult } from "@/lib/types";
import { db } from "../db";
import { hashPassword } from "../password";
import { formatSender, ResendError, sendEmail } from "../resend";
import { hashToken } from "../session";
import { findResendKey } from "./senders";

const RESET_MINUTES = 30;
const INVITE_DAYS = 3;
/** Unused links per user, so nobody can flood a mailbox. */
const MAX_LINKS = 3;

export const MAIL_NOT_READY =
  "Chưa gửi được email. Hãy lưu key Resend, thêm một email gửi đi và đặt APP_URL.";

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
async function createToken(userId: string, minutes: number) {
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
        expiresAt: new Date(now + minutes * 60_000),
      },
    });
    return true;
  });
  return created ? token : null;
}

type LinkMail = {
  subject: string;
  intro: string;
  action: string;
  outro: string;
};

const RESET_MAIL: LinkMail = {
  subject: "Đặt lại mật khẩu MailPost",
  intro:
    "Có yêu cầu đặt lại mật khẩu cho tài khoản MailPost của bạn. Mở link dưới đây để chọn mật khẩu mới:",
  action: "Đặt lại mật khẩu",
  outro: `Link dùng được một lần trong ${RESET_MINUTES} phút. Nếu bạn không yêu cầu, hãy bỏ qua thư này.`,
};

const INVITE_MAIL: LinkMail = {
  subject: "Tạo mật khẩu cho tài khoản MailPost",
  intro:
    "Admin đã tạo tài khoản MailPost cho bạn. Mở link dưới đây để tạo mật khẩu:",
  action: "Tạo mật khẩu",
  outro: `Link dùng được một lần trong ${INVITE_DAYS} ngày. Nếu link hết hạn, hãy bấm "Quên mật khẩu?" ở trang đăng nhập.`,
};

async function sendLink(
  user: { id: string; email: string },
  minutes: number,
  { subject, intro, action, outro }: LinkMail,
) {
  const mailer = await findMailer();
  if (!mailer) throw new ResendError(MAIL_NOT_READY, true);
  const token = await createToken(user.id, minutes);
  if (!token) return;

  const tokenHash = hashToken(token);
  const link = new URL("/reset-password", mailer.url);
  link.searchParams.set("token", token);
  try {
    // Not kept in SentEmail: admins could read the link there.
    await sendEmail(
      mailer.key,
      {
        from: formatSender(mailer.sender.name, mailer.sender.address),
        to: [user.email],
        cc: [],
        bcc: [],
        subject,
        text: `${intro}\n\n${link}\n\n${outro}`,
        html: `<p>${intro}</p><p><a href="${link}">${action}</a></p><p>${outro}</p>`,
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

export async function sendResetLink(email: string) {
  const user = await db.user.findUnique({
    where: { email },
    select: { id: true, email: true },
  });
  if (user) await sendLink(user, RESET_MINUTES, RESET_MAIL);
}

/** Lets a new user choose their first password. */
export const sendInvite = (user: { id: string; email: string }) =>
  sendLink(user, INVITE_DAYS * 24 * 60, INVITE_MAIL);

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
