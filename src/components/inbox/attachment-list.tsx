"use client";

import { useState } from "react";
import { fileSize } from "@/lib/format";
import { mediaOf } from "@/lib/media";
import type { AttachmentInfo } from "@/lib/types";
import { MediaPreview } from "./media-preview";

export function AttachmentList({ files }: { files: AttachmentInfo[] }) {
  const [previewId, setPreviewId] = useState<string | null>(null);
  const preview = files.find(({ id }) => id === previewId);
  const media = preview && mediaOf(preview.filename, preview.mimeType);

  return (
    <>
      <ul aria-label="Tệp đính kèm" className="flex flex-wrap gap-2">
        {files.map((file) => (
          <li
            key={file.id}
            className="flex min-h-12 flex-wrap items-center gap-x-4 rounded-lg border border-field px-4 text-sm"
          >
            <span className="font-semibold wrap-anywhere">{file.filename}</span>
            <span className="flex-none text-muted">{fileSize(file.size)}</span>
            {mediaOf(file.filename, file.mimeType) && (
              <button
                type="button"
                aria-label={`Xem ${file.filename}`}
                onClick={() => setPreviewId(file.id)}
                className="min-h-11 font-semibold text-brand"
              >
                Xem
              </button>
            )}
            <a
              href={`/api/attachments/${file.id}`}
              download
              aria-label={`Tải ${file.filename}`}
              className="flex min-h-11 items-center font-semibold text-brand"
            >
              Tải về
            </a>
          </li>
        ))}
      </ul>
      {preview && media && (
        <MediaPreview
          file={preview}
          media={media}
          onClose={() => setPreviewId(null)}
        />
      )}
    </>
  );
}
