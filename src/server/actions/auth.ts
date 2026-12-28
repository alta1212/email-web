"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { authenticate } from "../services/auth";
import { endSession, startSession } from "../session";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(200),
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
