import type { Metadata } from "next";
import { Suspense } from "react";
import { ComposeForm } from "@/components/compose/compose-form";
import { PageHeader, PageLayout, PageSkeleton } from "@/components/ui/page";
import { getReplyDraft } from "@/server/services/outbox";
import { listSenderOptions } from "@/server/services/senders";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Soạn thư" };

async function ComposeContent({ searchParams }: PageProps<"/compose">) {
  const user = await requireUser();
  const { reply } = await searchParams;
  const [senders, draft] = await Promise.all([
    listSenderOptions(user),
    typeof reply === "string" ? getReplyDraft(user, reply) : null,
  ]);
  return (
    <PageLayout>
      <PageHeader
        title={draft ? "Trả lời thư" : "Soạn thư"}
        description="Gửi qua Resend từ email được cấp."
      />
      {senders.length === 0 ? (
        <p className="text-[15px] leading-relaxed">
          {user.role === "ADMIN"
            ? "Chưa có email gửi nào. Thêm ở trang Email gửi đi."
            : "Tài khoản này chưa được cấp email gửi đi. Hãy nhờ admin cấp."}
        </p>
      ) : (
        <ComposeForm
          key={draft?.replyToId ?? "new"}
          senders={senders}
          draft={draft}
        />
      )}
    </PageLayout>
  );
}

export default function ComposePage(props: PageProps<"/compose">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ComposeContent {...props} />
    </Suspense>
  );
}
