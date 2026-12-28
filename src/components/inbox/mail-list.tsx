import { Button } from "@/components/ui/button";
import { DomainDot } from "@/components/ui/domain-dot";
import type { EmailListItem } from "@/lib/types";
import { DELIVERY_STATUS } from "./delivery-status";

type MailListProps = {
  emails: EmailListItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
};

export function MailList({
  emails,
  selectedId,
  onSelect,
  isFiltered,
  onClearFilters,
}: MailListProps) {
  if (emails.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 px-5 py-12">
        <span className="font-semibold">
          {isFiltered ? "Không có thư nào khớp bộ lọc" : "Chưa có thư nào"}
        </span>
        {isFiltered && (
          <Button variant="soft" onClick={onClearFilters}>
            Bỏ hết bộ lọc
          </Button>
        )}
      </div>
    );
  }
  return (
    <ul>
      {emails.map((email) => (
        <li key={email.id}>
          <MailRow
            email={email}
            active={email.id === selectedId}
            onSelect={() => onSelect(email.id)}
          />
        </li>
      ))}
    </ul>
  );
}

function MailRow({
  email,
  active,
  onSelect,
}: {
  email: EmailListItem;
  active: boolean;
  onSelect: () => void;
}) {
  const status = DELIVERY_STATUS[email.status];
  const weight = email.unread ? "font-bold" : "font-normal";
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={active ? "true" : undefined}
      className={`flex w-full gap-3 border-b border-line-soft px-5 py-3 text-left -outline-offset-2! ${active ? "desk:bg-mint" : ""}`}
    >
      <DomainDot color={email.color} className="mt-1.5" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
        <span className="flex justify-between gap-3">
          <span className={`truncate ${weight}`}>
            {email.fromName || email.fromAddress}
            {email.unread && <span className="sr-only"> (chưa đọc)</span>}
          </span>
          <span className="flex-none text-[13px] text-muted">{email.time}</span>
        </span>
        <span className={`truncate ${weight}`}>
          {email.subject || "(Không có tiêu đề)"}
        </span>
        <span className="flex justify-between gap-3 text-[13px] text-muted">
          <span className="truncate">tới {email.recipient}</span>
          <span className={`flex-none font-medium ${status.className}`}>
            {status.label}
          </span>
        </span>
      </span>
    </button>
  );
}
