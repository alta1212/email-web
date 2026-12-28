"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Checkbox,
  Field,
  Fieldset,
  RadioOption,
  Select,
  TextInput,
} from "@/components/ui/fields";
import { SidePanel } from "@/components/ui/page";
import { useAction } from "@/components/ui/use-action";
import type {
  DestinationRow,
  DomainOption,
  RouterInput,
  RouterRow,
} from "@/lib/types";
import { deleteRouterAction, saveRouterAction } from "@/server/actions/routers";
import { ROUTER_ACTIONS } from "./router-actions";

type RouterFormProps = {
  router: RouterRow | null;
  defaultDomainId: string;
  domains: DomainOption[];
  destinations: DestinationRow[];
  onClose: () => void;
};

export function RouterForm({
  router,
  defaultDomainId,
  domains,
  destinations,
  onClose,
}: RouterFormProps) {
  const [form, setForm] = useState<RouterInput>({
    localPart: router?.localPart ?? "",
    domainId: router?.domainId ?? defaultDomainId,
    action: router?.action ?? "FORWARD",
    destinationIds: router?.destinations.map(({ id }) => id) ?? [],
  });
  const { pending, error, setError, run } = useAction();

  function patch(values: Partial<RouterInput>) {
    setError("");
    setForm((previous) => ({ ...previous, ...values }));
  }

  function toggleDestination(id: string) {
    const { destinationIds } = form;
    patch({
      destinationIds: destinationIds.includes(id)
        ? destinationIds.filter((other) => other !== id)
        : [...destinationIds, id],
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    run(() => saveRouterAction(router?.id ?? null, form), onClose);
  }

  return (
    <SidePanel
      label="Chi tiết router"
      title={router ? "Sửa router" : "Router mới"}
      onClose={onClose}
    >
      <form onSubmit={submit} className="flex flex-col gap-5.5">
        <Field label="Địa chỉ nhận" htmlFor="router-local">
          <TextInput
            id="router-local"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            placeholder="ví dụ: hotro"
            value={form.localPart}
            onChange={(event) => patch({ localPart: event.target.value })}
          />
          <Select
            aria-label="Domain của router"
            required
            value={form.domainId}
            onChange={(event) => patch({ domainId: event.target.value })}
          >
            {domains.map((domain) => (
              <option key={domain.id} value={domain.id}>
                @{domain.name}
              </option>
            ))}
          </Select>
          <span className="text-[13px] text-muted">
            Nhập dấu * để nhận mọi địa chỉ chưa có router.
          </span>
          {!domains.find(({ id }) => id === form.domainId)?.connected && (
            <span className="text-[13px] text-warning">
              Domain này chưa gắn key Cloudflare, nên router chỉ lưu trong MailPost.
            </span>
          )}
        </Field>
        <Fieldset legend="Khi có thư tới">
          {ROUTER_ACTIONS.map(({ value, title, note }) => (
            <RadioOption
              key={value}
              name="router-action"
              title={title}
              note={note}
              checked={form.action === value}
              onChange={() => patch({ action: value })}
            />
          ))}
        </Fieldset>
        {form.action === "FORWARD" && (
          <Fieldset legend="Chuyển tới">
            {destinations.length === 0 && (
              <p className="text-sm text-muted">Chưa có địa chỉ đích nào.</p>
            )}
            {destinations.map(({ id, email, verified }) => {
              const checked = form.destinationIds.includes(id);
              return (
                <label
                  key={id}
                  className={`flex min-h-11 items-center gap-3 text-sm ${verified ? "" : "text-muted"}`}
                >
                  <Checkbox
                    checked={checked}
                    // An unverified address can be removed but not added.
                    disabled={!verified && !checked}
                    onChange={() => toggleDestination(id)}
                  />
                  <span className="wrap-anywhere">
                    {email}
                    {!verified && " (chờ xác minh)"}
                  </span>
                </label>
              );
            })}
          </Fieldset>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending} className="flex-[1_1_140px]">
            {router ? "Lưu thay đổi" : "Tạo router"}
          </Button>
          {router && (
            <Button
              variant="danger"
              disabled={pending}
              onClick={() => run(() => deleteRouterAction(router.id), onClose)}
            >
              Xóa router
            </Button>
          )}
        </div>
      </form>
    </SidePanel>
  );
}
