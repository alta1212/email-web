"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAction } from "@/components/ui/use-action";
import type { DomainOption, EmailDetail, EmailListItem } from "@/lib/types";
import {
  markUnreadAction,
  openEmailAction,
  setEmailDeletedAction,
} from "@/server/actions/emails";
import { filterEmails, type InboxFilters, NO_FILTERS } from "./filters";
import { InboxToolbar } from "./inbox-toolbar";
import { MailList } from "./mail-list";
import { MailReader } from "./mail-reader";

type InboxViewProps = {
  emails: EmailListItem[];
  domains: DomainOption[];
  initialEmail: EmailDetail | null;
  isAdmin: boolean;
  canSend: boolean;
};

export function InboxView({
  emails,
  domains,
  initialEmail,
  isAdmin,
  canSend,
}: InboxViewProps) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [selectedId, setSelectedId] = useState(initialEmail?.id ?? null);
  const [email, setEmail] = useState(initialEmail);
  const [deletedId, setDeletedId] = useState<string | null>(null);
  // On narrow screens only one of the list and the reader is visible.
  const [readerOpen, setReaderOpen] = useState(false);
  const listScroll = useRef(0);
  const { pending, error, run } = useAction();

  // Narrow screens scroll the whole page, so each view needs its own position.
  useLayoutEffect(() => {
    window.scrollTo(0, readerOpen ? 0 : listScroll.current);
  }, [readerOpen]);

  const shown = filterEmails(emails, filters);
  const current = email && email.id === selectedId ? email : null;

  function open(id: string) {
    listScroll.current = window.scrollY;
    setSelectedId(id);
    setReaderOpen(true);
    run(
      () => openEmailAction(id),
      (result) => setEmail(result.email),
    );
  }

  function remove(id: string) {
    run(
      () => setEmailDeletedAction(id, true),
      () => {
        setDeletedId(id);
        setSelectedId(null);
        setReaderOpen(false);
      },
    );
  }

  function undoRemove(id: string) {
    run(
      () => setEmailDeletedAction(id, false),
      () => {
        setDeletedId(null);
        setSelectedId(id);
      },
    );
  }

  const patchFilters = (patch: Partial<InboxFilters>) =>
    setFilters((previous) => ({ ...previous, ...patch }));

  return (
    <div className="flex min-h-full items-stretch desk:h-full">
      <section
        aria-label="Danh sách thư"
        className={`min-w-0 flex-[1_1_430px] flex-col border-line desk:flex desk:min-h-0 desk:border-r ${readerOpen ? "hidden" : "flex"}`}
      >
        <InboxToolbar
          emails={emails}
          domains={domains}
          filters={filters}
          onChange={patchFilters}
        />
        {deletedId && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 bg-mint px-5 py-1 text-sm"
          >
            <span>Đã xóa 1 thư.</span>
            <Button
              variant="text"
              disabled={pending}
              onClick={() => undoRemove(deletedId)}
            >
              Hoàn tác
            </Button>
          </div>
        )}
        <div className="desk:min-h-0 desk:flex-1 desk:overflow-y-auto">
          <MailList
            emails={shown}
            selectedId={selectedId}
            onSelect={open}
            isFiltered={emails.length > 0}
            onClearFilters={() => setFilters(NO_FILTERS)}
          />
        </div>
      </section>
      <article
        // A new element per mail starts scrolled to the top.
        key={selectedId}
        aria-label="Nội dung thư"
        className={`min-w-0 flex-[1.55_1_480px] px-5 pt-5 pb-10 desk:block desk:overflow-y-auto desk:px-7 ${readerOpen ? "block" : "hidden"}`}
      >
        <Button
          variant="text"
          className="mb-2 desk:hidden"
          onClick={() => setReaderOpen(false)}
        >
          Về danh sách
        </Button>
        {error && (
          <p role="alert" className="mb-4 text-sm text-danger">
            {error}
          </p>
        )}
        {current ? (
          <MailReader
            key={current.id}
            email={current}
            isAdmin={isAdmin}
            canSend={canSend}
            pending={pending}
            onMarkUnread={() => run(() => markUnreadAction(current.id))}
            onDelete={() => remove(current.id)}
          />
        ) : (
          <p role="status" className="text-sm text-muted">
            {pending ? "Đang tải thư…" : "Chọn một thư để đọc."}
          </p>
        )}
      </article>
    </div>
  );
}
