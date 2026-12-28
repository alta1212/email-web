import type { Metadata } from "next";
import { Suspense } from "react";
import { RoutersView } from "@/components/routers/routers-view";
import { PageSkeleton } from "@/components/ui/page";
import { listDomainOptions } from "@/server/services/domains";
import { listDestinations, listRouters } from "@/server/services/routers";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Email router" };

async function RoutersContent() {
  const admin = await requireAdmin();
  const [routers, destinations, domains] = await Promise.all([
    listRouters(),
    listDestinations(),
    listDomainOptions(admin),
  ]);
  return (
    <RoutersView
      routers={routers}
      destinations={destinations}
      domains={domains}
    />
  );
}

export default function RoutersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RoutersContent />
    </Suspense>
  );
}
