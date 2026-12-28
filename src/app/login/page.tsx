import type { Metadata } from "next";
import { LoginForm } from "@/components/login/login-form";
import { LoginIllustration } from "@/components/login/login-illustration";
import { Logo } from "@/components/ui/logo";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-wrap">
      <main className="flex min-w-0 flex-[1_1_380px] flex-col justify-between gap-12 px-8 py-10">
        <Logo size={28} />
        <div className="mx-auto flex w-full max-w-[380px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em]">
              Đăng nhập
            </h1>
            <p className="text-[15px] leading-relaxed text-muted">
              Dùng tài khoản admin đã cấp cho bạn.
            </p>
          </div>
          <LoginForm />
          <p className="text-sm leading-relaxed text-muted">
            Quên mật khẩu? Nhờ admin đặt lại trong trang Người dùng.
          </p>
        </div>
        <p className="text-[13px] text-muted">
          Copyright © 2023 MailPost. All rights reserved.
        </p>
      </main>
      <LoginIllustration />
    </div>
  );
}
