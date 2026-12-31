"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/types";
import { setAutoLoadImages } from "../services/users";
import { requireUser } from "../session";

export async function setAutoLoadImagesAction(
  autoLoad: boolean,
): Promise<ActionResult> {
  const user = await requireUser();
  await setAutoLoadImages(user.id, z.boolean().parse(autoLoad));
  refresh();
  return { ok: true };
}
