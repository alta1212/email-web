"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { ActionResult, TokenCheckResult } from "@/lib/types";
import { checkToken } from "../cloudflare/email-routing";
import {
  addSubdomain,
  enableDomainMx,
  reportCloudflareErrors,
  saveCloudflareKey,
  syncCloudflare,
} from "../services/cloudflare";
import { deleteCloudflareKey, setDomainManaged } from "../services/domains";
import { requireAdmin } from "../session";

const idSchema = z.string().min(1).max(64);
// Limited to header-safe characters, which every Cloudflare token uses.
const tokenSchema = z
  .string()
  .trim()
  .regex(/^[\w-]{20,200}$/);
const subdomainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(253)
  .regex(/^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/);
const INVALID_TOKEN = "Token không đúng định dạng. Hãy dán lại toàn bộ token.";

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

export async function checkTokenAction(
  token: string,
): Promise<TokenCheckResult> {
  await requireAdmin();
  const parsed = tokenSchema.safeParse(token);
  if (!parsed.success) return { ok: false, error: INVALID_TOKEN };
  return reportCloudflareErrors(async () => {
    const { zoneCount, ...permissions } = await checkToken(parsed.data);
    return { ok: true, permissions, zoneCount };
  });
}

export async function saveCloudflareKeyAction(
  name: string,
  token: string,
): Promise<ActionResult> {
  await requireAdmin();
  const parsed = tokenSchema.safeParse(token);
  if (!parsed.success) return { ok: false, error: INVALID_TOKEN };
  const label = z.string().trim().max(100).parse(name) || "Key mới";
  const result = await reportCloudflareErrors(() =>
    saveCloudflareKey(label, parsed.data),
  );
  refresh();
  return result;
}

export async function syncCloudflareAction(): Promise<ActionResult> {
  await requireAdmin();
  const result = await reportCloudflareErrors(syncCloudflare);
  refresh();
  return result;
}

export async function enableDomainMxAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  const domainId = idSchema.parse(id);
  const result = await reportCloudflareErrors(() => enableDomainMx(domainId));
  refresh();
  return result;
}

export async function addSubdomainAction(
  parentId: string,
  name: string,
): Promise<ActionResult> {
  await requireAdmin();
  const id = idSchema.parse(parentId);
  const parsed = subdomainSchema.safeParse(name);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Tên chỉ gồm chữ không dấu, số và dấu gạch ngang, ví dụ: mail.",
    };
  }
  const result = await reportCloudflareErrors(() =>
    addSubdomain(id, parsed.data),
  );
  refresh();
  return result;
}
