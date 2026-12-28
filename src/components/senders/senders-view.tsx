"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeader, PageLayout } from "@/components/ui/page";
import type { SenderOverview, SenderRow } from "@/lib/types";
import { ResendDomains } from "./resend-domains";
import { ResendKey } from "./resend-key";
import { SenderForm } from "./sender-form";

export function SendersView({ overview }: { overview: SenderOverview }) {
  const { keyLast4, error, domains, senders } = overview;
  const [panel, setPanel] = useState<SenderRow | "new" | null>(null);
  const editing = panel === "new" ? null : panel;

  return (
    <PageLayout
      panel={
        panel && (
          <SenderForm
            key={editing?.id ?? "new"}
            sender={editing}
            onClose={() => setPanel(null)}
          />
        )
      }
    >
      <PageHeader
        title="Email gửi đi"
        description="Chỉ gửi được từ email trong danh sách này. Cấp cho từng user ở trang Người dùng."
        action={
          <Button disabled={!keyLast4} onClick={() => setPanel("new")}>
            Thêm email
          </Button>
        }
      />
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {senders.length === 0 ? (
        <p className="text-[15px] leading-relaxed">
          {keyLast4
            ? "Chưa có email nào."
            : "Lưu key Resend trước, rồi thêm các email dùng để gửi."}
        </p>
      ) : (
        <ul className="flex flex-col border-t border-line-soft">
          {senders.map((sender) => (
            <li
              key={sender.id}
              className="flex min-h-15 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line-soft py-2 text-sm"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-semibold wrap-anywhere">
                  {sender.address}
                </span>
                <span className="text-muted wrap-anywhere">
                  {sender.name}, {sender.userCount} user được cấp
                </span>
              </span>
              <span className="flex items-center gap-3.5">
                {!error && (
                  <span
                    className={sender.ready ? "text-brand" : "text-warning"}
                  >
                    {sender.ready ? "Gửi được" : "Chưa gửi được"}
                  </span>
                )}
                <Button
                  variant="soft"
                  aria-label={`Sửa ${sender.address}`}
                  onClick={() => setPanel(sender)}
                >
                  Sửa
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {keyLast4 && !error && (
        <ResendDomains domains={domains} senders={senders} />
      )}
      <ResendKey last4={keyLast4} />
    </PageLayout>
  );
}
