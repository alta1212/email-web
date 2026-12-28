"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password-policy";
import type { ActionResult } from "@/lib/types";
import { authenticate, changePassword } from "../services/auth";
import {
  endOtherSessions,
  endSession,
  requireUser,
  startSession,
} from "../session";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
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

const changeSchema = z.object({
  current: z.string().min(1).max(MAX_PASSWORD_LENGTH),
  next: z.string().min(MIN_PASSWORD_LENGTH).max(MAX_PASSWORD_LENGTH),
});

export async function changePasswordAction(
  current: string,
  next: string,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = changeSchema.safeParse({ current, next });
  if (!parsed.success) {
    return {
      ok: false,
      error: `Mật khẩu mới cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự.`,
    };
  }
  const result = await changePassword(
    user.id,
    parsed.data.current,
    parsed.data.next,
  );
  if (result.ok) await endOtherSessions(user.id);
  return result;
}
