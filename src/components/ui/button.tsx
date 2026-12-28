import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-brand font-semibold text-white",
  soft: "bg-mint font-semibold text-brand",
  neutral: "bg-mint-soft font-medium text-ink",
  neutralDanger: "bg-mint-soft font-medium text-danger",
  danger: "border border-danger-line bg-white font-medium text-danger",
  text: "bg-transparent !px-0 font-semibold text-brand",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof VARIANTS;
};

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-11 rounded-lg px-4 text-sm disabled:cursor-default disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
