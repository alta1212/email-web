"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { ActionResult, SenderInput } from "@/lib/types";
import {
  addResendDomain,
  deleteResendDomain,
  deleteResendKey,
  deleteSender,
  reportResendErrors,
  saveResendKey,
  saveSender,
  verifyResendDomain,
} from "../services/senders";
import { requireAdmin } from "../session";

const idSchema = z
  .string()
  .max(64)
  .regex(/^[\w-]+$/);
// Limited to header-safe characters, which every Resend key uses.
const keySchema = z
  .string()
  .trim()
  .regex(/^re_[\w-]{10,200}$/);
const domainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(253)
  .regex(/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/);
const senderSchema = z.object({
  address: z.string().trim().toLowerCase().pipe(z.email()),
  name: z.string().trim().min(1).max(100),
});

async function run(task: () => Promise<ActionResult>) {
  const result = await reportResendErrors(task);
  refresh();
  return result;
}

export async function saveResendKeyAction(key: string): Promise<ActionResult> {
  await requireAdmin();
  const parsed = keySchema.safeParse(key);
  if (!parsed.success) {
    return { ok: false, error: "Key Resend phải bắt đầu bằng re_." };
  }
  return run(() => saveResendKey(parsed.data));
}

export async function deleteResendKeyAction(): Promise<ActionResult> {
  await requireAdmin();
  await deleteResendKey();
  refresh();
  return { ok: true };
}

export async function addResendDomainAction(
  name: string,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = domainSchema.safeParse(name);
  if (!parsed.success) {
    return { ok: false, error: "Tên domain không hợp lệ, ví dụ: tenmien.com." };
  }
  return run(() => addResendDomain(parsed.data));
}

export async function verifyResendDomainAction(
  id: string,
): Promise<ActionResult> {
  await requireAdmin();
  const domainId = idSchema.parse(id);
  return run(() => verifyResendDomain(domainId));
}

export async function deleteResendDomainAction(
  id: string,
): Promise<ActionResult> {
  await requireAdmin();
  const domainId = idSchema.parse(id);
  return run(() => deleteResendDomain(domainId));
}

export async function saveSenderAction(
  id: string | null,
  input: SenderInput,
): Promise<ActionResult> {
  await requireAdmin();
  const senderId = idSchema.nullable().parse(id);
  const parsed = senderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Nhập email hợp lệ và tên hiển thị." };
  }
  return run(() => saveSender(senderId, parsed.data));
}

export async function deleteSenderAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  await deleteSender(idSchema.parse(id));
  refresh();
  return { ok: true };
}
