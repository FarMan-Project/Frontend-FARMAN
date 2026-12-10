"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { shell } from "@/lib/i18n/messages/shell";

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  const { m } = useT(shell);
  return (
    <nav aria-label={m.breadcrumb} className="no-scrollbar overflow-x-auto">
      <ol className="flex items-center gap-1 whitespace-nowrap text-label-md text-on-surface-variant">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {it.href ? (
              <Link href={it.href} className="rounded px-1 py-0.5 hover:bg-surface-high hover:text-on-surface">
                {it.label}
              </Link>
            ) : (
              <span className="px-1 font-semibold text-on-surface">{it.label}</span>
            )}
            {i < items.length - 1 && <ChevronRight className="size-3.5" aria-hidden />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHeader({ title, description, actions, breadcrumb, eyebrow }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; breadcrumb?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-3">
      {breadcrumb}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow && <div className="mb-1">{eyebrow}</div>}
          <h1 className="font-serif text-headline-lg text-on-surface sm:text-display-lg">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-body-lg text-on-surface-variant">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}
