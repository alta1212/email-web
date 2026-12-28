import type { Metadata } from "next";
import { Suspense } from "react";
import { InboxView } from "@/components/inbox/inbox-view";
import { PageSkeleton } from "@/components/ui/page";
import { listDomainOptions } from "@/server/services/domains";
import { getEmail, listEmails } from "@/server/services/emails";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Hộp thư" };

async function InboxContent() {
  const user = await requireUser();
  const [emails, domains] = await Promise.all([
    listEmails(user),
    listDomainOptions(user),
  ]);
  const first = emails[0] ? await getEmail(user, emails[0].id) : null;
  return (
    <InboxView
      emails={emails}
      domains={domains}
      initialEmail={first}
      isAdmin={user.role === "ADMIN"}
    />
  );
}

export default function InboxPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InboxContent />
    </Suspense>
  );
}
