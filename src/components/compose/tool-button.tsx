import type { ComponentProps } from "react";

type ToolButtonProps = Omit<ComponentProps<"button">, "type"> & {
  label: string;
  /** SVG path in a 24 by 24 box; children replace it. */
  icon?: string;
  pressed?: boolean;
};

export function ToolButton({
  label,
  icon,
  pressed,
  className = "",
  children,
  ...props
}: ToolButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      // Keeps the cursor in the text while formatting.
      onMouseDown={(event) => event.preventDefault()}
      className={`${className.includes("hidden") ? "" : "grid"} size-9 flex-none place-items-center rounded-md disabled:opacity-40 ${pressed ? "bg-mint text-brand" : "hover:bg-mint-soft"} ${className}`}
      {...props}
    >
      {children ?? <ToolIcon path={icon ?? ""} />}
    </button>
  );
}

export function ToolIcon({ path }: { path: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}
