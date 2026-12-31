import type { Metadata } from "next";
import { AuthLink } from "@/components/login/auth-link";
import { AuthPage } from "@/components/login/auth-page";
import { ForgotPasswordForm } from "@/components/login/forgot-password-form";

export const metadata: Metadata = { title: "Quên mật khẩu" };

export default function ForgotPasswordPage() {
  return (
    <AuthPage
      title="Quên mật khẩu"
      description="Nhập email đăng nhập để nhận link đổi mật khẩu."
    >
      <ForgotPasswordForm />
      <AuthLink href="/login">Về trang đăng nhập</AuthLink>
    </AuthPage>
  );
}
