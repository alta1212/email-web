import type { Metadata } from "next";
import { Suspense } from "react";
import { SentList } from "@/components/sent/sent-list";
import { PageHeader, PageLayout, PageSkeleton } from "@/components/ui/page";
import { listSentEmails } from "@/server/services/outbox";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Đã gửi" };

async function SentContent() {
  const user = await requireUser();
  const emails = await listSentEmails(user);
  return (
    <PageLayout>
      <PageHeader
        title="Đã gửi"
        description={
          user.role === "ADMIN"
            ? "Thư mọi người đã gửi từ MailPost."
            : "Thư bạn đã gửi từ MailPost."
        }
      />
      <SentList emails={emails} />
    </PageLayout>
  );
}

export default function SentPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SentContent />
    </Suspense>
  );
}
