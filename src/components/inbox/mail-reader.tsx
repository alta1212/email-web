"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import type { EmailDetail } from "@/lib/types";
import { EmailBody } from "./email-body";

type MailReaderProps = {
  email: EmailDetail;
  isAdmin: boolean;
  canSend: boolean;
  pending: boolean;
  onMarkUnread: () => void;
  onDelete: () => void;
};

type Tab = "body" | "text" | "headers";

const TABS: { id: Tab; label: string }[] = [
  { id: "body", label: "Nội dung" },
  { id: "text", label: "Văn bản" },
  { id: "headers", label: "Header gốc" },
];

export function MailReader({
  email,
  isAdmin,
  canSend,
  pending,
  onMarkUnread,
  onDelete,
}: MailReaderProps) {
  const [tab, setTab] = useState<Tab>("body");
  // The plain text version only matters next to an HTML one.
  const hasBoth = Boolean(email.htmlBody && email.textBody);
  const tabs = TABS.filter(({ id }) => id !== "text" || hasBoth);

  return (
    <div className="flex max-w-[760px] flex-col gap-5.5">
      <div className="flex flex-wrap gap-2">
        {canSend && (
          <Link
            href={`/compose?reply=${email.id}`}
            className={`flex items-center ${buttonClass()}`}
          >
            Trả lời
          </Link>
        )}
        {isAdmin && (
          <Button disabled title="Email Worker hiện chưa hỗ trợ chuyển tiếp">
            Chuyển tiếp lại
          </Button>
        )}
        <Button variant="neutral" disabled={pending} onClick={onMarkUnread}>
          Đánh dấu chưa đọc
        </Button>
        {isAdmin && (
          <Button
            variant="neutralDanger"
            disabled={pending}
            onClick={onDelete}
          >
            Xóa
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl leading-[1.35] font-bold tracking-[-0.015em] text-pretty wrap-anywhere">
          {email.subject || "(Không có tiêu đề)"}
        </h2>
        <p className="text-sm leading-relaxed wrap-anywhere text-muted">
          <span className="font-semibold text-ink">{email.fromName}</span>{" "}
          {email.fromAddress}, {email.receivedAt}
        </p>
        <p className="text-sm leading-relaxed wrap-anywhere text-muted">
          Tới <span className="font-semibold text-ink">{email.recipient}</span>
        </p>
      </div>
      <div className="flex gap-5 border-b border-line">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-11 border-b-3 text-sm font-semibold ${
              tab === id ? "border-brand" : "border-transparent"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab !== "headers" ? (
        <EmailBody email={email} asText={tab === "text"} />
      ) : (
        <pre className="rounded-lg bg-panel p-4 font-mono text-[13px] leading-[1.7] wrap-anywhere whitespace-pre-wrap">
          {email.rawHeaders}
        </pre>
      )}
    </div>
  );
}
