"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  align?: "left" | "right";
  /** Hidden from the mobile card body (e.g. shown as title). */
  mobileHidden?: boolean;
}

/** Table on desktop, cards on phone (Pages §4). */
export function ResponsiveTable<T>({
  rows,
  columns,
  rowKey,
  onRowClick,
  mobileTitle,
  caption,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (r: T) => string;
  onRowClick?: (r: T) => void;
  mobileTitle?: (r: T) => ReactNode;
  caption?: string;
}) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-md border border-outline-variant bg-surface-lowest md:block">
        <table className="w-full border-collapse text-left">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead className="bg-surface-low">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("whitespace-nowrap px-4 py-3 text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant", c.align === "right" && "text-right", c.className)}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={rowKey(r)}
                onClick={onRowClick ? () => onRowClick(r) : undefined}
                className={cn("border-t border-outline-variant transition-app", onRowClick && "cursor-pointer hover:bg-surface-low")}
              >
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-3 align-middle text-body-md", c.align === "right" && "text-right tabular", c.className)}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 md:hidden">
        {rows.map((r) => (
          <li key={rowKey(r)}>
            <div
              role={onRowClick ? "button" : undefined}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              onKeyDown={onRowClick ? (e) => e.key === "Enter" && onRowClick(r) : undefined}
              className="rounded-md border border-outline-variant bg-surface-lowest p-4"
            >
              {mobileTitle && <div className="mb-3 font-serif text-title-md">{mobileTitle(r)}</div>}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                {columns
                  .filter((c) => !c.mobileHidden)
                  .map((c) => (
                    <div key={c.key} className="min-w-0">
                      <dt className="text-label-sm text-on-surface-variant">{c.header}</dt>
                      <dd className="truncate text-body-md">{c.cell(r)}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
