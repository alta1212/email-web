import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SentReader } from "@/components/sent/sent-reader";
import { PageLayout, PageSkeleton } from "@/components/ui/page";
import { getSentEmail } from "@/server/services/outbox";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Thư đã gửi" };

async function SentEmailContent({ params }: PageProps<"/sent/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const email = await getSentEmail(user, id);
  return (
    <PageLayout>
      <Link
        href="/sent"
        className="flex min-h-11 items-center self-start text-sm font-semibold text-brand"
      >
        Về danh sách đã gửi
      </Link>
      {email ? (
        <SentReader email={email} />
      ) : (
        <p className="text-[15px]">Không tìm thấy thư này.</p>
      )}
    </PageLayout>
  );
}

export default function SentEmailPage(props: PageProps<"/sent/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SentEmailContent {...props} />
    </Suspense>
  );
}
