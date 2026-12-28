import Link from "next/link";
import type { SentRow } from "@/lib/types";

export function SentList({ emails }: { emails: SentRow[] }) {
  if (emails.length === 0) {
    return <p className="text-[15px] text-muted">Chưa gửi thư nào.</p>;
  }
  return (
    <ul className="flex flex-col border-t border-line-soft">
      {emails.map((email) => (
        <li key={email.id} className="border-b border-line-soft">
          <Link
            href={`/sent/${email.id}`}
            className="flex flex-col gap-x-6 gap-y-1 rounded-md px-2 py-3 text-sm hover:bg-mint-soft desk:flex-row desk:items-center"
          >
            <span className="flex min-w-0 flex-col desk:w-56 desk:flex-none">
              <span className="truncate font-semibold">{email.sentBy}</span>
              <span className="truncate text-[13px] text-muted">
                {email.fromAddress}
              </span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-semibold">{email.subject}</span>
              <span className="truncate text-[13px] text-muted">
                Tới {email.to}
              </span>
              {!email.confirmed && (
                <span className="text-[13px] text-warning">
                  Chưa rõ đã gửi được hay chưa
                </span>
              )}
            </span>
            <span className="flex-none text-[13px] text-muted">
              {email.fileCount > 0 && `${email.fileCount} tệp, `}
              {email.time}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
