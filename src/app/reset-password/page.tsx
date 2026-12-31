import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthLink } from "@/components/login/auth-link";
import { AuthPage } from "@/components/login/auth-page";
import { ResetPasswordForm } from "@/components/login/reset-password-form";
import { findResetEmail } from "@/server/services/password-reset";

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu",
  // The address contains the token.
  referrer: "no-referrer",
  robots: { index: false },
};

async function ResetContent({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  const email = typeof token === "string" ? await findResetEmail(token) : null;
  if (typeof token !== "string" || !email) {
    return (
      <>
        <p role="alert" className="text-[15px] leading-relaxed">
          Link đã hết hạn hoặc đã được dùng.
        </p>
        <AuthLink href="/forgot-password">Yêu cầu link mới</AuthLink>
      </>
    );
  }
  return <ResetPasswordForm token={token} email={email} />;
}

export default function ResetPasswordPage(props: PageProps<"/reset-password">) {
  return (
    <AuthPage
      title="Đặt lại mật khẩu"
      description="Chọn mật khẩu mới cho tài khoản của bạn."
    >
      <Suspense fallback={<p className="text-sm text-muted">Đang tải…</p>}>
        <ResetContent {...props} />
      </Suspense>
    </AuthPage>
  );
}
