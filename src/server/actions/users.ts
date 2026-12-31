"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type {
  ActionResult,
  InviteResult,
  PasswordResult,
  UserInput,
} from "@/lib/types";
import {
  createUser,
  deleteUser,
  resetPassword,
  updateUser,
} from "../services/users";
import { requireAdmin } from "../session";

const idSchema = z.string().min(1).max(64);

const userSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  role: z.enum(["ADMIN", "USER"]),
  domainIds: z.array(idSchema).max(500),
  senderIds: z.array(idSchema).max(500),
});

const INVALID = "Nhập tên và một email hợp lệ.";

export async function createUserAction(
  input: UserInput,
): Promise<InviteResult> {
  await requireAdmin();
  const parsed = userSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID };
  const result = await createUser(parsed.data);
  if (result.ok) refresh();
  return result;
}

export async function updateUserAction(
  id: string,
  input: UserInput,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = userSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID };
  const result = await updateUser(idSchema.parse(id), parsed.data);
  if (result.ok) refresh();
  return result;
}

export async function deleteUserAction(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (id === admin.id) {
    return { ok: false, error: "Không thể tự xóa tài khoản đang dùng." };
  }
  await deleteUser(idSchema.parse(id));
  refresh();
  return { ok: true };
}

export async function resetPasswordAction(id: string): Promise<PasswordResult> {
  await requireAdmin();
  return resetPassword(idSchema.parse(id));
}
