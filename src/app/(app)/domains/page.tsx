import type { Metadata } from "next";
import { Suspense } from "react";
import { DomainsView } from "@/components/domains/domains-view";
import { PageSkeleton } from "@/components/ui/page";
import {
  lastSyncTime,
  listCloudflareKeys,
  listDomains,
} from "@/server/services/domains";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Domain" };

async function DomainsContent() {
  await requireAdmin();
  const [domains, keys, syncedAt] = await Promise.all([
    listDomains(),
    listCloudflareKeys(),
    lastSyncTime(),
  ]);
  return <DomainsView domains={domains} keys={keys} syncedAt={syncedAt} />;
}

export default function DomainsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DomainsContent />
    </Suspense>
  );
}
