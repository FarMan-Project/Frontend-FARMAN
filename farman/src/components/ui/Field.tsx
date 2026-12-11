"use client";

import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, cloneElement, isValidElement } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";

export function Field({ label, hint, error, children, required, className, id: idProp }: { label: ReactNode; hint?: ReactNode; error?: ReactNode; children: ReactNode; required?: boolean; className?: string; id?: string }) {
  const auto = useId();
  const id = idProp ?? auto;
  const child = isValidElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>(children)
    ? cloneElement(children, { id, "aria-invalid": !!error || undefined, "aria-describedby": error || hint ? `${id}-d` : undefined })
    : children;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-label-md font-semibold text-on-surface">
        {label}
        {required && <span className="ml-0.5 text-error" aria-hidden>*</span>}
      </label>
      {child}
      {(error || hint) && (
        <p id={`${id}-d`} className={cn("text-body-sm", error ? "font-semibold text-error" : "text-on-surface-variant")} role={error ? "alert" : undefined}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

const base =
  "w-full rounded border border-outline bg-surface-lowest px-3 text-body-lg text-on-surface placeholder:text-on-surface-variant/70 transition-app focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25 aria-[invalid=true]:border-error disabled:opacity-60";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} className={cn(base, "h-12", className)} {...rest} />;
});

/** Champ mot de passe avec bouton œil pour afficher ou masquer la saisie. Reçoit id et aria-* de Field comme Input. */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(function PasswordInput({ className, ...rest }, ref) {
  const [show, setShow] = useState(false);
  const { m } = useT(auth);
  return (
    <div className="relative">
      <input ref={ref} type={show ? "text" : "password"} className={cn(base, "h-12 pr-12", className)} {...rest} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? m.login.hide : m.login.show}
        aria-pressed={show}
        className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded text-on-surface-variant transition-app hover:text-primary"
      >
        {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
      </button>
    </div>
  );
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...rest }, ref) {
  return (
    <select ref={ref} className={cn(base, "h-12 appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-10", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2374777E' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }} {...rest}>
      {children}
    </select>
  );
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...rest }, ref) {
  return <textarea ref={ref} className={cn(base, "min-h-24 py-3", className)} {...rest} />;
});

export function Checkbox({ label, checked, onChange, description }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; description?: ReactNode }) {
  const id = useId();
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-3 rounded py-1">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[var(--c-primary)]" />
      <span>
        <span className="block text-body-lg text-on-surface">{label}</span>
        {description && <span className="block text-body-sm text-on-surface-variant">{description}</span>}
      </span>
    </label>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-app", checked ? "bg-primary" : "bg-outline")}
    >
      <span className={cn("inline-block size-5 rounded-full bg-surface-lowest shadow transition-app", checked ? "translate-x-6" : "translate-x-1")} />
    </button>
  );
}

/** Segmented choice with large targets (field-friendly). */
export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode; icon?: ReactNode }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex min-h-12 items-center gap-2 rounded border px-4 text-label-lg font-semibold transition-app",
            value === o.value ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-lowest text-on-surface hover:border-outline",
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}
