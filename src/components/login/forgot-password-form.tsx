"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import { requestResetAction } from "@/server/actions/auth";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { pending, error, run } = useAction();

  function submit(event: FormEvent) {
    event.preventDefault();
    run(
      () => requestResetAction(email),
      () => setSent(true),
    );
  }

  if (sent) {
    return (
      <p role="status" className="text-[15px] leading-relaxed wrap-anywhere">
        Nếu <span className="font-semibold">{email}</span> có tài khoản, link
        đổi mật khẩu sẽ đến trong vài phút. Nhớ xem cả mục thư rác.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4.5">
      <Field label="Email" htmlFor="email">
        <TextInput
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          spellCheck={false}
          enterKeyHint="send"
          required
          value={email}
          onChange={({ target }) => setEmail(target.value)}
          className="h-12! text-[15px]!"
        />
      </Field>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-12.5 text-base!">
        {pending ? "Đang gửi…" : "Gửi link đổi mật khẩu"}
      </Button>
    </form>
  );
}
