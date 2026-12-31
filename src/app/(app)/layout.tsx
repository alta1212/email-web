import { type ReactNode, Suspense } from "react";
import { ComposeProvider } from "@/components/compose/compose-provider";
import { ImagePreferenceProvider } from "@/components/inbox/image-preference";
import { Sidebar } from "@/components/shell/sidebar";
import { PageSkeleton } from "@/components/ui/page";
import { listSenderOptions } from "@/server/services/senders";
import { requireUser } from "@/server/session";

async function AppShell({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const senders = await listSenderOptions(user);
  return (
    <ComposeProvider senders={senders}>
      <div className="min-h-dvh desk:flex desk:h-dvh">
        <Sidebar name={user.name} isAdmin={user.role === "ADMIN"} />
        <main className="min-w-0 desk:flex-1 desk:overflow-y-auto">
          <ImagePreferenceProvider autoLoad={user.autoLoadImages}>
            {children}
          </ImagePreferenceProvider>
        </main>
      </div>
    </ComposeProvider>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
