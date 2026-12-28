import { fileSize } from "@/lib/format";
import type { EmailDetail } from "@/lib/types";

// Blocks remote content, so opening a mail does not trigger tracking pixels.
const FRAME_HEAD = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><base target="_blank">`;

export function EmailBody({ email }: { email: EmailDetail }) {
  return (
    <>
      {email.textBody ? (
        <div className="text-[15px] leading-[1.7] wrap-anywhere whitespace-pre-wrap">
          {email.textBody.trim()}
        </div>
      ) : email.htmlBody ? (
        // The empty sandbox disables scripts, forms and same-origin access.
        <iframe
          title="Nội dung thư"
          sandbox=""
          srcDoc={FRAME_HEAD + email.htmlBody}
          className="h-[70vh] w-full rounded-lg border border-line-soft"
        />
      ) : (
        <p className="text-[15px] text-muted">Thư này không có nội dung.</p>
      )}
      {email.attachments.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {email.attachments.map((file) => (
            <li key={file.id}>
              <a
                href={`/api/attachments/${file.id}`}
                download
                className="flex min-h-12 items-center gap-3 rounded-lg border border-field px-4 text-sm"
              >
                <span className="font-semibold wrap-anywhere">
                  {file.filename}
                </span>
                <span className="flex-none text-muted">
                  {fileSize(file.size)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
