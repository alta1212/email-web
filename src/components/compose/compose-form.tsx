"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Select, TextArea, TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import type { ComposeDraft, SenderOption } from "@/lib/types";
import { sendEmailAction } from "@/server/actions/outbox";

type ComposeFormProps = { senders: SenderOption[]; draft: ComposeDraft | null };

const splitAddresses = (value: string) =>
  value
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);

export function ComposeForm({ senders, draft }: ComposeFormProps) {
  const router = useRouter();
  const matching = senders.find(({ address }) => address === draft?.from);
  const [form, setForm] = useState({
    senderId: (matching ?? senders[0])?.id ?? "",
    to: draft?.to ?? "",
    cc: "",
    subject: draft?.subject ?? "",
    text: draft?.text ?? "",
  });
  const { pending, error, run } = useAction();

  const patch = (values: Partial<typeof form>) =>
    setForm((previous) => ({ ...previous, ...values }));

  function submit(event: FormEvent) {
    event.preventDefault();
    run(
      () =>
        sendEmailAction({
          senderId: form.senderId,
          subject: form.subject,
          text: form.text,
          to: splitAddresses(form.to),
          cc: splitAddresses(form.cc),
          replyToId: draft?.replyToId ?? null,
        }),
      () => router.push("/sent"),
    );
  }

  return (
    <form onSubmit={submit} className="flex max-w-[760px] flex-col gap-4.5">
      <Field label="Gửi từ" htmlFor="mail-from">
        <Select
          id="mail-from"
          value={form.senderId}
          onChange={(event) => patch({ senderId: event.target.value })}
        >
          {senders.map(({ id, address, name }) => (
            <option key={id} value={id}>
              {name} ({address})
            </option>
          ))}
        </Select>
        {draft && !matching && (
          <span className="text-[13px] text-warning">
            Thư gốc gửi tới {draft.from}, nhưng bạn chưa được cấp địa chỉ này.
          </span>
        )}
      </Field>
      <Field label="Tới" htmlFor="mail-to">
        <TextInput
          id="mail-to"
          type="email"
          multiple
          required
          autoComplete="off"
          aria-describedby="mail-to-hint"
          value={form.to}
          onChange={(event) => patch({ to: event.target.value })}
        />
        <span id="mail-to-hint" className="text-[13px] text-muted">
          Nhiều địa chỉ thì cách nhau bằng dấu phẩy.
        </span>
      </Field>
      <Field label="Cc (không bắt buộc)" htmlFor="mail-cc">
        <TextInput
          id="mail-cc"
          type="email"
          multiple
          autoComplete="off"
          value={form.cc}
          onChange={(event) => patch({ cc: event.target.value })}
        />
      </Field>
      <Field label="Tiêu đề" htmlFor="mail-subject">
        <TextInput
          id="mail-subject"
          required
          maxLength={500}
          autoComplete="off"
          value={form.subject}
          onChange={(event) => patch({ subject: event.target.value })}
        />
      </Field>
      <Field label="Nội dung" htmlFor="mail-text">
        <TextArea
          id="mail-text"
          required
          maxLength={100_000}
          rows={14}
          value={form.text}
          onChange={(event) => patch({ text: event.target.value })}
        />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Đang gửi…" : "Gửi thư"}
      </Button>
    </form>
  );
}
