import type { ComponentProps, ReactNode } from "react";

const CONTROL =
  "h-11 min-w-0 rounded-lg border border-field bg-white text-sm text-ink";

export function TextInput({ className = "", ...props }: ComponentProps<"input">) {
  return <input className={`${CONTROL} px-3.5 ${className}`} {...props} />;
}

export function TextArea({
  className = "",
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      className={`min-w-0 resize-y rounded-lg border border-field bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", ...props }: ComponentProps<"select">) {
  return <select className={`${CONTROL} px-2.5 ${className}`} {...props} />;
}

export function Checkbox({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      type="checkbox"
      className={`size-4.5 flex-none ${className}`}
      {...props}
    />
  );
}

export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Fieldset({
  legend,
  children,
}: {
  legend: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex min-w-0 flex-col">
      <legend className="mb-1.5 text-sm font-semibold">{legend}</legend>
      {children}
    </fieldset>
  );
}

export function RadioOption({
  title,
  note,
  ...props
}: ComponentProps<"input"> & { title: string; note: string }) {
  return (
    <label className="flex items-start gap-3 py-2.5 text-sm">
      <input type="radio" className="mt-0.5 size-4.5 flex-none" {...props} />
      <span className="flex flex-col">
        <span className="font-medium">{title}</span>
        <span className="text-[13px] text-muted">{note}</span>
      </span>
    </label>
  );
}
