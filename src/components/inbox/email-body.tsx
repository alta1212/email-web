import type { EmailDetail } from "@/lib/types";
import { AttachmentList } from "./attachment-list";
import { HtmlFrame } from "./html-frame";

export function EmailBody({
  email,
  asText,
}: {
  email: EmailDetail;
  asText: boolean;
}) {
  return (
    <>
      {email.htmlBody && !asText ? (
        <HtmlFrame html={email.htmlBody} />
      ) : email.textBody ? (
        <div className="text-[15px] leading-[1.7] wrap-anywhere whitespace-pre-wrap">
          {email.textBody.trim()}
        </div>
      ) : (
        <p className="text-[15px] text-muted">Thư này không có nội dung.</p>
      )}
      {email.attachments.length > 0 && (
        <AttachmentList files={email.attachments} />
      )}
    </>
  );
}
