import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";

const COOKIE = "session";
const DAY_MS = 24 * 60 * 60 * 1000;

export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function startSession(userId: string, remember: boolean) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + (remember ? 30 : 1) * DAY_MS);
  await db.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt },
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // Without `expires` the cookie ends with the browser session.
    ...(remember ? { expires: expiresAt } : {}),
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) {
    await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
  store.delete(COOKIE);
}

/** Signs the user out everywhere except in the current browser. */
export async function endOtherSessions(userId: string) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await db.session.deleteMany({
    where: { userId, tokenHash: { not: hashToken(token) } },
  });
}

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: {
      expiresAt: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          autoLoadImages: true,
        },
      },
    },
  });
  return session && session.expiresAt > new Date() ? session.user : null;
});

export type CurrentUser = NonNullable<
  Awaited<ReturnType<typeof getCurrentUser>>
>;

export async function requireUser(): Promise<CurrentUser> {
  return (await getCurrentUser()) ?? redirect("/login");
}

export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireUser();
  return user.role === "ADMIN" ? user : redirect("/inbox");
}
