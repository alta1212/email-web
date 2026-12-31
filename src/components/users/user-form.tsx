"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { DomainDot } from "@/components/ui/domain-dot";
import {
  Checkbox,
  Field,
  Fieldset,
  RadioOption,
  TextInput,
} from "@/components/ui/fields";
import { SidePanel } from "@/components/ui/page";
import { useAction } from "@/components/ui/use-action";
import type {
  DomainOption,
  SenderOption,
  UserInput,
  UserRow,
} from "@/lib/types";
import {
  createUserAction,
  deleteUserAction,
  resetPasswordAction,
  updateUserAction,
} from "@/server/actions/users";
import { GeneratedPassword } from "./generated-password";
import { InviteNotice } from "./invite-notice";

const ROLES = [
  { value: "USER", title: "User", note: "Đọc thư của domain được giao." },
  {
    value: "ADMIN",
    title: "Admin",
    note: "Mọi thư, router, domain và người dùng.",
  },
] as const;

type UserFormProps = {
  user: UserRow | null;
  isSelf: boolean;
  domains: DomainOption[];
  senders: SenderOption[];
  onClose: () => void;
};

function accessSummary(form: UserInput, domains: DomainOption[]) {
  if (form.role === "ADMIN") return "Thấy mọi thư và quản lý toàn bộ hệ thống.";
  const allowed = domains.filter(({ id }) => form.domainIds.includes(id));
  if (allowed.length === 0) {
    return "Chưa chọn domain nào, user này sẽ không thấy thư.";
  }
  const routers = allowed.reduce((sum, domain) => sum + domain.routerCount, 0);
  return `Thấy thư của ${allowed.length} domain, ${routers} router.`;
}

const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id];

export function UserForm({
  user,
  isSelf,
  domains,
  senders,
  onClose,
}: UserFormProps) {
  const [form, setForm] = useState<UserInput>({
    name: user?.name ?? "",
    email: user?.email ?? "",
    role: user?.role ?? "USER",
    domainIds: user?.domainIds ?? [],
    senderIds: user?.senderIds ?? [],
  });
  const [password, setPassword] = useState("");
  const [invite, setInvite] = useState<{ sent: boolean } | null>(null);
  const { pending, error, setError, run } = useAction();

  function patch(values: Partial<UserInput>) {
    setError("");
    setForm((previous) => ({ ...previous, ...values }));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (user) run(() => updateUserAction(user.id, form), onClose);
    else
      run(
        () => createUserAction(form),
        ({ sent }) => setInvite({ sent }),
      );
  }

  const title = user ? "Sửa user" : "User mới";
  if (password || invite) {
    return (
      <SidePanel label="Phân quyền user" title={title} onClose={onClose}>
        {invite ? (
          <InviteNotice email={form.email} sent={invite.sent} />
        ) : (
          <GeneratedPassword email={form.email} password={password} />
        )}
      </SidePanel>
    );
  }

  return (
    <SidePanel label="Phân quyền user" title={title} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5.5">
        <Field label="Tên" htmlFor="user-name">
          <TextInput
            id="user-name"
            autoComplete="off"
            required
            value={form.name}
            onChange={(event) => patch({ name: event.target.value })}
          />
        </Field>
        <Field label="Email đăng nhập" htmlFor="user-email">
          <TextInput
            id="user-email"
            type="email"
            autoComplete="off"
            required
            value={form.email}
            onChange={(event) => patch({ email: event.target.value })}
          />
        </Field>
        <Fieldset legend="Quyền">
          {ROLES.map(({ value, title: roleTitle, note }) => (
            <RadioOption
              key={value}
              name="user-role"
              title={roleTitle}
              note={note}
              checked={form.role === value}
              onChange={() => patch({ role: value })}
            />
          ))}
        </Fieldset>
        {form.role === "USER" && (
          <Fieldset legend="Domain được phép xem">
            {domains.map((domain) => (
              <label
                key={domain.id}
                className="flex min-h-11.5 items-center gap-3 border-b border-line text-sm"
              >
                <Checkbox
                  checked={form.domainIds.includes(domain.id)}
                  onChange={() =>
                    patch({ domainIds: toggle(form.domainIds, domain.id) })
                  }
                />
                <DomainDot color={domain.color} />
                <span className="flex-auto font-medium">{domain.name}</span>
                <span className="text-[13px] text-muted">
                  {domain.routerCount} router
                </span>
              </label>
            ))}
          </Fieldset>
        )}
        {form.role === "USER" && (
          <Fieldset legend="Email được phép gửi">
            {senders.length === 0 && (
              <p className="text-sm text-muted">
                Chưa có email nào. Thêm ở trang Email gửi đi.
              </p>
            )}
            {senders.map((sender) => (
              <label
                key={sender.id}
                className="flex min-h-11.5 items-center gap-3 border-b border-line text-sm"
              >
                <Checkbox
                  checked={form.senderIds.includes(sender.id)}
                  onChange={() =>
                    patch({ senderIds: toggle(form.senderIds, sender.id) })
                  }
                />
                <span className="font-medium wrap-anywhere">
                  {sender.address}
                </span>
              </label>
            ))}
          </Fieldset>
        )}
        <p role="status" className="text-sm leading-relaxed text-muted">
          {accessSummary(form, domains)}
        </p>
        {!user && (
          <p className="text-sm leading-relaxed text-muted">
            User sẽ nhận email có link để tự tạo mật khẩu.
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending} className="flex-[1_1_140px]">
            {user ? "Lưu thay đổi" : "Tạo và gửi email"}
          </Button>
          {user && !isSelf && (
            <Button
              variant="danger"
              disabled={pending}
              onClick={() => run(() => deleteUserAction(user.id), onClose)}
            >
              Xóa user
            </Button>
          )}
        </div>
        {user && !isSelf && (
          <Button
            variant="text"
            className="self-start"
            disabled={pending}
            onClick={() =>
              run(
                () => resetPasswordAction(user.id),
                (result) => setPassword(result.password),
              )
            }
          >
            Đặt lại mật khẩu
          </Button>
        )}
      </form>
    </SidePanel>
  );
}
