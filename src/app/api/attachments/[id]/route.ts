import { getAttachment } from "@/server/services/emails";
import { getCurrentUser } from "@/server/session";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/attachments/[id]">,
) {
  const user = await getCurrentUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  const file = await getAttachment(user, (await params).id);
  if (!file) return new Response("Not found", { status: 404 });

  // Always a download with a neutral type, so mailed HTML never runs here.
  return new Response(new Uint8Array(file.content), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
