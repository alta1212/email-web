"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Select, TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import type { DomainRow } from "@/lib/types";
import { addSubdomainAction } from "@/server/actions/domains";

export function SubdomainForm({ parents }: { parents: DomainRow[] }) {
  const [name, setName] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const { pending, error, run } = useAction();
  const parentId = selectedId || parents[0]?.id;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (parentId) run(() => addSubdomainAction(parentId, name), () => setName(""));
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">Thêm subdomain nhận mail</h2>
      {parents.length === 0 ? (
        <p className="text-sm text-muted">
          Cần ít nhất một domain đang bật Email Routing.
        </p>
      ) : (
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          <Field label="Tên subdomain" htmlFor="subdomain-name">
            <TextInput
              id="subdomain-name"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={253}
              placeholder="ví dụ: mail"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <Field label="Thuộc domain" htmlFor="subdomain-parent">
            <Select
              id="subdomain-parent"
              value={parentId}
              onChange={(event) => setSelectedId(event.target.value)}
            >
              {parents.map((domain) => (
                <option key={domain.id} value={domain.id}>
                  {domain.name}
                </option>
              ))}
            </Select>
          </Field>
          <Button type="submit" disabled={pending}>
            {pending ? "Đang thêm…" : "Thêm subdomain"}
          </Button>
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <p className="text-[13px] leading-relaxed text-muted">
        MailPost thêm bản ghi MX trên Cloudflare. Subdomain cần tạo router cho
        từng địa chỉ, vì Cloudflare không hỗ trợ nhận mọi địa chỉ (*).
      </p>
    </section>
  );
}
