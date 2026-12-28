"use client";

import { type ReactNode, useState } from "react";
import type { SenderOption } from "@/lib/types";

type Addresses = {
  senderId: string;
  to: string;
  cc: string;
  bcc: string;
  subject: string;
};

type AddressRowsProps = {
  form: Addresses;
  senders: SenderOption[];
  /** The address the original was sent to, when the user may not use it. */
  missingSender: string;
  onChange: (values: Partial<Addresses>) => void;
};

const inputClass =
  "min-h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted";

export function AddressRows({
  form,
  senders,
  missingSender,
  onChange,
}: AddressRowsProps) {
  const [shown, setShown] = useState({ cc: false, bcc: false });
  const copies = [
    { field: "cc", label: "Cc" },
    { field: "bcc", label: "Bcc" },
  ] as const;

  return (
    <div className="flex flex-none flex-col px-4">
      <Row label="Từ" htmlFor="mail-from">
        <select
          id="mail-from"
          value={form.senderId}
          onChange={(event) => onChange({ senderId: event.target.value })}
          className={inputClass}
        >
          {senders.map(({ id, address, name }) => (
            <option key={id} value={id}>
              {name} ({address})
            </option>
          ))}
        </select>
      </Row>
      {missingSender && (
        <p className="py-2 text-[13px] text-warning">
          Thư gốc gửi tới {missingSender}, nhưng bạn chưa được cấp địa chỉ này.
        </p>
      )}
      <Row label="Đến" htmlFor="mail-to">
        <input
          id="mail-to"
          type="email"
          multiple
          required
          autoComplete="off"
          title="Nhiều địa chỉ thì cách nhau bằng dấu phẩy"
          value={form.to}
          onChange={(event) => onChange({ to: event.target.value })}
          className={inputClass}
        />
        {copies.map(
          ({ field, label }) =>
            !shown[field] && (
              <button
                key={field}
                type="button"
                aria-label={`Thêm ${label}`}
                onClick={() => setShown({ ...shown, [field]: true })}
                className="min-h-9 px-1 text-sm text-muted hover:underline"
              >
                {label}
              </button>
            ),
        )}
      </Row>
      {copies.map(
        ({ field, label }) =>
          shown[field] && (
            <Row key={field} label={label} htmlFor={`mail-${field}`}>
              <input
                id={`mail-${field}`}
                type="email"
                multiple
                autoFocus
                autoComplete="off"
                value={form[field]}
                onChange={(event) => onChange({ [field]: event.target.value })}
                className={inputClass}
              />
            </Row>
          ),
      )}
      <div className="flex border-b border-line focus-within:border-brand">
        <input
          id="mail-subject"
          aria-label="Tiêu đề"
          placeholder="Tiêu đề"
          required
          maxLength={500}
          autoComplete="off"
          value={form.subject}
          onChange={(event) => onChange({ subject: event.target.value })}
          className={inputClass}
        />
      </div>
    </div>
  );
}

function Row({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 border-b border-line focus-within:border-brand">
      <label htmlFor={htmlFor} className="w-8 flex-none text-sm text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
