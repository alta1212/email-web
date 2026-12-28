import type { TokenPermissions } from "@/lib/types";

const PERMISSIONS: {
  key: keyof TokenPermissions;
  name: string;
  note: string;
}[] = [
  { key: "zones", name: "Zone > Zone: Read", note: "Đọc danh sách domain" },
  {
    key: "settings",
    name: "Zone > Zone Settings: Edit",
    note: "Bật nhận mail và thêm bản ghi MX",
  },
  {
    key: "rules",
    name: "Zone > Email Routing Rules: Edit",
    note: "Tạo, sửa, xóa router",
  },
  {
    key: "addresses",
    name: "Account > Email Routing Addresses: Edit",
    note: "Thêm địa chỉ đích",
  },
];

export function PermissionList({
  permissions,
}: {
  permissions: TokenPermissions | null;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="text-sm font-semibold">Quyền cần có</h3>
      <ul className="flex flex-col gap-3 text-sm">
        {PERMISSIONS.map(({ key, name, note }) => (
          <li key={key} className="flex justify-between gap-3">
            <span className="flex flex-col">
              <span className="font-medium">{name}</span>
              <span className="text-[13px] text-muted">{note}</span>
            </span>
            <PermissionState allowed={permissions?.[key]} />
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-muted">
        Bước kiểm tra chỉ thử quyền đọc. Hãy chọn đúng mức Edit khi tạo token.
      </p>
    </div>
  );
}

function PermissionState({ allowed }: { allowed: boolean | undefined }) {
  if (allowed === undefined) {
    return <span className="flex-none text-muted">Chưa kiểm tra</span>;
  }
  return (
    <span
      className={`flex-none font-medium ${allowed ? "text-brand" : "text-danger"}`}
    >
      {allowed ? "Có" : "Thiếu"}
    </span>
  );
}
