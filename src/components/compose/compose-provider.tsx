"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import type { ComposeDraft, SenderOption } from "@/lib/types";
import { getReplyDraftAction } from "@/server/actions/outbox";
import { ComposeWindow } from "./compose-window";

const TOAST_MS = 7000;

type Session = { key: number; draft: ComposeDraft | null };
export type ComposeView = "open" | "minimized" | "hidden" | "discarded";

type Compose = {
  /** False when the user has no address to send from. */
  canSend: boolean;
  /** Opens a new email, or the one still being written. */
  open: () => void;
  reply: (emailId: string) => void;
};

const ComposeContext = createContext<Compose>({
  canSend: false,
  open: () => {},
  reply: () => {},
});

export const useCompose = () => useContext(ComposeContext);

/** Lives in the layout, so an email being written survives page changes. */
export function ComposeProvider({
  senders,
  children,
}: {
  senders: SenderOption[];
  children: ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [view, setView] = useState<ComposeView>("hidden");
  const [toast, setToast] = useState("");
  const [, startTransition] = useTransition();
  const dirty = useRef(false);
  const lastKey = useRef(0);
  const discarded = view === "discarded";

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast("");
      if (discarded) setSession(null);
    }, TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast, discarded]);

  // The draft is only kept in this tab.
  useEffect(() => {
    if (!session || discarded) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [session, discarded]);

  function start(draft: ComposeDraft | null) {
    dirty.current = false;
    lastKey.current += 1;
    setToast("");
    setSession({ key: lastKey.current, draft });
    setView("open");
  }

  function end(message: string) {
    dirty.current = false;
    setSession(null);
    setView("hidden");
    setToast(message);
  }

  function open() {
    if (session && !discarded) setView("open");
    else start(null);
  }

  function reply(emailId: string) {
    if (session && !discarded) {
      if (session.draft?.replyToId === emailId) {
        setView("open");
        return;
      }
      if (dirty.current) {
        setView("open");
        setToast("Hãy gửi hoặc bỏ thư đang soạn trước khi trả lời thư khác.");
        return;
      }
    }
    startTransition(async () => {
      const draft = await getReplyDraftAction(emailId).catch(() => null);
      if (draft) start(draft);
      else setToast("Không mở được thư để trả lời, hãy tải lại trang.");
    });
  }

  function close() {
    if (!dirty.current) {
      end("");
      return;
    }
    setView("hidden");
    setToast("Đã giữ thư đang soạn. Bấm Soạn thư để viết tiếp.");
  }

  function discard() {
    if (!dirty.current) {
      end("");
      return;
    }
    setView("discarded");
    setToast("Đã bỏ thư.");
  }

  function undo() {
    setToast("");
    setView("open");
  }

  return (
    <ComposeContext value={{ canSend: senders.length > 0, open, reply }}>
      {children}
      {session && (
        <ComposeWindow
          key={session.key}
          draft={session.draft}
          senders={senders}
          view={view}
          onViewChange={setView}
          onDirtyChange={(value) => {
            dirty.current = value;
          }}
          onClose={close}
          onDiscard={discard}
          onSent={() => end("Đã gửi thư.")}
        />
      )}
      <div
        role="status"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50"
      >
        {toast && (
          <p className="pointer-events-auto flex w-fit max-w-md items-center gap-4 rounded-lg bg-ink px-4 py-3 text-sm text-white">
            {toast}
            {discarded && (
              <button
                type="button"
                onClick={undo}
                className="flex-none font-semibold text-mint underline"
              >
                Hoàn tác
              </button>
            )}
          </p>
        )}
      </div>
    </ComposeContext>
  );
}
