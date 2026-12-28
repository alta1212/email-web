import { findAttachment, readAttachment } from "@/server/services/emails";
import { getCurrentUser } from "@/server/session";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/attachments/[id]">,
) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { id } = await params;
  const attachment = await findAttachment(user, id);
  if (!attachment) return new Response("Not found", { status: 404 });

  let content;
  try {
    content = await readAttachment(attachment);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "unknown error";
    console.error(`[attachments] ${id}: ${reason}`);
    return new Response("Storage unavailable", { status: 502 });
  }
  if (!content) return new Response("Not found", { status: 404 });

  // Always a download with a neutral type, so mailed HTML never runs here.
  return new Response(new Uint8Array(content), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(attachment.filename)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
