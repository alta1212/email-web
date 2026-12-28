import type { SentRow } from "@/lib/types";

export function SentList({ emails }: { emails: SentRow[] }) {
  if (emails.length === 0) {
    return <p className="text-[15px] text-muted">Chưa gửi thư nào.</p>;
  }
  return (
    <ul className="flex max-w-[860px] flex-col border-t border-line-soft">
      {emails.map((email) => (
        <li key={email.id} className="border-b border-line-soft">
          <details>
            <summary className="cursor-pointer py-3 text-sm leading-relaxed">
              <span className="font-semibold wrap-anywhere">
                {email.subject}
              </span>
              <span className="block pl-4 wrap-anywhere text-muted">
                Tới {email.to}, {email.time}
              </span>
              {!email.confirmed && (
                <span className="block pl-4 text-warning">
                  Chưa rõ đã gửi được hay chưa, hãy kiểm tra trên Resend.
                </span>
              )}
            </summary>
            <div className="flex flex-col gap-3 pb-5 pl-4 text-sm">
              <p className="wrap-anywhere text-muted">
                Từ {email.from}
                {email.cc && `, Cc ${email.cc}`}, người gửi: {email.sentBy}
              </p>
              <div className="text-[15px] leading-[1.7] wrap-anywhere whitespace-pre-wrap">
                {email.text}
              </div>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
