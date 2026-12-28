import { type ReactNode, Suspense } from "react";
import { Sidebar } from "@/components/shell/sidebar";
import { PageSkeleton } from "@/components/ui/page";
import { requireUser } from "@/server/session";

async function AppShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-screen desk:flex">
      <Sidebar name={user.name} isAdmin={user.role === "ADMIN"} />
      <main className="min-w-0 desk:flex-1">{children}</main>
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
