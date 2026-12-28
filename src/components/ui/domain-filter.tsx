import type { DomainOption } from "@/lib/types";
import { Select } from "./fields";

type DomainFilterProps = {
  label: string;
  domains: DomainOption[];
  value: string;
  onChange: (domainId: string) => void;
};

export function DomainFilter({
  label,
  domains,
  value,
  onChange,
}: DomainFilterProps) {
  return (
    <Select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="flex-[0_1_180px]"
    >
      <option value="">Mọi domain</option>
      {domains.map((domain) => (
        <option key={domain.id} value={domain.id}>
          {domain.name}
        </option>
      ))}
    </Select>
  );
}
