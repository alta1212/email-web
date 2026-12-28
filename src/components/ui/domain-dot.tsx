export function DomainDot({
  color,
  className = "",
}: {
  color: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`size-2.5 flex-none rounded-[3px] ${className}`}
      style={{ background: color }}
    />
  );
}
