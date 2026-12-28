type AddressTabsProps = {
  addresses: string[];
  color: string;
  selected: string | null;
  onSelect: (address: string | null) => void;
};

/** Narrows a single selected domain down to one receiving address. */
export function AddressTabs({
  addresses,
  color,
  selected,
  onSelect,
}: AddressTabsProps) {
  const tabs = [
    { value: null, label: "Mọi router" },
    ...addresses.map((address) => ({
      value: address,
      label: address.slice(0, address.lastIndexOf("@") + 1),
    })),
  ];
  return (
    <div
      role="group"
      aria-label="Lọc theo router"
      className="flex flex-wrap gap-x-3.5 gap-y-1"
    >
      {tabs.map(({ value, label }) => {
        const active = value === selected;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(value)}
            className={`min-h-9 border-b-2 text-[13px] ${active ? "font-semibold" : "text-muted"}`}
            style={{ borderColor: active ? color : "transparent" }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
