"use client";

import { Button } from "@/components/ui/button";
import { PageHeader, PageLayout } from "@/components/ui/page";
import { useAction } from "@/components/ui/use-action";
import type { CloudflareKeyRow, DomainRow } from "@/lib/types";
import {
  deleteCloudflareKeyAction,
  enableDomainMxAction,
  setDomainManagedAction,
  syncCloudflareAction,
} from "@/server/actions/domains";
import { DomainTable } from "./domain-table";
import { KeyForm } from "./key-form";
import { KeyList } from "./key-list";
import { SubdomainForm } from "./subdomain-form";

type DomainsViewProps = {
  domains: DomainRow[];
  keys: CloudflareKeyRow[];
  syncedAt: string | null;
};

export function DomainsView({ domains, keys, syncedAt }: DomainsViewProps) {
  const { pending, error, run } = useAction();
  return (
    <PageLayout panel={<KeyForm />}>
      <PageHeader
        title="Domain"
        description="Danh sách lấy từ Cloudflare. Bật domain nào thì MailPost quản lý domain đó."
        action={
          <Button
            disabled={pending || keys.length === 0}
            onClick={() => run(syncCloudflareAction)}
          >
            {pending ? "Đang xử lý…" : "Đồng bộ từ Cloudflare"}
          </Button>
        }
      />
      <span className="text-[13px] text-muted">
        {syncedAt
          ? `Đồng bộ lần cuối lúc ${syncedAt}.`
          : "Chưa đồng bộ lần nào."}
      </span>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <DomainTable
        domains={domains}
        pending={pending}
        onToggle={({ id, isManaged }) =>
          run(() => setDomainManagedAction(id, !isManaged))
        }
        onEnableMx={({ id }) => run(() => enableDomainMxAction(id))}
      />
      {keys.length > 0 && (
        <SubdomainForm
          parents={domains.filter(
            ({ parentId, keyName, mxStatus }) =>
              !parentId && keyName && mxStatus === "ACTIVE",
          )}
        />
      )}
      <KeyList
        keys={keys}
        pending={pending}
        onDelete={(id) => run(() => deleteCloudflareKeyAction(id))}
      />
    </PageLayout>
  );
}
