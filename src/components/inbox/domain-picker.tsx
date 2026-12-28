"use client";

import { useEffect, useRef, useState } from "react";
import { DomainDot } from "@/components/ui/domain-dot";
import { Checkbox } from "@/components/ui/fields";
import type { DomainOption } from "@/lib/types";

type DomainPickerProps = {
  domains: DomainOption[];
  selectedIds: string[];
  countOf: (domainId: string | null) => number;
  onChange: (ids: string[]) => void;
};

export function DomainPicker({
  domains,
  selectedIds,
  countOf,
  onChange,
}: DomainPickerProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const selected = domains.filter((d) => selectedIds.includes(d.id));
  const label = selected.length
    ? selected.map((d) => d.name).join(", ")
    : "Mọi domain";

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  const toggle = (id: string) =>
    onChange(
      selectedIds.includes(id)
        ? selectedIds.filter((other) => other !== id)
        : [...selectedIds, id],
    );

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        trigger.current?.focus();
      }}
    >
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="domain-options"
        aria-label={`Lọc theo domain: ${label}`}
        className={`flex h-11 w-full items-center gap-2.5 rounded-lg border bg-white px-3.5 text-left text-sm ${
          open || selected.length ? "border-brand" : "border-field"
        }`}
      >
        <span aria-hidden="true" className="flex flex-none gap-1">
          {(selected.length ? selected : domains).slice(0, 6).map((d) => (
            <DomainDot key={d.id} color={d.color} />
          ))}
        </span>
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="flex-none"
        >
          <path d="M5 9l7 7 7-7" />
        </svg>
      </button>
      {open && (
        <div
          id="domain-options"
          role="group"
          aria-label="Chọn domain"
          className="absolute inset-x-0 top-12.5 z-10 max-h-85 overflow-y-auto rounded-[10px] border border-field bg-white p-1.5 shadow-[0_10px_28px_rgba(23,33,28,0.16)]"
        >
          <Option
            label="Mọi domain"
            count={countOf(null)}
            checked={selected.length === 0}
            onChange={() => onChange([])}
          />
          {domains.map((domain) => (
            <Option
              key={domain.id}
              label={domain.name}
              color={domain.color}
              count={countOf(domain.id)}
              checked={selectedIds.includes(domain.id)}
              onChange={() => toggle(domain.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Option({
  label,
  color,
  count,
  checked,
  onChange,
}: {
  label: string;
  color?: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label
      className={`flex min-h-11 items-center gap-3 rounded-md px-2.5 text-sm ${checked ? "bg-mint-soft" : ""}`}
    >
      <Checkbox checked={checked} onChange={onChange} />
      {color && <DomainDot color={color} />}
      <span className="flex-auto font-medium">{label}</span>
      <span className="text-[13px] text-muted">{count} thư</span>
    </label>
  );
}
