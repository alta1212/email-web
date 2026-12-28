"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/types";
import { deleteCloudflareKey, setDomainManaged } from "../services/domains";
import { requireAdmin } from "../session";

const idSchema = z.string().min(1).max(64);

export async function setDomainManagedAction(
  id: string,
  isManaged: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  await setDomainManaged(idSchema.parse(id), z.boolean().parse(isManaged));
  refresh();
  return { ok: true };
}

export async function deleteCloudflareKeyAction(
  id: string,
): Promise<ActionResult> {
  await requireAdmin();
  await deleteCloudflareKey(idSchema.parse(id));
  refresh();
  return { ok: true };
}
