"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Fetches new mail while keeping the filters and the open mail. */
export function ReloadButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      aria-label={pending ? "Đang tải thư mới" : "Tải thư mới"}
      title="Tải thư mới"
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
      className="flex size-11 flex-none items-center justify-center rounded-lg text-brand hover:bg-mint-soft"
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={pending ? "motion-safe:animate-spin" : ""}
      >
        <path d="M20 11a8 8 0 1 0-2.3 6.7M20 5v6h-6" />
      </svg>
    </button>
  );
}
