"use client";

import {
  type ReactNode,
  type ToggleEvent,
  useId,
  useRef,
  useState,
} from "react";
import { ToolButton } from "./tool-button";

const GAP = 8;

type ToolMenuProps = {
  label: string;
  icon: string;
  pressed?: boolean;
  /** Width in pixels, needed to keep the menu on the screen. */
  width: number;
  children: (close: () => void) => ReactNode;
};

/** A button with a small panel above it, closed by Escape or a click away. */
export function ToolMenu({
  label,
  icon,
  pressed,
  width,
  children,
}: ToolMenuProps) {
  const id = useId();
  const button = useRef<HTMLSpanElement>(null);
  const [panel, setPanel] = useState<HTMLDivElement | null>(null);

  function place(event: ToggleEvent<HTMLDivElement>) {
    const anchor = button.current?.getBoundingClientRect();
    if (event.newState !== "open" || !anchor) return;
    const { style } = event.currentTarget;
    const furthest = document.documentElement.clientWidth - width - GAP;
    style.left = `${Math.max(GAP, Math.min(anchor.left, furthest))}px`;
    style.bottom = `${window.innerHeight - anchor.top + GAP}px`;
  }

  return (
    <>
      <span ref={button} className="flex-none">
        <ToolButton
          label={label}
          icon={icon}
          pressed={pressed}
          popoverTarget={id}
        />
      </span>
      <div
        ref={setPanel}
        id={id}
        popover="auto"
        role="group"
        aria-label={label}
        onBeforeToggle={place}
        style={{ width }}
        className="fixed inset-auto m-0 rounded-lg border border-line-strong bg-white p-2 text-ink shadow-xl"
      >
        {children(() => panel?.hidePopover())}
      </div>
    </>
  );
}
