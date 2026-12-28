"use server";

import { z } from "zod";
import type { ActionResult, ComposeInput } from "@/lib/types";
import { sendFromUser } from "../services/outbox";
import { reportResendErrors } from "../services/senders";
import { requireUser } from "../session";

const MAX_RECIPIENTS = 50;
const address = z.string().trim().toLowerCase().pipe(z.email());

const composeSchema = z
  .object({
    senderId: z.string().min(1).max(64),
    to: z.array(address).min(1),
    cc: z.array(address),
    subject: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .regex(/^[^\r\n]*$/),
    text: z.string().trim().min(1).max(100_000),
    replyToId: z.string().min(1).max(64).nullable(),
  })
  .refine(({ to, cc }) => to.length + cc.length <= MAX_RECIPIENTS);

export async function sendEmailAction(
  input: ComposeInput,
): Promise<ActionResult> {
  const user = await requireUser();
  const parsed = composeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: `Cần tiêu đề, nội dung và 1 đến ${MAX_RECIPIENTS} địa chỉ nhận hợp lệ.`,
    };
  }
  return reportResendErrors(() => sendFromUser(user, parsed.data));
}
