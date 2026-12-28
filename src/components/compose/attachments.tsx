"use client";

import { type ChangeEvent, useRef } from "react";
import { MAX_FILES, MAX_TOTAL_BYTES } from "@/lib/attachment-limits";
import { fileSize } from "@/lib/format";
import { ToolButton } from "./tool-button";

export function filesProblem(files: File[]) {
  if (files.length > MAX_FILES) return `Chỉ đính kèm tối đa ${MAX_FILES} tệp.`;
  const total = files.reduce((sum, { size }) => sum + size, 0);
  return total > MAX_TOTAL_BYTES
    ? `Tổng dung lượng tệp là ${fileSize(total)}, tối đa ${fileSize(MAX_TOTAL_BYTES)}.`
    : null;
}

export function AttachButton({ onAdd }: { onAdd: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null);

  function add({ target }: ChangeEvent<HTMLInputElement>) {
    onAdd([...(target.files ?? [])]);
    // Lets the same file be picked again after it was removed.
    target.value = "";
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        aria-label="Chọn tệp đính kèm"
        onChange={add}
      />
      <ToolButton
        label="Đính kèm tệp"
        icon="M20 11l-8.5 8.5a5 5 0 01-7-7L13 4a3.5 3.5 0 015 5l-8.5 8.5a1.8 1.8 0 01-2.6-2.6L14.5 7.5"
        onClick={() => input.current?.click()}
      />
    </>
  );
}

type AttachmentListProps = {
  files: File[];
  onChange: (files: File[]) => void;
};

export function AttachmentList({ files, onChange }: AttachmentListProps) {
  const problem = filesProblem(files);
  if (files.length === 0) return null;
  return (
    <div className="flex flex-col gap-2 px-4 pb-3">
      <ul aria-label="Tệp đính kèm" className="flex flex-col gap-1">
        {files.map((file, index) => (
          <li
            key={`${index} ${file.name}`}
            className="flex min-h-9 items-center gap-2 rounded-md bg-panel pl-3 text-sm"
          >
            <span className="min-w-0 truncate font-semibold">{file.name}</span>
            <span className="flex-none text-muted">{fileSize(file.size)}</span>
            <ToolButton
              label={`Bỏ ${file.name}`}
              icon="M7 7l10 10M17 7L7 17"
              className="ml-auto"
              onClick={() => onChange(files.filter((_, i) => i !== index))}
            />
          </li>
        ))}
      </ul>
      {problem && (
        <p role="alert" className="text-sm text-danger">
          {problem}
        </p>
      )}
    </div>
  );
}
