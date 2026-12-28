"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/fields";
import { SidePanel } from "@/components/ui/page";
import { useAction } from "@/components/ui/use-action";
import type { TokenPermissions } from "@/lib/types";
import {
  checkTokenAction,
  saveCloudflareKeyAction,
} from "@/server/actions/domains";
import { PermissionList } from "./permission-list";

type Check = { permissions: TokenPermissions; zoneCount: number };

export function KeyForm() {
  const [name, setName] = useState("");
  const [token, setToken] = useState("");
  const [check, setCheck] = useState<Check | null>(null);
  const { pending, error, setError, run } = useAction();

  const ready =
    check !== null && Object.values(check.permissions).every(Boolean);

  function reset() {
    setName("");
    setToken("");
    setCheck(null);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (ready) run(() => saveCloudflareKeyAction(name, token), reset);
    else run(() => checkTokenAction(token), setCheck);
  }

  const action = ready ? "Lưu key và đồng bộ" : "Kiểm tra token";

  return (
    <SidePanel label="Thêm key Cloudflare" title="Thêm key Cloudflare">
      <form onSubmit={submit} className="flex flex-col gap-5.5">
        <p className="-mt-3 text-sm leading-relaxed text-muted">
          Dùng API token giới hạn quyền, không dùng Global API Key.
        </p>
        <Field label="Tên gợi nhớ" htmlFor="key-name">
          <TextInput
            id="key-name"
            autoComplete="off"
            maxLength={100}
            placeholder="ví dụ: Tài khoản công ty"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="API token" htmlFor="key-token">
          <TextInput
            id="key-token"
            type="password"
            autoComplete="off"
            required
            placeholder="Dán token vào đây"
            value={token}
            onChange={(event) => {
              setToken(event.target.value);
              setCheck(null);
              setError("");
            }}
          />
          <span className="text-[13px] text-muted">
            Token được mã hóa khi lưu và không hiện lại.
          </span>
        </Field>
        <PermissionList permissions={check?.permissions ?? null} />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        {check && !error && (
          <p
            role="status"
            className={`text-sm ${ready ? "text-brand" : "text-danger"}`}
          >
            {ready
              ? `Token dùng được, thấy ${check.zoneCount} domain. Bấm lưu để dùng.`
              : "Token còn thiếu quyền. Thêm quyền trên Cloudflare rồi kiểm tra lại."}
          </p>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "Đang xử lý…" : action}
        </Button>
      </form>
    </SidePanel>
  );
}
