"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { ActionResult, EmailDetail } from "@/lib/types";
import {
  getEmail,
  markRead,
  markUnread,
  setEmailDeleted,
} from "../services/emails";
import { requireAdmin, requireUser } from "../session";

const idSchema = z.string().min(1).max(64);

export async function openEmailAction(
  id: string,
): Promise<{ ok: true; email: EmailDetail } | { ok: false; error: string }> {
  const user = await requireUser();
  const email = await getEmail(user, idSchema.parse(id));
  if (!email) return { ok: false, error: "Thư này không còn tồn tại." };
  await markRead(user, email.id);
  refresh();
  return { ok: true, email };
}

export async function markUnreadAction(id: string): Promise<ActionResult> {
  const user = await requireUser();
  await markUnread(user, idSchema.parse(id));
  refresh();
  return { ok: true };
}

export async function setEmailDeletedAction(
  id: string,
  deleted: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  await setEmailDeleted(idSchema.parse(id), z.boolean().parse(deleted));
  refresh();
  return { ok: true };
}
