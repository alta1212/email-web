import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { fullTime } from "@/lib/format";
import type {
  ActionResult,
  InviteResult,
  PasswordResult,
  UserInput,
  UserRow,
} from "@/lib/types";
import { db } from "../db";
import { generatePassword, hashPassword } from "../password";
import { ResendError } from "../resend";
import {
  canSendResetLinks,
  MAIL_NOT_READY,
  sendInvite,
} from "./password-reset";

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

/** Creates the user and emails them a link to choose their password. */
export async function createUser(input: UserInput): Promise<InviteResult> {
  if (!(await canSendResetLinks())) return { ok: false, error: MAIL_NOT_READY };
  const { fields, domains, senders } = toData(input);
  let user: { id: string; email: string };
  try {
    user = await db.user.create({
      data: {
        ...fields,
        // Nobody knows this one; it blocks sign-ins until the link is used.
        passwordHash: await hashPassword(generatePassword()),
        domains: { connect: domains },
        senders: { connect: senders },
      },
      select: { id: true, email: true },
    });
  } catch (error) {
    if (error instanceof Error && isUniqueError(error)) {
      return { ok: false, error: EMAIL_TAKEN };
    }
    throw error;
  }
  try {
    await sendInvite(user);
    return { ok: true, sent: true };
  } catch (error) {
    if (error instanceof ResendError && !error.rejected) {
      return { ok: true, sent: false };
    }
    // Without the email the account is unusable, so the admin can start over.
    await deleteUser(user.id);
    if (error instanceof ResendError) {
      return { ok: false, error: error.message };
    }
    throw error;
  }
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
  const current = await db.user.findUniqueOrThrow({
    where: { id },
    select: { email: true },
  });
  try {
    await db.user.update({
      where: { id },
      data: {
        ...fields,
        domains: { set: domains },
        senders: { set: senders },
        // Links already sent went to the previous address.
        ...(current.email !== fields.email && {
          passwordResets: { deleteMany: {} },
        }),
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
