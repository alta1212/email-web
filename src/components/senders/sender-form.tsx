"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/fields";
import { SidePanel } from "@/components/ui/page";
import { useAction } from "@/components/ui/use-action";
import type { SenderRow } from "@/lib/types";
import { deleteSenderAction, saveSenderAction } from "@/server/actions/senders";

type SenderFormProps = { sender: SenderRow | null; onClose: () => void };

export function SenderForm({ sender, onClose }: SenderFormProps) {
  const [address, setAddress] = useState(sender?.address ?? "");
  const [name, setName] = useState(sender?.name ?? "");
  const { pending, error, run } = useAction();
  const title = sender ? "Sửa email gửi" : "Email gửi mới";

  function submit(event: FormEvent) {
    event.preventDefault();
    run(() => saveSenderAction(sender?.id ?? null, { address, name }), onClose);
  }

  return (
    <SidePanel label="Email gửi đi" title={title} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5.5">
        <Field label="Email" htmlFor="sender-address">
          <TextInput
            id="sender-address"
            type="email"
            autoComplete="off"
            required
            placeholder="hotro@tenmien.com"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </Field>
        <Field label="Tên hiển thị" htmlFor="sender-name">
          <TextInput
            id="sender-name"
            autoComplete="off"
            required
            maxLength={100}
            placeholder="ví dụ: Hỗ trợ khách hàng"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <span className="text-[13px] text-muted">
            Người nhận thấy tên này.
          </span>
        </Field>
        {sender && (
          <p className="text-sm leading-relaxed text-muted">
            {sender.userCount} user được cấp email này. Đổi hoặc xóa sẽ áp dụng
            cho họ ngay.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending} className="flex-[1_1_140px]">
            {pending ? "Đang lưu…" : sender ? "Lưu thay đổi" : "Thêm email"}
          </Button>
          {sender && (
            <Button
              variant="danger"
              disabled={pending}
              onClick={() => run(() => deleteSenderAction(sender.id), onClose)}
            >
              Xóa email
            </Button>
          )}
        </div>
      </form>
    </SidePanel>
  );
}
