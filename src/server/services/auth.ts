import "server-only";
import type { ActionResult } from "@/lib/types";
import { db } from "../db";
import { hashPassword, verifyPassword } from "../password";

// Checked when the email is unknown, so both cases take the same time.
const dummyHash = hashPassword("unknown-user");

export async function authenticate(email: string, password: string) {
  const user = await db.user.findUnique({
    where: { email },
    select: { id: true, passwordHash: true },
  });
  const valid = await verifyPassword(
    password,
    user?.passwordHash ?? (await dummyHash),
  );
  if (!user || !valid) return null;
  await db.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  return user.id;
}

export async function changePassword(
  userId: string,
  current: string,
  next: string,
): Promise<ActionResult> {
  const { passwordHash } = await db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { passwordHash: true },
  });
  if (!(await verifyPassword(current, passwordHash))) {
    return { ok: false, error: "Mật khẩu hiện tại không đúng." };
  }
  if (current === next) {
    return { ok: false, error: "Mật khẩu mới phải khác mật khẩu hiện tại." };
  }
  await db.user.update({
    where: { id: userId },
    data: {
      passwordHash: await hashPassword(next),
      passwordResets: { deleteMany: {} },
    },
  });
  return { ok: true };
}
