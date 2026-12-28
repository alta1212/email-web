import { Button } from "@/components/ui/button";
import { DomainDot } from "@/components/ui/domain-dot";
import { Switch } from "@/components/ui/switch";
import { CELL, type Column, Table } from "@/components/ui/table";
import type { MxStatus } from "@/generated/prisma/enums";
import type { DomainRow } from "@/lib/types";

const COLUMNS: Column[] = [
  { label: "Domain", width: "28%" },
  { label: "Email Routing", width: "24%" },
  { label: "Router", width: "12%" },
  { label: "User được xem", width: "18%" },
  { label: "Quản lý", width: "18%" },
];

const MX_STATUS: Record<MxStatus, { label: string; className: string }> = {
  ACTIVE: { label: "Đang hoạt động", className: "text-brand" },
  MISSING: { label: "Chưa bật nhận mail", className: "text-warning" },
  OTHER_PROVIDER: {
    label: "MX đang trỏ dịch vụ khác",
    className: "text-danger",
  },
};

type DomainTableProps = {
  domains: DomainRow[];
  pending: boolean;
  onToggle: (domain: DomainRow) => void;
  onEnableMx: (domain: DomainRow) => void;
};

export function DomainTable({
  domains,
  pending,
  onToggle,
  onEnableMx,
}: DomainTableProps) {
  return (
    <Table columns={COLUMNS}>
      {domains.map((domain) => {
        const mx = MX_STATUS[domain.mxStatus];
        return (
          <tr key={domain.id}>
            <th scope="row" className={CELL}>
              <div className="flex min-h-10 items-center gap-2.5">
                <DomainDot color={domain.isManaged ? domain.color : "#7F8C86"} />
                <span className="flex flex-col">
                  <span className="font-semibold">{domain.name}</span>
                  <span className="text-[13px] text-muted">
                    {domain.keyName ?? "Chưa gắn key"}
                  </span>
                </span>
              </div>
            </th>
            <td className={CELL}>
              <div className="flex flex-col items-start gap-1">
                <span className={mx.className}>{mx.label}</span>
                {domain.mxStatus === "MISSING" && domain.keyName && (
                  <Button
                    variant="soft"
                    className="min-h-9! px-3! text-[13px]!"
                    disabled={pending}
                    onClick={() => onEnableMx(domain)}
                  >
                    Thêm bản ghi MX
                  </Button>
                )}
              </div>
            </td>
            <td className={`${CELL} tabular-nums`}>{domain.routerCount}</td>
            <td className={CELL}>
              {domain.userCount ? `${domain.userCount} user` : "Chỉ admin"}
            </td>
            <td className={CELL}>
              <Switch
                checked={domain.isManaged}
                label={`Quản lý ${domain.name}`}
                text={domain.isManaged ? "Bật" : "Tắt"}
                disabled={pending}
                onToggle={() => onToggle(domain)}
              />
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
