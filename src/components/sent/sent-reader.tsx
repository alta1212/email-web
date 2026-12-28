import { HtmlFrame } from "@/components/inbox/html-frame";
import type { SentDetail } from "@/lib/types";

export function SentReader({ email }: { email: SentDetail }) {
  const details = [
    ["Người gửi", email.sentBy],
    ["Từ", email.from],
    ["Tới", email.to],
    ["Cc", email.cc],
    ["Bcc", email.bcc],
    ["Lúc", email.time],
    ["Tệp đã gửi", email.attachments.join(", ")],
  ].filter(([, value]) => value);

  return (
    <article className="flex max-w-[860px] flex-col gap-5">
      <h1 className="text-2xl leading-[1.35] font-bold tracking-[-0.015em] wrap-anywhere">
        {email.subject}
      </h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-sm leading-relaxed">
        {details.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
      {!email.confirmed && (
        <p className="text-sm text-warning">
          Chưa rõ thư đã gửi được hay chưa, hãy kiểm tra trên Resend.
        </p>
      )}
      <div className="border-t border-line pt-4">
        {email.html ? (
          <HtmlFrame html={email.html} />
        ) : (
          <div className="text-[15px] leading-[1.7] wrap-anywhere whitespace-pre-wrap">
            {email.text}
          </div>
        )}
      </div>
    </article>
  );
}
