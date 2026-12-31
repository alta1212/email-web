import type { Metadata } from "next";
import { AuthLink } from "@/components/login/auth-link";
import { AuthPage } from "@/components/login/auth-page";
import { LoginForm } from "@/components/login/login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <AuthPage
      title="Đăng nhập"
      description="Dùng tài khoản admin đã cấp cho bạn."
    >
      <LoginForm />
      <AuthLink href="/forgot-password">Quên mật khẩu?</AuthLink>
    </AuthPage>
  );
}
