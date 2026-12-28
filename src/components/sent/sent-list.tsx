import type { SentRow } from "@/lib/types";
import { SentItem } from "./sent-item";

export function SentList({ emails }: { emails: SentRow[] }) {
  if (emails.length === 0) {
    return <p className="text-[15px] text-muted">Chưa gửi thư nào.</p>;
  }
  return (
    <ul className="flex max-w-[860px] flex-col border-t border-line-soft">
      {emails.map((email) => (
        <li key={email.id} className="border-b border-line-soft">
          <SentItem email={email} />
        </li>
      ))}
    </ul>
  );
}
