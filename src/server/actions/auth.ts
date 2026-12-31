"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password-policy";
import type { ActionResult } from "@/lib/types";
import { authenticate, changePassword } from "../services/auth";
import {
  canSendResetLinks,
  completeReset,
  sendResetLink,
} from "../services/password-reset";
import {
  endOtherSessions,
  endSession,
  requireUser,
  startSession,
} from "../session";

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(MAX_PASSWORD_LENGTH),
});

export type LoginState = { error: string; email: string };

export async function loginAction(
  _previous: LoginState,
  form: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  const userId =
    parsed.success &&
    (await authenticate(parsed.data.email, parsed.data.password));
  if (!userId) {
    return {
      error: "Email hoặc mật khẩu không đúng.",
      email: parsed.success ? parsed.data.email : "",
    };
  }
  await startSession(userId, form.get("remember") === "on");
  redirect("/inbox");
}

export async function logoutAction() {
  await endSession();
  redirect("/login");
}

const newPasswordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH)
  .max(MAX_PASSWORD_LENGTH);
const TOO_SHORT = `Mật khẩu mới cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`;

const changeSchema = z.object({
  current: z.string().min(1).max(MAX_PASSWORD_LENGTH),
  next: newPasswordSchema,
});

export async function changePasswordAction(
  current: string,
  next: string,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = changeSchema.safeParse({ current, next });
  if (!parsed.success) {
    return { ok: false, error: TOO_SHORT };
  }
  const result = await changePassword(
    user.id,
    parsed.data.current,
    parsed.data.next,
  );
  if (result.ok) await endOtherSessions(user.id);
  return result;
}

/** Gives the same answer whether or not the account exists. */
export async function requestResetAction(email: string): Promise<ActionResult> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return { ok: false, error: "Nhập một email hợp lệ." };
  if (!(await canSendResetLinks())) {
    return {
      ok: false,
      error: "Hệ thống chưa gửi được email. Hãy nhờ admin đặt lại mật khẩu.",
    };
  }
  // Sent after the response, so its timing does not reveal the account either.
  after(() =>
    sendResetLink(parsed.data).catch((error: Error) =>
      console.error("[password-reset] sending failed:", error.message),
    ),
  );
  return { ok: true };
}

const tokenSchema = z.string().min(1).max(100);

export async function completeResetAction(
  token: string,
  next: string,
): Promise<ActionResult> {
  const password = newPasswordSchema.safeParse(next);
  if (!password.success) return { ok: false, error: TOO_SHORT };
  return completeReset(tokenSchema.parse(token), password.data);
}
