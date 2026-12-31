import type { ReactNode } from "react";
import { LoginIllustration } from "./login-illustration";
import { Logo } from "@/components/ui/logo";

/** The layout shared by the pages for people who are not signed in. */
export function AuthPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-wrap">
      <main className="flex min-w-0 flex-[1_1_380px] flex-col justify-between gap-12 px-8 py-10">
        <Logo size={28} />
        <div className="mx-auto flex w-full max-w-[380px] flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] leading-tight font-bold tracking-[-0.02em]">
              {title}
            </h1>
            <p className="text-[15px] leading-relaxed text-muted">
              {description}
            </p>
          </div>
          {children}
        </div>
        <p className="text-[13px] text-muted">
          Copyright © 2023 MailPost. All rights reserved.
        </p>
      </main>
      <LoginIllustration />
    </div>
  );
}
