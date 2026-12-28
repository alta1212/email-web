"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import {
  deleteResendKeyAction,
  saveResendKeyAction,
} from "@/server/actions/senders";

export function ResendKey({ last4 }: { last4: string | null }) {
  const [key, setKey] = useState("");
  const { pending, error, run } = useAction();

  function submit(event: FormEvent) {
    event.preventDefault();
    run(
      () => saveResendKeyAction(key),
      () => setKey(""),
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">Key Resend</h2>
      {last4 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-line-strong px-4.5 py-3">
          <span className="font-mono text-[13px] text-muted">
            ••••••••••••{last4}
          </span>
          <Button
            variant="danger"
            disabled={pending}
            onClick={() => run(deleteResendKeyAction)}
          >
            Gỡ key
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="flex max-w-[480px] flex-col gap-3">
          <Field label="API key" htmlFor="resend-key">
            <TextInput
              id="resend-key"
              type="password"
              autoComplete="off"
              required
              placeholder="re_…"
              value={key}
              onChange={(event) => setKey(event.target.value)}
            />
            <span className="text-[13px] leading-relaxed text-muted">
              Tạo ở resend.com/api-keys với quyền Full access. Key được mã hóa
              khi lưu và không hiện lại.
            </span>
          </Field>
          <Button type="submit" disabled={pending} className="self-start">
            {pending ? "Đang kiểm tra…" : "Lưu key"}
          </Button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
