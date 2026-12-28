import { DomainDot } from "@/components/ui/domain-dot";
import { CELL, type Column, Table } from "@/components/ui/table";
import type { DomainOption, UserRow } from "@/lib/types";

const COLUMNS: Column[] = [
  { label: "Người dùng", width: "32%" },
  { label: "Quyền", width: "12%" },
  { label: "Domain được xem", width: "36%" },
  { label: "Đăng nhập gần nhất", width: "20%" },
];

type UserTableProps = {
  users: UserRow[];
  domains: DomainOption[];
  selectedId: string | null;
  onEdit: (user: UserRow) => void;
};

export function UserTable({
  users,
  domains,
  selectedId,
  onEdit,
}: UserTableProps) {
  return (
    <Table columns={COLUMNS}>
      {users.map((user) => (
        <tr key={user.id} className={user.id === selectedId ? "bg-mint" : ""}>
          <th scope="row" className={CELL}>
            <button
              type="button"
              onClick={() => onEdit(user)}
              className="flex min-h-11 flex-col justify-center gap-0.5 text-left"
            >
              <span className="font-semibold underline decoration-field underline-offset-3">
                {user.name}
              </span>
              <span className="text-[13px] text-muted">{user.email}</span>
            </button>
          </th>
          <td className={CELL}>{user.role === "ADMIN" ? "Admin" : "User"}</td>
          <td className={CELL}>
            <DomainAccess user={user} domains={domains} />
          </td>
          <td className={`${CELL} text-muted`}>{user.lastLogin}</td>
        </tr>
      ))}
    </Table>
  );
}

function DomainAccess({
  user,
  domains,
}: {
  user: UserRow;
  domains: DomainOption[];
}) {
  if (user.role === "ADMIN") return "Mọi domain";
  const allowed = domains.filter(({ id }) => user.domainIds.includes(id));
  if (allowed.length === 0) {
    return <span className="text-warning">Chưa giao domain</span>;
  }
  return (
    <div className="flex flex-wrap gap-x-3.5 gap-y-1.5">
      {allowed.map((domain) => (
        <span key={domain.id} className="flex items-center gap-1.75">
          <DomainDot color={domain.color} />
          {domain.name}
        </span>
      ))}
    </div>
  );
}
