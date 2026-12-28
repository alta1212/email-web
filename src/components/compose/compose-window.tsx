"use client";

import { EditorContent } from "@tiptap/react";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { useAction } from "@/components/ui/use-action";
import type {
  ActionResult,
  ComposeDraft,
  ComposeInput,
  SenderOption,
} from "@/lib/types";
import { AddressRows } from "./address-rows";
import { AttachButton, AttachmentList, filesProblem } from "./attachments";
import type { ComposeView } from "./compose-provider";
import { FormatBar } from "./format-bar";
import { EmojiMenu, LinkMenu } from "./insert-menus";
import { ToolButton } from "./tool-button";
import { useMailEditor } from "./use-mail-editor";

type ComposeWindowProps = {
  draft: ComposeDraft | null;
  senders: SenderOption[];
  view: ComposeView;
  onViewChange: (view: ComposeView) => void;
  onDirtyChange: (dirty: boolean) => void;
  onClose: () => void;
  onDiscard: () => void;
  onSent: () => void;
};

const EMPTY = "Hãy nhập nội dung thư.";

const splitAddresses = (value: string) =>
  value
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);

async function sendEmail(
  email: ComposeInput,
  files: File[],
): Promise<ActionResult> {
  const form = new FormData();
  form.set("email", JSON.stringify(email));
  for (const file of files) form.append("files", file);
  const response = await fetch("/api/outbox", { method: "POST", body: form });
  return response.json();
}

function windowSize(minimized: boolean, expanded: boolean) {
  if (minimized)
    return "top-auto right-0 bottom-0 left-auto h-auto w-72 desk:right-6";
  // Narrow screens have no room for a floating window.
  return expanded
    ? "inset-0 h-auto w-auto desk:inset-x-[8vw] desk:inset-y-[6vh]"
    : "inset-0 h-auto w-auto desk:top-auto desk:right-6 desk:bottom-0 desk:left-auto desk:h-[min(38rem,calc(100dvh-2rem))] desk:w-[37.5rem]";
}

export function ComposeWindow({
  draft,
  senders,
  view,
  onViewChange,
  onDirtyChange,
  onClose,
  onDiscard,
  onSent,
}: ComposeWindowProps) {
  const router = useRouter();
  const matching = senders.find(({ address }) => address === draft?.from);
  const [form, setForm] = useState({
    senderId: (matching ?? senders[0])?.id ?? "",
    to: draft?.to ?? "",
    cc: "",
    bcc: "",
    subject: draft?.subject ?? "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [formatting, setFormatting] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { pending, error, setError, run } = useAction();
  const { editor, content } = useMailEditor(draft?.html ?? "");

  const problem = error === EMPTY && content.text ? "" : error;
  const minimized = view === "minimized";
  const visible = view === "open" || minimized;
  const dirty =
    Boolean(content.text || form.cc || form.bcc || files.length) ||
    form.to !== (draft?.to ?? "") ||
    form.subject !== (draft?.subject ?? "");

  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  // A manual popover stays above the page without blocking it.
  useEffect(() => {
    const element = dialog.current;
    if (!visible || !element) return;
    element.showPopover();
    return () => element.hidePopover();
  }, [visible]);

  useEffect(() => {
    // Replies already have a recipient, so their editor takes the focus.
    if (!draft) dialog.current?.querySelector("input")?.focus();
  }, [draft]);

  const patch = (values: Partial<typeof form>) =>
    setForm((previous) => ({ ...previous, ...values }));

  function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    // An untouched reply has no text either: only a quote is not an answer.
    if (!content.text) {
      setError(EMPTY);
      editor?.commands.focus("start");
      return;
    }
    if (filesProblem(files)) return;
    const email = {
      ...form,
      ...content,
      to: splitAddresses(form.to),
      cc: splitAddresses(form.cc),
      bcc: splitAddresses(form.bcc),
      replyToId: draft?.replyToId ?? null,
    };
    run(
      () => sendEmail(email, files),
      () => {
        onSent();
        router.refresh();
      },
    );
  }

  function handleKey(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    // Escape first closes a menu that is open inside the window.
    if (dialog.current?.querySelector("[popover]:popover-open")) return;
    onClose();
  }

  return (
    <dialog
      ref={dialog}
      popover="manual"
      aria-labelledby={titleId}
      onKeyDown={handleKey}
      className={`fixed m-0 max-h-none max-w-none border border-line-strong bg-white text-ink shadow-2xl desk:rounded-t-xl ${windowSize(minimized, expanded)}`}
    >
      <form onSubmit={submit} className="flex h-full flex-col">
        <div className="flex items-center gap-1 bg-mint py-1 pr-2 pl-4 desk:rounded-t-xl">
          <h2 id={titleId} className="min-w-0 flex-1 text-sm font-semibold">
            <button
              type="button"
              aria-expanded={!minimized}
              onClick={() => onViewChange(minimized ? "open" : "minimized")}
              className="block min-h-9 w-full truncate text-left"
            >
              {form.subject || "Thư mới"}
            </button>
          </h2>
          <ToolButton
            label={minimized ? "Mở lại" : "Thu nhỏ"}
            icon={minimized ? "M6 15l6-6 6 6" : "M6 18h12"}
            onClick={() => onViewChange(minimized ? "open" : "minimized")}
          />
          {!minimized && (
            <ToolButton
              label={expanded ? "Thu về góc" : "Phóng to"}
              icon={
                expanded
                  ? "M20 4l-6 6M14 5v5h5M4 20l6-6M5 14h5v5"
                  : "M14 10l6-6M15 4h5v5M10 14l-6 6M4 15v5h5"
              }
              className="hidden desk:grid"
              onClick={() => setExpanded(!expanded)}
            />
          )}
          <ToolButton
            label="Đóng"
            icon="M6 6l12 12M18 6L6 18"
            onClick={onClose}
          />
        </div>
        <div className={minimized ? "hidden" : "flex min-h-0 flex-1 flex-col"}>
          <AddressRows
            form={form}
            senders={senders}
            missingSender={draft && !matching ? draft.from : ""}
            onChange={patch}
          />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <EditorContent
              editor={editor}
              className="flex flex-1 flex-col *:flex-1"
            />
            <AttachmentList files={files} onChange={setFiles} />
          </div>
          {problem && (
            <p role="alert" className="px-4 py-2 text-sm text-danger">
              {problem}
            </p>
          )}
          {editor && formatting && <FormatBar editor={editor} />}
          <div className="flex items-center gap-1 px-4 py-3">
            <Button
              type="submit"
              disabled={pending}
              className="mr-2 rounded-full! px-6!"
            >
              {pending ? "Đang gửi…" : "Gửi"}
            </Button>
            <ToolButton
              label="Định dạng"
              pressed={formatting}
              onClick={() => setFormatting(!formatting)}
            >
              <span className="text-base font-medium">Aa</span>
            </ToolButton>
            <AttachButton onAdd={(added) => setFiles([...files, ...added])} />
            {editor && <LinkMenu editor={editor} />}
            {editor && <EmojiMenu editor={editor} />}
            <ToolButton
              label="Bỏ thư"
              icon="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"
              className="ml-auto"
              disabled={pending}
              onClick={onDiscard}
            />
          </div>
        </div>
      </form>
    </dialog>
  );
}
