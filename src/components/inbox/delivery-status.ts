import type { DeliveryStatus } from "@/generated/prisma/enums";

export const DELIVERY_STATUS: Record<
  DeliveryStatus,
  { label: string; className: string }
> = {
  PENDING: { label: "Chờ chuyển", className: "text-warning" },
  FORWARDED: { label: "Đã chuyển", className: "text-brand" },
  FAILED: { label: "Chuyển lỗi", className: "text-danger" },
  STORED: { label: "Chỉ lưu", className: "text-muted" },
};
