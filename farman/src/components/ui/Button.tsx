"use client";

import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "tonal" | "ghost" | "danger" | "terracotta";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:brightness-110 active:brightness-95",
  secondary: "border border-outline bg-surface-lowest text-on-surface hover:bg-surface-low",
  tonal: "bg-secondary-container text-on-secondary-container hover:brightness-[0.97]",
  ghost: "text-on-surface hover:bg-surface-high",
  danger: "bg-error text-on-error hover:brightness-110",
  terracotta: "bg-terracotta text-white hover:brightness-110",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3 text-label-md gap-1.5",
  md: "h-11 px-4 text-label-lg gap-2",
  lg: "h-12 px-5 text-label-lg gap-2",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  href?: string;
  full?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading, icon, href, full, className, children, disabled, ...rest },
  ref,
) {
  const cls = cn(
    "inline-flex select-none items-center justify-center rounded font-sans font-semibold whitespace-nowrap transition-app disabled:cursor-not-allowed disabled:opacity-50",
    variants[variant],
    sizes[size],
    full && "w-full",
    className,
  );
  const content = (
    <>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </>
  );
  if (href && !disabled) {
    return (
      <Link href={href} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button ref={ref} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
});

export function IconButton({ label, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn("inline-flex size-11 items-center justify-center rounded text-on-surface-variant transition-app hover:bg-surface-high hover:text-on-surface", className)}
      {...rest}
    >
      {children}
    </button>
  );
}
