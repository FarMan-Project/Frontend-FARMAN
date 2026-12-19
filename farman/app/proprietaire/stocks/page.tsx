"use client";

import { useState } from "react";
import { PackagePlus, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Field";
import { Drawer } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { Amount } from "@/components/data/Amount";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useOrganizationData } from "@/lib/services/scope";
import { addDays, formatDate, formatNumber, todayISO } from "@/lib/format";
import type { Item, ItemCategory, StockLot, StockMovement } from "@/lib/domain/types";

interface Row {
  item: Item;
  qty: number;
  cmp: number;
  lots: StockLot[];
  status: "ok" | "low" | "empty";
  lotWarn: "expired" | "soon" | null;
}

export default function StocksPage() {
  const { m, lang } = useT(owner);
  const s = m.stocks;
  const c = useT(common).m;
  const [cat, setCat] = useState<ItemCategory | "all">("all");
  const [open, setOpen] = useState<Row | null>(null);
  const data = useOrganizationData((db, sc) => {
    const today = todayISO();
    const rows: Row[] = db.items
      .filter((i) => i.organizationId === sc.organizationId && !i.archived)
      .map((item) => {
        const b = db.balances.find((x) => x.itemId === item.id);
        const qty = b?.quantity ?? 0;
        const lots = db.stockLots.filter((l) => l.itemId === item.id && l.remaining > 0);
        const lotWarn = lots.some((l) => l.expiry < today) ? "expired" : lots.some((l) => l.expiry <= addDays(today, 30)) ? "soon" : null;
        return { item, qty, cmp: b?.cmp ?? 0, lots, status: qty <= 0 ? "empty" : qty < item.alertThreshold ? "low" : "ok", lotWarn } as Row;
      });
    const movements = db.movements.filter((mv) => mv.organizationId === sc.organizationId);
    return { rows, movements };
  });
  if (!data) return <PageSkeleton />;
  const rows = data.rows.filter((r) => cat === "all" || r.item.category === cat);
  const total = data.rows.reduce((x, r) => x + Math.max(0, r.qty) * r.cmp, 0);
  const moves: StockMovement[] = open ? data.movements.filter((mv) => mv.itemId === open.item.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 40) : [];
  const statusPill = (r: Row) => (
    <div className="flex flex-wrap gap-1">
      {r.status === "ok" ? <StatusPill tone="success">{s.ok}</StatusPill> : r.status === "low" ? <StatusPill tone="warning">{s.low}</StatusPill> : <StatusPill tone="error">{s.empty}</StatusPill>}
      {r.lotWarn && <StatusPill tone={r.lotWarn === "expired" ? "error" : "warning"}>{r.lotWarn === "expired" ? s.expired : s.expiresSoon}</StatusPill>}
    </div>
  );
  return (
    <div>
      <PageHeader
        title={s.title}
        description={s.lead}
        actions={
          <>
            <Button href="/proprietaire/stocks/catalogue" variant="secondary" icon={<ListChecks className="size-4" />}>
              {m.catalogue.title}
            </Button>
            <Button href="/proprietaire/stocks/reception" icon={<PackagePlus className="size-4" />}>
              {m.receipt.title}
            </Button>
          </>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-label-md font-semibold text-on-surface-variant">{s.totalValue}</p>
          <Amount value={total} className="mt-2 block text-headline-lg" />
        </Card>
        <Card className="p-5">
          <p className="text-label-md font-semibold text-on-surface-variant">{s.belowThreshold}</p>
          <p className="mt-2 font-mono text-headline-lg">{data.rows.filter((r) => r.status !== "ok").length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-label-md font-semibold text-on-surface-variant">{s.expiring}</p>
          <p className="mt-2 font-mono text-headline-lg">{data.rows.filter((r) => r.lotWarn).length}</p>
        </Card>
      </div>
      <div className="mb-4 max-w-xs">
        <Select value={cat} onChange={(e) => setCat(e.target.value as ItemCategory | "all")} aria-label={m.catalogue.category}>
          <option value="all">{s.filterAll}</option>
          {(["feed", "veterinary", "litter", "other"] as ItemCategory[]).map((x) => (
            <option key={x} value={x}>
              {c.itemCategory[x]}
            </option>
          ))}
        </Select>
      </div>
      <ResponsiveTable<Row>
        rows={rows}
        rowKey={(r) => r.item.id}
        onRowClick={setOpen}
        mobileTitle={(r) => r.item.name}
        columns={[
          { key: "item", header: s.item, mobileHidden: true, cell: (r) => <span><span className="block font-semibold">{r.item.name}</span><span className="text-body-sm text-on-surface-variant">{c.itemCategory[r.item.category]}</span></span> },
          { key: "qty", header: s.quantity, align: "right", cell: (r) => <span className="font-mono font-semibold">{formatNumber(r.qty, lang)} {r.item.unit}</span> },
          { key: "cmp", header: s.cmp, align: "right", cell: (r) => <Amount value={r.cmp} /> },
          { key: "val", header: s.value, align: "right", cell: (r) => <Amount value={Math.max(0, r.qty) * r.cmp} /> },
          { key: "st", header: s.status, cell: statusPill },
        ]}
      />
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.item.name ?? ""}>
        {open && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md bg-surface-low p-3">
                <p className="text-label-sm text-on-surface-variant">{s.quantity}</p>
                <p className="font-mono text-headline-sm">
                  {formatNumber(open.qty, lang)} {open.item.unit}
                </p>
              </div>
              <div className="rounded-md bg-surface-low p-3">
                <p className="text-label-sm text-on-surface-variant">{s.cmp}</p>
                <Amount value={open.cmp} className="text-headline-sm" />
              </div>
            </div>
            {statusPill(open)}
            {open.lots.length > 0 && (
              <div>
                <p className="mb-2 font-serif text-title-md">{s.lots}</p>
                <ul className="divide-y divide-outline-variant rounded-md border border-outline-variant">
                  {open.lots.map((l) => (
                    <li key={l.id} className="flex items-center justify-between px-3 py-2.5 text-body-md">
                      <span className="font-mono">{l.manufacturerLot}</span>
                      <span className={l.expiry < todayISO() ? "font-semibold text-error" : ""}>
                        {s.expiry} {formatDate(l.expiry)}
                      </span>
                      <span className="font-mono">{formatNumber(l.remaining, lang)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <p className="mb-2 font-serif text-title-md">{s.movements}</p>
              {moves.length === 0 ? (
                <p className="text-body-md text-on-surface-variant">{s.noMovements}</p>
              ) : (
                <table className="w-full text-left text-body-sm">
                  <thead className="text-label-sm uppercase tracking-wider text-on-surface-variant">
                    <tr>
                      <th className="py-2">{s.date}</th>
                      <th className="py-2">{s.type}</th>
                      <th className="py-2 text-right">{s.quantity}</th>
                      <th className="py-2 text-right">{s.balance}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {moves.map((mv) => (
                      <tr key={mv.id} className="border-t border-outline-variant">
                        <td className="py-2 font-mono">{formatDate(mv.activityDate)}</td>
                        <td className="py-2">{s.types[mv.type]}</td>
                        <td className={`py-2 text-right font-mono ${mv.quantity < 0 ? "text-error" : "text-success"}`}>
                          {mv.quantity > 0 ? "+" : "−"}
                          {formatNumber(Math.abs(mv.quantity), lang)}
                        </td>
                        <td className="py-2 text-right font-mono">{formatNumber(mv.balanceAfter, lang)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
