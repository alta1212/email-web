"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DomainFilter } from "@/components/ui/domain-filter";
import { TextInput } from "@/components/ui/fields";
import { PageHeader, PageLayout } from "@/components/ui/page";
import type { DomainOption, SenderOption, UserRow } from "@/lib/types";
import { UserForm } from "./user-form";
import { UserTable } from "./user-table";

type UsersViewProps = {
  users: UserRow[];
  domains: DomainOption[];
  senders: SenderOption[];
  currentUserId: string;
};

export function UsersView({
  users,
  domains,
  senders,
  currentUserId,
}: UsersViewProps) {
  const [query, setQuery] = useState("");
  const [domainId, setDomainId] = useState("");
  const [panel, setPanel] = useState<UserRow | "new" | null>(null);

  const editing = panel === "new" ? null : panel;
  const needle = query.trim().toLowerCase();
  const shown = users.filter(
    (user) =>
      (!domainId ||
        user.role === "ADMIN" ||
        user.domainIds.includes(domainId)) &&
      `${user.name} ${user.email}`.toLowerCase().includes(needle),
  );

  return (
    <PageLayout
      panel={
        panel && (
          <UserForm
            key={editing?.id ?? "new"}
            user={editing}
            isSelf={editing?.id === currentUserId}
            domains={domains}
            senders={senders}
            onClose={() => setPanel(null)}
          />
        )
      }
    >
      <PageHeader
        title="Người dùng"
        description="User thường chỉ thấy thư của những domain được giao."
        action={<Button onClick={() => setPanel("new")}>Thêm user</Button>}
      />
      <div className="flex flex-wrap gap-2">
        <TextInput
          type="search"
          aria-label="Tìm người dùng"
          placeholder="Tìm tên hoặc email"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="flex-[1_1_240px]"
        />
        <DomainFilter
          label="Lọc theo domain được giao"
          domains={domains}
          value={domainId}
          onChange={setDomainId}
        />
      </div>
      <UserTable
        users={shown}
        domains={domains}
        selectedId={editing?.id ?? null}
        onEdit={setPanel}
      />
      {shown.length === 0 && (
        <p className="text-[15px]">Không có user nào khớp bộ lọc.</p>
      )}
    </PageLayout>
  );
}
