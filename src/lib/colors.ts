const PALETTE = [
  "#2563C9",
  "#C45A00",
  "#8440C4",
  "#C02667",
  "#0E7C86",
  "#6B7A12",
];

/** Stable colour for a domain that has none yet. */
export function domainColor(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}
