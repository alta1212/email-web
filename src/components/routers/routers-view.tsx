"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DomainFilter } from "@/components/ui/domain-filter";
import { TextInput } from "@/components/ui/fields";
import { PageHeader, PageLayout } from "@/components/ui/page";
import { useAction } from "@/components/ui/use-action";
import type { DestinationRow, DomainOption, RouterRow } from "@/lib/types";
import { setRouterEnabledAction } from "@/server/actions/routers";
import { DestinationList } from "./destination-list";
import { RouterForm } from "./router-form";
import { RouterTable } from "./router-table";

type RoutersViewProps = {
  routers: RouterRow[];
  destinations: DestinationRow[];
  domains: DomainOption[];
};

export function RoutersView({
  routers,
  destinations,
  domains,
}: RoutersViewProps) {
  const [query, setQuery] = useState("");
  const [domainId, setDomainId] = useState("");
  const [panel, setPanel] = useState<RouterRow | "new" | null>(null);
  const { pending, error, run } = useAction();

  const editing = panel === "new" ? null : panel;
  const needle = query.trim().toLowerCase();
  const shown = routers.filter(
    (router) =>
      (!domainId || router.domainId === domainId) &&
      [
        `${router.localPart}@${router.domainName}`,
        ...router.destinations.map(({ email }) => email),
      ].some((text) => text.includes(needle)),
  );

  return (
    <PageLayout
      panel={
        panel && (
          <RouterForm
            key={editing?.id ?? "new"}
            router={editing}
            defaultDomainId={domainId || (domains[0]?.id ?? "")}
            domains={domains}
            destinations={destinations}
            onClose={() => setPanel(null)}
          />
        )
      }
    >
      <PageHeader
        title="Email router"
        description="Mỗi router là một địa chỉ nhận thư và nơi thư sẽ được chuyển tới."
        action={
          <Button
            disabled={domains.length === 0}
            onClick={() => setPanel("new")}
          >
            Tạo router
          </Button>
        }
      />
      <div className="flex flex-wrap gap-2">
        <TextInput
          type="search"
          aria-label="Tìm router"
          placeholder="Tìm địa chỉ nhận hoặc địa chỉ đích"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="flex-[1_1_240px]"
        />
        <DomainFilter
          label="Lọc theo domain"
          domains={domains}
          value={domainId}
          onChange={setDomainId}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <RouterTable
        routers={shown}
        selectedId={editing?.id ?? null}
        pending={pending}
        onEdit={setPanel}
        onToggle={({ id, enabled }) =>
          run(() => setRouterEnabledAction(id, !enabled))
        }
      />
      {shown.length === 0 && (
        <p className="text-[15px]">
          {routers.length === 0
            ? "Chưa có router nào."
            : "Không có router nào khớp. Thử từ khóa khác hoặc chọn “Mọi domain”."}
        </p>
      )}
      <DestinationList
        destinations={destinations}
        connected={domains.some((domain) => domain.connected)}
      />
    </PageLayout>
  );
}
