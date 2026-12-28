import { Checkbox, Select, TextInput } from "@/components/ui/fields";
import type { DomainOption, EmailListItem } from "@/lib/types";
import { AddressTabs } from "./address-tabs";
import { DomainPicker } from "./domain-picker";
import type { InboxFilters } from "./filters";
import { ReloadButton } from "./reload-button";

type InboxToolbarProps = {
  emails: EmailListItem[];
  domains: DomainOption[];
  filters: InboxFilters;
  onChange: (patch: Partial<InboxFilters>) => void;
};

const STATUS_OPTIONS: { value: InboxFilters["status"]; label: string }[] = [
  { value: "ALL", label: "Mọi trạng thái" },
  { value: "FORWARDED", label: "Đã chuyển tiếp" },
  { value: "PENDING", label: "Chờ chuyển" },
  { value: "FAILED", label: "Chuyển lỗi" },
  { value: "STORED", label: "Chỉ lưu" },
];

const TIME_OPTIONS: { value: InboxFilters["maxDaysAgo"]; label: string }[] = [
  { value: "ALL", label: "Mọi lúc" },
  { value: "0", label: "Hôm nay" },
  { value: "7", label: "7 ngày qua" },
];

export function InboxToolbar({
  emails,
  domains,
  filters,
  onChange,
}: InboxToolbarProps) {
  const unread = emails.filter((email) => email.unread).length;
  const onlyDomain =
    filters.domainIds.length === 1
      ? domains.find((domain) => domain.id === filters.domainIds[0])
      : undefined;
  const addresses = onlyDomain
    ? [
        ...new Set(
          emails
            .filter((email) => email.domainId === onlyDomain.id)
            .map((email) => email.recipient),
        ),
      ]
    : [];

  return (
    <div className="flex flex-col gap-3.5 border-b border-line px-5 pt-5 pb-4">
      <div className="-my-1.5 flex items-center gap-2">
        <h1 className="text-2xl leading-[1.3] font-bold tracking-[-0.02em]">
          Hộp thư
        </h1>
        <span className="ml-auto text-sm text-muted">
          {unread ? `${unread} thư chưa đọc` : "Đã đọc hết"}
        </span>
        <ReloadButton />
      </div>
      <TextInput
        type="search"
        aria-label="Tìm thư"
        placeholder="Tìm người gửi, tiêu đề, địa chỉ nhận"
        value={filters.query}
        onChange={(event) => onChange({ query: event.target.value })}
      />
      <DomainPicker
        domains={domains}
        selectedIds={filters.domainIds}
        countOf={(id) =>
          id === null
            ? emails.length
            : emails.filter((email) => email.domainId === id).length
        }
        onChange={(domainIds) => onChange({ domainIds, address: null })}
      />
      {onlyDomain && (
        <AddressTabs
          addresses={addresses}
          color={onlyDomain.color}
          selected={filters.address}
          onSelect={(address) => onChange({ address })}
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Select
          aria-label="Trạng thái chuyển tiếp"
          className="flex-[1_1_140px]"
          value={filters.status}
          onChange={(event) =>
            onChange({
              status: STATUS_OPTIONS.find((o) => o.value === event.target.value)
                ?.value,
            })
          }
        >
          {STATUS_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Thời gian"
          className="flex-[1_1_120px]"
          value={filters.maxDaysAgo}
          onChange={(event) =>
            onChange({
              maxDaysAgo: TIME_OPTIONS.find(
                (o) => o.value === event.target.value,
              )?.value,
            })
          }
        >
          {TIME_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <Checkbox
            checked={filters.unreadOnly}
            onChange={() => onChange({ unreadOnly: !filters.unreadOnly })}
          />
          Chưa đọc
        </label>
      </div>
    </div>
  );
}
