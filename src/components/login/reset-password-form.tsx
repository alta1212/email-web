"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password-policy";
import { completeResetAction } from "@/server/actions/auth";
import { AuthLink } from "./auth-link";

export function ResetPasswordForm({
  token,
  email,
}: {
  token: string;
  email: string;
}) {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [done, setDone] = useState(false);
  const { pending, error, run } = useAction();

  function submit(event: FormEvent) {
    event.preventDefault();
    run(
      () => completeResetAction(token, password),
      () => setDone(true),
    );
  }

  if (done) {
    return (
      <>
        <p role="status" className="text-[15px] leading-relaxed">
          Đã lưu mật khẩu. Các phiên đăng nhập cũ đã bị đăng xuất.
        </p>
        <AuthLink href="/login">Đăng nhập</AuthLink>
      </>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4.5">
      {/* Tells password managers which account to update. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <Field label="Mật khẩu mới" htmlFor="new-password">
        <TextInput
          id="new-password"
          name="new-password"
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          aria-describedby="new-password-hint"
          enterKeyHint="done"
          required
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={MAX_PASSWORD_LENGTH}
          value={password}
          onChange={({ target }) => setPassword(target.value)}
          className="h-12! text-[15px]!"
        />
        <span id="new-password-hint" className="text-[13px] text-muted">
          Ít nhất {MIN_PASSWORD_LENGTH} ký tự.
        </span>
      </Field>
      <label className="flex min-h-11 items-center gap-2.5 text-sm">
        <Checkbox checked={visible} onChange={() => setVisible(!visible)} />
        Hiện mật khẩu
      </label>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-12.5 text-base!">
        {pending ? "Đang lưu…" : "Lưu mật khẩu"}
      </Button>
    </form>
  );
}
