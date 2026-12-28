"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/fields";
import { useAction } from "@/components/ui/use-action";
import type { ResendDomainRow, SenderRow } from "@/lib/types";
import {
  addResendDomainAction,
  verifyResendDomainAction,
} from "@/server/actions/senders";
import { DeleteDomainDialog } from "./delete-domain-dialog";
import { DnsRecords } from "./dns-records";

const POLL_MS = 5000;
const MAX_POLLS = 12;

type ResendDomainsProps = { domains: ResendDomainRow[]; senders: SenderRow[] };

export function ResendDomains({ domains, senders }: ResendDomainsProps) {
  const [deletingId, setDeletingId] = useState("");
  const deleting = domains.find(({ id }) => id === deletingId);
  const [name, setName] = useState("");
  const [polls, setPolls] = useState(0);
  const { pending, error, run } = useAction();
  const router = useRouter();
  const waiting = polls > 0 && domains.some(({ verified }) => !verified);

  // Resend checks DNS in the background, so ask for the result for a minute.
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      router.refresh();
      setPolls((left) => left - 1);
    }, POLL_MS);
    return () => clearTimeout(timer);
  }, [waiting, polls, router]);

  function submit(event: FormEvent) {
    event.preventDefault();
    run(
      () => addResendDomainAction(name),
      () => setName(""),
    );
  }

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-bold">Domain trên Resend</h2>
      <ul className="flex flex-col">
        {domains.map((domain) => (
          <li
            key={domain.id}
            className="flex flex-col gap-2 border-b border-line-soft py-2 text-sm"
          >
            <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span className="font-semibold wrap-anywhere">{domain.name}</span>
              <span className="flex items-center gap-3.5">
                <span
                  className={domain.verified ? "text-brand" : "text-warning"}
                >
                  {domain.verified ? "Đã xác minh" : "Chưa xác minh"}
                </span>
                {!domain.verified && (
                  <Button
                    variant="soft"
                    disabled={pending}
                    onClick={() =>
                      run(
                        () => verifyResendDomainAction(domain.id),
                        () => setPolls(MAX_POLLS),
                      )
                    }
                  >
                    Xác minh
                  </Button>
                )}
                <Button
                  variant="danger"
                  aria-label={`Xóa ${domain.name}`}
                  disabled={pending}
                  onClick={() => setDeletingId(domain.id)}
                >
                  Xóa
                </Button>
              </span>
            </div>
            {domain.records.length > 0 && <DnsRecords domain={domain} />}
          </li>
        ))}
      </ul>
      {deleting && (
        <DeleteDomainDialog
          domain={deleting}
          senderCount={
            senders.filter(({ address }) =>
              address.endsWith(`@${deleting.name}`),
            ).length
          }
          onClose={() => setDeletingId("")}
        />
      )}
      {waiting && (
        <p role="status" className="text-sm text-muted">
          Resend đang kiểm tra DNS, kết quả sẽ tự cập nhật ở đây.
        </p>
      )}
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <TextInput
          aria-label="Domain mới"
          name="resend-domain"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="tenmien.com"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="flex-[1_1_220px]"
        />
        <Button type="submit" variant="soft" disabled={pending}>
          Thêm domain vào Resend
        </Button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}
