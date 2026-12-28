import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/fields";
import { SidePanel } from "@/components/ui/page";

const PERMISSIONS = [
  { name: "Zone: Read", note: "Đọc danh sách domain" },
  { name: "Email Routing Rules: Edit", note: "Tạo, sửa, xóa router" },
  { name: "Email Routing Addresses: Edit", note: "Thêm địa chỉ đích" },
  { name: "DNS: Edit", note: "Thêm bản ghi MX giúp bạn" },
];

/** Disabled until the Cloudflare API integration can verify a token. */
export function KeyForm() {
  return (
    <SidePanel label="Thêm key Cloudflare" title="Thêm key Cloudflare">
      <p className="-mt-3 text-sm leading-relaxed text-muted">
        Dùng API token giới hạn quyền, không dùng Global API Key.
      </p>
      <Field label="Tên gợi nhớ" htmlFor="key-name">
        <TextInput
          id="key-name"
          disabled
          placeholder="ví dụ: Tài khoản công ty"
        />
      </Field>
      <Field label="API token" htmlFor="key-token">
        <TextInput
          id="key-token"
          type="password"
          autoComplete="off"
          disabled
          placeholder="Dán token vào đây"
        />
      </Field>
      <div className="flex flex-col gap-2.5">
        <h3 className="text-sm font-semibold">Quyền cần có</h3>
        <ul className="flex flex-col gap-3 text-sm">
          {PERMISSIONS.map(({ name, note }) => (
            <li key={name} className="flex flex-col">
              <span className="font-medium">{name}</span>
              <span className="text-[13px] text-muted">{note}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-sm text-warning">
        Phần nối Cloudflare chưa hoàn thiện nên chưa thêm được key.
      </p>
      <Button disabled>Kiểm tra token</Button>
    </SidePanel>
  );
}
