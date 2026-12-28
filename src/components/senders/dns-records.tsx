"use client";

import { useState } from "react";
import { Button, buttonClass } from "@/components/ui/button";
import type { ResendDomainRow } from "@/lib/types";

const COPIED_MS = 1500;

export function DnsRecords({ domain }: { domain: ResendDomainRow }) {
  return (
    <details open className="pb-2">
      <summary className="min-h-8 cursor-pointer font-semibold text-brand">
        Bản ghi DNS cần thêm
      </summary>
      {domain.connect && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
          <a
            href={domain.connect.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${buttonClass()} inline-flex items-center`}
          >
            {domain.connect.provider === "cloudflare"
              ? "Thêm tự động vào Cloudflare"
              : "Thêm DNS tự động"}
          </a>
          <span className="text-[13px] leading-relaxed text-muted">
            Đăng nhập và duyệt ở tab mới, xong quay lại đây bấm Xác minh.
          </span>
        </div>
      )}
      <ul className="flex flex-col gap-3 py-2">
        {domain.records.map((record) => (
          <li
            key={`${record.type} ${record.name} ${record.value}`}
            className="flex flex-col gap-1 rounded-lg bg-panel p-3"
          >
            <span className="flex flex-wrap justify-between gap-x-4">
              <span className="font-semibold">
                {record.type}
                {record.priority !== undefined &&
                  `, độ ưu tiên ${record.priority}`}
              </span>
              <span className={record.verified ? "text-brand" : "text-warning"}>
                {record.verified ? "Đã nhận" : "Chưa thấy"}
              </span>
            </span>
            <CopyLine label="Tên" value={record.name} />
            <CopyLine label="Giá trị" value={record.value} />
          </li>
        ))}
      </ul>
      <p className="text-[13px] leading-relaxed text-muted">
        {domain.connect ? "Hoặc tự thêm" : "Thêm"} các bản ghi này ở nơi quản lý
        DNS của {domain.name}. Trên Cloudflare, để ở chế độ DNS only.
      </p>
    </details>
  );
}

function CopyLine({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_MS);
  }

  return (
    <div className="flex items-center gap-3">
      <span className="w-12 flex-none text-[13px] text-muted">{label}</span>
      <code className="min-w-0 flex-1 font-mono text-[13px] wrap-anywhere select-all">
        {value}
      </code>
      <Button
        variant="text"
        aria-label={`Copy ${label.toLowerCase()} ${value.slice(0, 40)}`}
        onClick={copy}
      >
        {copied ? "Đã copy" : "Copy"}
      </Button>
    </div>
  );
}
