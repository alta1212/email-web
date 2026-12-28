import { DomainDot } from "@/components/ui/domain-dot";
import { Switch } from "@/components/ui/switch";
import { CELL, type Column, Table } from "@/components/ui/table";
import type { RouterRow } from "@/lib/types";
import { actionTitle } from "./router-actions";

const COLUMNS: Column[] = [
  { label: "Địa chỉ nhận", width: "32%" },
  { label: "Xử lý", width: "34%" },
  { label: "Thư 7 ngày", width: "16%" },
  { label: "Trạng thái", width: "18%" },
];

type RouterTableProps = {
  routers: RouterRow[];
  selectedId: string | null;
  pending: boolean;
  onEdit: (router: RouterRow) => void;
  onToggle: (router: RouterRow) => void;
};

function targetText({ action, destinations }: RouterRow) {
  if (action === "STORE") return "Đọc trong MailPost";
  if (action === "DROP") return "Không lưu, không báo lại";
  return destinations.map(({ email }) => email).join(", ");
}

export function RouterTable({
  routers,
  selectedId,
  pending,
  onEdit,
  onToggle,
}: RouterTableProps) {
  return (
    <Table columns={COLUMNS}>
      {routers.map((router) => {
        const isCatchAll = router.localPart === "*";
        const address = `${router.localPart}@${router.domainName}`;
        const unverified = router.destinations.some((d) => !d.verified);
        return (
          <tr
            key={router.id}
            className={router.id === selectedId ? "bg-mint" : ""}
          >
            <th scope="row" className={CELL}>
              <button
                type="button"
                onClick={() => onEdit(router)}
                aria-label={`Sửa ${address}`}
                className="flex min-h-10 items-center gap-2.5 text-left"
              >
                <DomainDot color={router.color} />
                <span>
                  <span className="font-semibold underline decoration-field underline-offset-3">
                    {isCatchAll ? "Mọi địa chỉ khác" : router.localPart}
                  </span>
                  <span className="text-muted">
                    {isCatchAll && " "}@{router.domainName}
                  </span>
                </span>
              </button>
            </th>
            <td className={CELL}>
              <div className="flex flex-col gap-0.5">
                <span>{actionTitle(router.action)}</span>
                <span
                  className={`text-[13px] wrap-anywhere ${unverified ? "text-danger" : "text-muted"}`}
                >
                  {targetText(router)}
                  {unverified && " (chưa xác minh)"}
                </span>
              </div>
            </td>
            <td className={`${CELL} tabular-nums`}>{router.weeklyCount}</td>
            <td className={CELL}>
              <Switch
                checked={router.enabled}
                label={`Bật router ${address}`}
                text={router.enabled ? "Đang bật" : "Đã tắt"}
                disabled={pending}
                onToggle={() => onToggle(router)}
              />
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
