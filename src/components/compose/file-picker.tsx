"use client";

import { type ChangeEvent, useRef } from "react";
import { Button } from "@/components/ui/button";
import { MAX_FILES, MAX_TOTAL_BYTES } from "@/lib/attachment-limits";
import { fileSize } from "@/lib/format";

type FilePickerProps = {
  files: File[];
  onChange: (files: File[]) => void;
};

export function filesProblem(files: File[]) {
  if (files.length > MAX_FILES) return `Chỉ đính kèm tối đa ${MAX_FILES} tệp.`;
  const total = files.reduce((sum, { size }) => sum + size, 0);
  return total > MAX_TOTAL_BYTES
    ? `Tổng dung lượng tệp là ${fileSize(total)}, tối đa ${fileSize(MAX_TOTAL_BYTES)}.`
    : null;
}

export function FilePicker({ files, onChange }: FilePickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const problem = filesProblem(files);

  function add({ target }: ChangeEvent<HTMLInputElement>) {
    onChange([...files, ...(target.files ?? [])]);
    // Lets the same file be picked again after it was removed.
    target.value = "";
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <input
        ref={input}
        type="file"
        multiple
        hidden
        aria-label="Chọn tệp đính kèm"
        onChange={add}
      />
      <Button variant="soft" onClick={() => input.current?.click()}>
        Đính kèm tệp
      </Button>
      {files.length > 0 && (
        <ul aria-label="Tệp đính kèm" className="flex flex-wrap gap-2">
          {files.map((file, index) => (
            <li
              key={`${index} ${file.name}`}
              className="flex min-h-11 items-center gap-3 rounded-lg border border-field px-4 text-sm"
            >
              <span className="font-semibold wrap-anywhere">{file.name}</span>
              <span className="flex-none text-muted">
                {fileSize(file.size)}
              </span>
              <button
                type="button"
                aria-label={`Bỏ ${file.name}`}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
                className="min-h-11 flex-none font-semibold text-danger"
              >
                Bỏ
              </button>
            </li>
          ))}
        </ul>
      )}
      {problem && (
        <p role="alert" className="text-sm text-danger">
          {problem}
        </p>
      )}
    </div>
  );
}
