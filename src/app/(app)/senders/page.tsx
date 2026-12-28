import type { Metadata } from "next";
import { Suspense } from "react";
import { SendersView } from "@/components/senders/senders-view";
import { PageSkeleton } from "@/components/ui/page";
import { getSenderOverview } from "@/server/services/senders";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = { title: "Email gửi đi" };

async function SendersContent() {
  await requireAdmin();
  return <SendersView overview={await getSenderOverview()} />;
}

export default function SendersPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SendersContent />
    </Suspense>
  );
}
