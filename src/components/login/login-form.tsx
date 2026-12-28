"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, TextInput } from "@/components/ui/fields";
import { loginAction } from "@/server/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, {
    error: "",
    email: "",
  });
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="flex flex-col gap-4.5">
      <Field label="Email" htmlFor="email">
        <TextInput
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          spellCheck={false}
          enterKeyHint="next"
          required
          defaultValue={state.email}
          className="h-12! text-[15px]!"
        />
      </Field>
      <Field label="Mật khẩu" htmlFor="password">
        <div className="flex gap-2">
          <TextInput
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            enterKeyHint="done"
            required
            placeholder="Nhập mật khẩu"
            className="h-12! flex-1 text-[15px]!"
          />
          <Button
            variant="soft"
            aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            onClick={() => setVisible(!visible)}
            className="min-w-16"
          >
            {visible ? "Ẩn" : "Hiện"}
          </Button>
        </div>
      </Field>
      <label className="flex min-h-11 items-center gap-2.5 text-sm">
        <Checkbox name="remember" />
        Giữ đăng nhập trên máy này
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <Button type="submit" disabled={pending} className="h-12.5 text-base!">
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </Button>
    </form>
  );
}
