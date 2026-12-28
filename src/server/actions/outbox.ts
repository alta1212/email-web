"use server";

import { z } from "zod";
import type { ComposeDraft } from "@/lib/types";
import { getReplyDraft } from "../services/outbox";
import { requireUser } from "../session";

const idSchema = z.string().min(1).max(64);

/** Null when the email is gone or the user may not read it. */
export async function getReplyDraftAction(
  emailId: string,
): Promise<ComposeDraft | null> {
  const user = await requireUser();
  return getReplyDraft(user, idSchema.parse(emailId));
}
