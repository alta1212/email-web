import type { ReactNode } from "react";

export type Column = { label: string; width: string };

export const CELL =
  "border-b border-line-soft px-3.5 py-3 text-left text-sm font-normal";

export function Table({
  columns,
  children,
}: {
  columns: Column[];
  children: ReactNode;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[660px] border-separate border-spacing-0">
        <thead>
          <tr>
            {columns.map(({ label, width }) => (
              <th
                key={label}
                scope="col"
                style={{ width }}
                className="border-b border-line-strong px-3.5 py-3 text-left text-[13px] font-semibold text-muted"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
