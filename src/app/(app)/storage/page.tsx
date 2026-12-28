import type { Metadata } from "next";
import { Suspense } from "react";
import { StorageUsage } from "@/components/storage/storage-usage";
import { PageHeader, PageLayout, PageSkeleton } from "@/components/ui/page";
import { getStorageOverview } from "@/server/services/attachment-storage";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Lưu trữ R2" };

async function StorageContent() {
  await requireAdmin();
  const storage = await getStorageOverview();
  return (
    <PageLayout>
      <PageHeader
        title="Lưu trữ R2"
        description="Tệp đính kèm được lưu trên Cloudflare R2."
      />
      {storage ? (
        <StorageUsage storage={storage} />
      ) : (
        <p className="text-[15px] leading-relaxed">
          Chưa cấu hình R2, tệp đang nằm trong database. Đặt các biến R2_… trong
          file .env trên máy chủ rồi khởi động lại app.
        </p>
      )}
    </PageLayout>
  );
}

export default function StoragePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <StorageContent />
    </Suspense>
  );
}
