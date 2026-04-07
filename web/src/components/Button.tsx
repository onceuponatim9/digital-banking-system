import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost";
};

export default function Button({ variant = "primary", className = "", ...rest }: Props) {
  const base = "rounded-xl px-4 py-2 text-sm font-medium transition";
  const styles =
    variant === "primary"
      ? "bg-accent text-white hover:opacity-95 active:opacity-90"
      : "bg-transparent text-primary hover:bg-gray-100";

  return <button className={`${base} ${styles} ${className}`} {...rest} />;
}
