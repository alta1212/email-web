type SwitchProps = {
  checked: boolean;
  label: string;
  text: string;
  disabled?: boolean;
  onToggle: () => void;
};

export function Switch({
  checked,
  label,
  text,
  disabled,
  onToggle,
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onToggle}
      className="flex min-h-10 items-center gap-2.5 text-sm disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className={`flex h-5.5 w-9.5 rounded-full p-[3px] ${
          checked ? "justify-end bg-brand" : "justify-start bg-[#7F8C86]"
        }`}
      >
        <span className="size-4 rounded-full bg-white" />
      </span>
      {text}
    </button>
  );
}
