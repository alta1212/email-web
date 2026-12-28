"use client";

import { useState } from "react";
import { HtmlFrame } from "@/components/inbox/html-frame";
import type { SentRow } from "@/lib/types";

export function SentItem({ email }: { email: SentRow }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer py-3 text-sm leading-relaxed">
        <span className="font-semibold wrap-anywhere">{email.subject}</span>
        <span className="block pl-4 wrap-anywhere text-muted">
          Tới {email.to}, {email.time}
          {email.attachments.length > 0 &&
            `, ${email.attachments.length} tệp đính kèm`}
        </span>
        {!email.confirmed && (
          <span className="block pl-4 text-warning">
            Chưa rõ đã gửi được hay chưa, hãy kiểm tra trên Resend.
          </span>
        )}
      </summary>
      {/* The frame measures its content, so it needs to be visible. */}
      {open && (
        <div className="flex flex-col gap-3 pb-5 pl-4 text-sm">
          <p className="wrap-anywhere text-muted">
            Từ {email.from}
            {email.cc && `, Cc ${email.cc}`}, người gửi: {email.sentBy}
          </p>
          {email.html ? (
            <HtmlFrame html={email.html} />
          ) : (
            <div className="text-[15px] leading-[1.7] wrap-anywhere whitespace-pre-wrap">
              {email.text}
            </div>
          )}
          {email.attachments.length > 0 && (
            <p className="wrap-anywhere">
              <span className="text-muted">Tệp đã gửi:</span>{" "}
              {email.attachments.join(", ")}
            </p>
          )}
        </div>
      )}
    </details>
  );
}
