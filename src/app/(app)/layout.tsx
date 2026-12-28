import { type ReactNode, Suspense } from "react";
import { Sidebar } from "@/components/shell/sidebar";
import { StorageUsage } from "@/components/shell/storage-usage";
import { PageSkeleton } from "@/components/ui/page";
import { getStorageUsage } from "@/server/services/attachment-storage";
import { requireUser } from "@/server/session";

async function AppShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  const used = isAdmin ? await getStorageUsage() : null;
  return (
    <div className="min-h-dvh desk:flex desk:h-dvh">
      <Sidebar name={user.name} isAdmin={isAdmin}>
        {used !== null && <StorageUsage used={used} />}
      </Sidebar>
      <main className="min-w-0 desk:flex-1 desk:overflow-y-auto">{children}</main>
    </div>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
