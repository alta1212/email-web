import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/page";
import { UsersView } from "@/components/users/users-view";
import { listDomainOptions } from "@/server/services/domains";
import { listSenderOptions } from "@/server/services/senders";
import { listUsers } from "@/server/services/users";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Người dùng" };

async function UsersContent() {
  const admin = await requireAdmin();
  const [users, domains, senders] = await Promise.all([
    listUsers(admin.id),
    listDomainOptions(admin),
    listSenderOptions(admin),
  ]);
  return (
    <UsersView
      users={users}
      domains={domains}
      senders={senders}
      currentUserId={admin.id}
    />
  );
}

export default function UsersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UsersContent />
    </Suspense>
  );
}
