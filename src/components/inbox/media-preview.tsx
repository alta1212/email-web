"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Media } from "@/lib/media";
import type { AttachmentInfo } from "@/lib/types";

type MediaPreviewProps = {
  file: AttachmentInfo;
  media: Media;
  onClose: () => void;
};

/** Loads the file as a blob, so the server never serves mailed files inline. */
function useObjectUrl(fileId: string, type: string) {
  const [url, setUrl] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl = "";

    async function load() {
      try {
        const response = await fetch(`/api/attachments/${fileId}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Status ${response.status}`);
        const data = await response.arrayBuffer();
        if (controller.signal.aborted) return;
        objectUrl = URL.createObjectURL(new Blob([data], { type }));
        setUrl(objectUrl);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }

    void load();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [fileId, type]);

  return { url, failed, markFailed: () => setFailed(true) };
}

// For browsers without `closedby`, which close on backdrop clicks natively.
function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
  const dialog = event.currentTarget;
  if ("closedBy" in HTMLDialogElement.prototype || event.target !== dialog) {
    return;
  }
  const { top, right, bottom, left } = dialog.getBoundingClientRect();
  const inside =
    event.clientX >= left &&
    event.clientX <= right &&
    event.clientY >= top &&
    event.clientY <= bottom;
  if (!inside) dialog.close();
}

export function MediaPreview({ file, media, onClose }: MediaPreviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { url, failed, markFailed } = useObjectUrl(file.id, media.type);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  const size = "max-h-[calc(100dvh-8rem)] max-w-full object-contain";

  return (
    <dialog
      ref={dialog}
      closedby="any"
      aria-label={`Xem trước ${file.filename}`}
      onClose={onClose}
      onClick={closeOnBackdrop}
      className="m-auto w-fit max-w-[calc(100vw-2rem)] min-w-[min(20rem,calc(100vw-2rem))] rounded-xl bg-white text-ink backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between gap-4 px-4 py-2">
        <span className="min-w-0 truncate text-sm font-semibold">
          {file.filename}
        </span>
        <Button variant="text" onClick={() => dialog.current?.close()}>
          Đóng
        </Button>
      </div>
      <div className="flex min-h-40 items-center justify-center bg-panel">
        {failed ? (
          <p role="alert" className="p-6 text-sm text-danger">
            Không xem được tệp này. Hãy tải về để mở.
          </p>
        ) : !url ? (
          <p role="status" className="p-6 text-sm text-muted">
            Đang tải…
          </p>
        ) : media.kind === "image" ? (
          // A blob URL cannot go through next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt={file.filename}
            onError={markFailed}
            className={size}
          />
        ) : (
          <video
            src={url}
            controls
            playsInline
            onError={markFailed}
            className={size}
          />
        )}
      </div>
    </dialog>
  );
}
