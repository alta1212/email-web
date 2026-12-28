import type { ReactNode } from "react";

/** Content column with an optional side panel that wraps below when narrow. */
export function PageLayout({
  children,
  panel,
}: {
  children: ReactNode;
  panel?: ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-wrap items-stretch">
      <div className="flex min-w-0 flex-[999_1_540px] flex-col gap-5 px-5 pt-6 pb-10 desk:px-7">
        {children}
      </div>
      {panel}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl leading-[1.3] font-bold tracking-[-0.02em]">
          {title}
        </h1>
        <p className="text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function SidePanel({
  label,
  title,
  onClose,
  children,
}: {
  label: string;
  title: string;
  onClose?: () => void;
  children: ReactNode;
}) {
  return (
    <aside
      aria-label={label}
      className="flex min-w-0 flex-[1_1_340px] flex-col gap-5.5 bg-panel p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 px-1 text-sm font-semibold text-brand"
          >
            Đóng
          </button>
        )}
      </div>
      {children}
    </aside>
  );
}

export function PageSkeleton() {
  return (
    <p role="status" className="p-7 text-sm text-muted">
      Đang tải…
    </p>
  );
}
