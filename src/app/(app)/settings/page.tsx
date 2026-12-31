import type { Metadata } from "next";
import { Suspense } from "react";
import { ImageSetting } from "@/components/settings/image-setting";
import { PasswordForm } from "@/components/settings/password-form";
import { PageHeader, PageLayout, PageSkeleton } from "@/components/ui/page";
import { requireUser } from "@/server/session";

export const metadata: Metadata = { title: "Cài đặt" };

async function SettingsContent() {
  const { name, email, role, autoLoadImages } = await requireUser();
  const account = [
    ["Tên", name],
    ["Email", email],
    ["Vai trò", role === "ADMIN" ? "Admin" : "User"],
  ];
  return (
    <PageLayout>
      <PageHeader title="Cài đặt" description="Tài khoản của bạn." />
      <div className="flex max-w-[480px] flex-col gap-7">
        <dl className="flex flex-col text-sm">
          {account.map(([label, value]) => (
            <div
              key={label}
              className="flex min-h-11 items-center justify-between gap-4 border-b border-line-soft"
            >
              <dt className="text-muted">{label}</dt>
              <dd className="font-semibold wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
        <ImageSetting autoLoad={autoLoadImages} />
        <PasswordForm email={email} />
      </div>
    </PageLayout>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SettingsContent />
    </Suspense>
  );
}
