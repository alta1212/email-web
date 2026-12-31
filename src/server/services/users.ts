import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { fullTime } from "@/lib/format";
import type {
  ActionResult,
  PasswordResult,
  UserInput,
  UserRow,
} from "@/lib/types";
import { db } from "../db";
import { generatePassword, hashPassword } from "../password";

const EMAIL_TAKEN = "Email này đã có người dùng.";

const isUniqueError = (error: Error) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";

export async function listUsers(currentUserId: string): Promise<UserRow[]> {
  const users = await db.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      lastLoginAt: true,
      domains: { select: { id: true } },
      senders: { select: { id: true } },
    },
  });
  return users.map(({ lastLoginAt, domains, senders, ...user }) => ({
    ...user,
    domainIds: domains.map((domain) => domain.id),
    senderIds: senders.map((sender) => sender.id),
    lastLogin:
      user.id === currentUserId
        ? "Đang dùng"
        : lastLoginAt
          ? fullTime(lastLoginAt)
          : "Chưa đăng nhập",
  }));
}

function toData({ name, email, role, domainIds, senderIds }: UserInput) {
  // Admins are not limited, so there is nothing to grant them.
  const grant = (ids: string[]) =>
    role === "ADMIN" ? [] : ids.map((id) => ({ id }));
  return {
    fields: { name, email, role },
    domains: grant(domainIds),
    senders: grant(senderIds),
  };
}

/** Creates the user with a generated password, which is only returned here. */
export async function createUser(input: UserInput): Promise<PasswordResult> {
  const password = generatePassword();
  const { fields, domains, senders } = toData(input);
  try {
    await db.user.create({
      data: {
        ...fields,
        passwordHash: await hashPassword(password),
        domains: { connect: domains },
        senders: { connect: senders },
      },
    });
  } catch (error) {
    if (error instanceof Error && isUniqueError(error)) {
      return { ok: false, error: EMAIL_TAKEN };
    }
    throw error;
  }
  return { ok: true, password };
}

export async function updateUser(
  id: string,
  input: UserInput,
): Promise<ActionResult> {
  if (input.role !== "ADMIN") {
    const otherAdmins = await db.user.count({
      where: { role: "ADMIN", id: { not: id } },
    });
    if (otherAdmins === 0) {
      return { ok: false, error: "Cần giữ lại ít nhất một admin." };
    }
  }
  const { fields, domains, senders } = toData(input);
  try {
    await db.user.update({
      where: { id },
      data: {
        ...fields,
        domains: { set: domains },
        senders: { set: senders },
        // Links already sent may have gone to a previous address.
        passwordResets: { deleteMany: {} },
      },
    });
  } catch (error) {
    if (error instanceof Error && isUniqueError(error)) {
      return { ok: false, error: EMAIL_TAKEN };
    }
    throw error;
  }
  return { ok: true };
}

export async function setAutoLoadImages(id: string, autoLoadImages: boolean) {
  await db.user.update({ where: { id }, data: { autoLoadImages } });
}

export async function deleteUser(id: string) {
  await db.user.deleteMany({ where: { id } });
}

/** Sets a new generated password and signs the user out everywhere. */
export async function resetPassword(id: string): Promise<PasswordResult> {
  const password = generatePassword();
  await db.user.update({
    where: { id },
    data: {
      passwordHash: await hashPassword(password),
      sessions: { deleteMany: {} },
      passwordResets: { deleteMany: {} },
    },
  });
  return { ok: true, password };
}
