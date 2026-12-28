"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { ActionResult, RouterInput } from "@/lib/types";
import {
  addDestination,
  deleteRouter,
  saveRouter,
  setRouterEnabled,
} from "../services/routers";
import { requireAdmin } from "../session";

const idSchema = z.string().min(1).max(64);

const routerSchema = z.object({
  localPart: z
    .string()
    .trim()
    .toLowerCase()
    .max(64)
    .regex(/^(\*|[a-z0-9._+-]+)$/),
  domainId: idSchema,
  action: z.enum(["FORWARD", "STORE", "DROP"]),
  destinationIds: z.array(idSchema).max(50),
});

export async function saveRouterAction(
  id: string | null,
  input: RouterInput,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = routerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Địa chỉ nhận chỉ gồm chữ không dấu, số và . _ + -",
    };
  }
  const result = await saveRouter(idSchema.nullable().parse(id), parsed.data);
  if (result.ok) refresh();
  return result;
}

export async function setRouterEnabledAction(
  id: string,
  enabled: boolean,
): Promise<ActionResult> {
  await requireAdmin();
  await setRouterEnabled(idSchema.parse(id), z.boolean().parse(enabled));
  refresh();
  return { ok: true };
}

export async function deleteRouterAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  await deleteRouter(idSchema.parse(id));
  refresh();
  return { ok: true };
}

export async function addDestinationAction(
  email: string,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email())
    .safeParse(email);
  if (!parsed.success) return { ok: false, error: "Nhập một email hợp lệ." };
  await addDestination(parsed.data);
  refresh();
  return { ok: true };
}
