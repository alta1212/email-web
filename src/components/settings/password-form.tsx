"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "@/lib/password-policy";
import { changePasswordAction } from "@/server/actions/auth";

export function PasswordForm({ email }: { email: string }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [visible, setVisible] = useState(false);
  const [saved, setSaved] = useState(false);
  const { pending, error, setError, run } = useAction();
  const type = visible ? "text" : "password";

  function edit(update: () => void) {
    update();
    setSaved(false);
    setError("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    run(
      () => changePasswordAction(current, next),
      () => {
        setCurrent("");
        setNext("");
        setVisible(false);
        setSaved(true);
      },
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4.5">
      <h2 className="text-lg font-bold">Đổi mật khẩu</h2>
      {/* Tells password managers which account to update. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <Field label="Mật khẩu hiện tại" htmlFor="current-password">
        <TextInput
          id="current-password"
          name="current-password"
          type={type}
          autoComplete="current-password"
          required
          maxLength={MAX_PASSWORD_LENGTH}
          value={current}
          onChange={({ target }) => edit(() => setCurrent(target.value))}
        />
      </Field>
      <Field label="Mật khẩu mới" htmlFor="new-password">
        <TextInput
          id="new-password"
          name="new-password"
          type={type}
          autoComplete="new-password"
          aria-describedby="new-password-hint"
          required
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={MAX_PASSWORD_LENGTH}
          value={next}
          onChange={({ target }) => edit(() => setNext(target.value))}
        />
        <span id="new-password-hint" className="text-[13px] text-muted">
          Ít nhất {MIN_PASSWORD_LENGTH} ký tự.
        </span>
      </Field>
      <label className="flex min-h-11 items-center gap-2.5 text-sm">
        <Checkbox
          checked={visible}
          onChange={() => setVisible(!visible)}
        />
        Hiện mật khẩu
      </label>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm text-brand">
          Đã đổi mật khẩu. Các thiết bị khác đã bị đăng xuất.
        </p>
      )}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Đang lưu…" : "Đổi mật khẩu"}
      </Button>
    </form>
  );
}
