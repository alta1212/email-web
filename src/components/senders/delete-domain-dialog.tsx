"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useAction } from "@/components/ui/use-action";
import type { ResendDomainRow } from "@/lib/types";
import { deleteResendDomainAction } from "@/server/actions/senders";

type DeleteDomainDialogProps = {
  domain: ResendDomainRow;
  senderCount: number;
  onClose: () => void;
};

export function DeleteDomainDialog({
  domain,
  senderCount,
  onClose,
}: DeleteDomainDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { pending, error, run } = useAction();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="delete-domain-title"
      aria-describedby="delete-domain-text"
      onClose={onClose}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl bg-white p-6 text-ink backdrop:bg-black/50"
    >
      <div className="flex flex-col gap-4">
        <h2
          id="delete-domain-title"
          className="text-lg font-bold wrap-anywhere"
        >
          Xóa {domain.name} khỏi Resend?
        </h2>
        <div
          id="delete-domain-text"
          className="flex flex-col gap-2 text-sm leading-relaxed"
        >
          <p>
            Mọi app dùng chung tài khoản Resend này sẽ không gửi được thư từ{" "}
            {domain.name} nữa. Muốn dùng lại thì phải thêm và xác minh từ đầu.
          </p>
          {senderCount > 0 && (
            <p>
              {senderCount} email gửi đi của MailPost thuộc domain này cũng
              ngừng gửi được.
            </p>
          )}
        </div>
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            autoFocus
            variant="neutral"
            onClick={() => dialog.current?.close()}
          >
            Hủy
          </Button>
          <Button
            variant="danger"
            disabled={pending}
            onClick={() =>
              run(() => deleteResendDomainAction(domain.id), onClose)
            }
          >
            {pending ? "Đang xóa…" : "Xóa domain"}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
