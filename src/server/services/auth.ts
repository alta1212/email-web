import "server-only";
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
