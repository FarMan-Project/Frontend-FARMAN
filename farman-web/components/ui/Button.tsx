import Link from "next/link"
import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/cn"
import { Icon } from "./Icon"

/**
 * Boutons FarMan (component `button-primary` de Stitch).
 * Règle R7 : un seul bouton `primary` par écran, avec un verbe de résultat.
 * Cibles tactiles ≥ 44 px ; 48 px pour les actions principales terrain.
 */
type Variant = "primary" | "secondary" | "ghost" | "danger"
type Size = "md" | "lg"

const base =
  "inline-flex items-center justify-center gap-2 rounded-btn font-label whitespace-nowrap transition-colors duration-100 ease-out disabled:opacity-50 disabled:pointer-events-none"

const variants: Record<Variant, string> = {
  primary: "bg-primary text-on-primary hover:bg-on-primary-container dark:hover:bg-primary-container dark:hover:text-on-primary-container",
  secondary: "border border-outline bg-surface-container-lowest text-primary hover:bg-surface-container",
  ghost: "text-on-surface-variant hover:bg-surface-container hover:text-primary",
  danger: "bg-error text-on-error hover:opacity-90",
}

const sizes: Record<Size, string> = {
  md: "min-h-11 px-4 py-2 text-label-md",
  lg: "min-h-12 px-6 py-3 text-label-lg",
}

interface Common {
  variant?: Variant
  size?: Size
  icon?: string
  iconRight?: string
  children?: ReactNode
  className?: string
}

export function buttonClass({ variant = "secondary", size = "md", className }: Pick<Common, "variant" | "size" | "className">) {
  return cn(base, variants[variant], sizes[size], className)
}

function Content({ icon, iconRight, children, size }: Pick<Common, "icon" | "iconRight" | "children" | "size">) {
  const s = size === "lg" ? 20 : 18
  return (
    <>
      {icon && <Icon name={icon} size={s} />}
      {children && <span>{children}</span>}
      {iconRight && <Icon name={iconRight} size={s} />}
    </>
  )
}

export function Button({
  variant,
  size,
  icon,
  iconRight,
  children,
  className,
  type = "button",
  ...rest
}: Common & Omit<ComponentProps<"button">, "children">) {
  return (
    <button type={type} className={buttonClass({ variant, size, className })} {...rest}>
      <Content icon={icon} iconRight={iconRight} size={size}>
        {children}
      </Content>
    </button>
  )
}

export function ButtonLink({
  variant,
  size,
  icon,
  iconRight,
  children,
  className,
  ...rest
}: Common & Omit<ComponentProps<typeof Link>, "children">) {
  return (
    <Link className={buttonClass({ variant, size, className })} {...rest}>
      <Content icon={icon} iconRight={iconRight} size={size}>
        {children}
      </Content>
    </Link>
  )
}

/** Bouton carré à icône seule, libellé accessible obligatoire. */
export function IconButton({
  icon,
  label,
  className,
  type = "button",
  ...rest
}: { icon: string; label: string } & Omit<ComponentProps<"button">, "children">) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center rounded-btn border border-outline-variant text-on-surface transition-colors duration-100 hover:bg-surface-container",
        className,
      )}
      {...rest}
    >
      <Icon name={icon} size={20} />
    </button>
  )
}
