import type { RouterAction } from "@/generated/prisma/enums";

export const ROUTER_ACTIONS: {
  value: RouterAction;
  title: string;
  note: string;
}[] = [
  {
    value: "FORWARD",
    title: "Lưu và chuyển tiếp",
    note: "Vừa xem trong MailPost, vừa nhận ở email riêng.",
  },
  {
    value: "STORE",
    title: "Chỉ lưu vào hộp thư",
    note: "Chỉ đọc trong MailPost.",
  },
  { value: "DROP", title: "Bỏ thư", note: "Dùng cho địa chỉ hay bị spam." },
];

export const actionTitle = (action: RouterAction) =>
  ROUTER_ACTIONS.find(({ value }) => value === action)?.title;
