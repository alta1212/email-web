import Link from "next/link";
import type { ComponentProps } from "react";

export function AuthLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      className="flex min-h-11 items-center self-start text-sm font-semibold text-brand"
      {...props}
    />
  );
}
