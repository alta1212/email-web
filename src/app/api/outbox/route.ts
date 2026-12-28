import { z } from "zod";
import { MAX_FILES, MAX_TOTAL_BYTES } from "@/lib/attachment-limits";
import type { ActionResult } from "@/lib/types";
import { sendFromUser } from "@/server/services/outbox";
import { canSend, reportResendErrors } from "@/server/services/senders";
import { getCurrentUser } from "@/server/session";

const MAX_RECIPIENTS = 50;
/** Room for the text and the form encoding around the files. */
const MAX_BODY_BYTES = MAX_TOTAL_BYTES + 2 * 1000 ** 2;

const address = z.string().trim().toLowerCase().pipe(z.email());
const composeSchema = z
  .object({
    senderId: z.string().min(1).max(64),
    to: z.array(address).min(1),
    cc: z.array(address),
    bcc: z.array(address),
    subject: z
      .string()
      .trim()
      .min(1)
      .max(500)
      .regex(/^[^\r\n]*$/),
    text: z.string().trim().min(1).max(200_000),
    html: z.string().min(1).max(1_000_000),
    replyToId: z.string().min(1).max(64).nullable(),
  })
  .refine(
    ({ to, cc, bcc }) => to.length + cc.length + bcc.length <= MAX_RECIPIENTS,
  );

const answer = (result: ActionResult, status = 200) =>
  Response.json(result, { status });
const refuse = (error: string, status: number) =>
  answer({ ok: false, error }, status);

function parseEmail(value: FormDataEntryValue | null) {
  try {
    return composeSchema.safeParse(JSON.parse(String(value))).data;
  } catch {
    return undefined;
  }
}

// A route instead of a server action, whose body limit applies to every action.
export async function POST(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return refuse("Không hợp lệ.", 403);
  const user = await getCurrentUser();
  if (!user) return refuse("Hãy đăng nhập lại.", 401);
  if (!(await canSend(user))) {
    return refuse("Tài khoản này chưa được cấp email gửi đi.", 403);
  }
  const length = Number(request.headers.get("content-length"));
  if (!length || length > MAX_BODY_BYTES) {
    return refuse("Tệp đính kèm quá lớn.", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return refuse("Không đọc được dữ liệu gửi lên.", 400);
  }
  const email = parseEmail(form.get("email"));
  if (!email) {
    return refuse(
      `Cần tiêu đề, nội dung và 1 đến ${MAX_RECIPIENTS} địa chỉ nhận hợp lệ.`,
      400,
    );
  }
  const files = form.getAll("files").filter((item) => item instanceof File);
  const total = files.reduce((sum, { size }) => sum + size, 0);
  if (files.length > MAX_FILES || total > MAX_TOTAL_BYTES) {
    return refuse("Tệp đính kèm quá nhiều hoặc quá lớn.", 413);
  }
  const attachments = await Promise.all(
    files.map(async (file) => ({
      filename: file.name,
      content: Buffer.from(await file.arrayBuffer()).toString("base64"),
    })),
  );
  return answer(
    await reportResendErrors(() => sendFromUser(user, email, attachments)),
  );
}
