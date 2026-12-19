"use client";

// Plan de répartition d'une réception entre agences (D9, 4b.2), côté business owner.
import { useState } from "react";
import { Plus, Share2, X } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Drawer } from "@/components/ui/Overlay";
import { StatusPill } from "@/components/ui/StatusPill";
import { useT } from "@/lib/i18n/provider";
import { journey } from "@/lib/i18n/messages/journey";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/cn";

/** Parts d'une réception (planifiées ou installées), affichées sous la réception. */
export function ReceiptShares({ receiptId }: { receiptId: string }) {
  const { m, lang } = useT(journey);
  const data = useScopedData(
    (db) => {
      const agencies = Object.fromEntries(db.agencies.map((a) => [a.id, a.name]));
      return db.allocations
        .filter((a) => a.receiptId === receiptId && a.status !== "cancelled")
        .map((a) => ({ id: a.id, agency: agencies[a.agencyId] ?? "—", quantity: a.quantity, status: a.status, code: db.batches.find((b) => b.id === a.batchId)?.code }));
    },
    [receiptId],
  );
  if (!data || data.length === 0) return null;
  return (
    <ul className="mt-1.5 flex flex-wrap gap-1.5">
      {data.map((a) => (
        <li key={a.id}>
          <StatusPill tone={a.status === "installed" ? "success" : "warning"}>
            {a.agency} · {formatNumber(a.quantity, lang)} · {a.code ?? m.plan.status[a.status]}
          </StatusPill>
        </li>
      ))}
    </ul>
  );
}

export function PlanButton({ receiptId }: { receiptId: string }) {
  const { m, f, lang } = useT(journey);
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<{ agencyId: string; quantity: string }[]>([]);
  const data = useScopedData(
    (db, s) => {
      const r = db.chickReceipts.find((x) => x.id === receiptId && x.organizationId === s.organizationId);
      if (!r) return null;
      const all = db.allocations.filter((a) => a.receiptId === r.id && a.status !== "cancelled");
      const agencies = db.agencies.filter((a) => a.organizationId === s.organizationId && a.status === "active" && a.agencyType !== "depot").map((a) => ({ id: a.id, name: a.name }));
      const names = Object.fromEntries(db.agencies.map((a) => [a.id, a.name]));
      return {
        code: r.code,
        quantity: r.quantity,
        agencies,
        installed: all.filter((a) => a.status === "installed").map((a) => ({ id: a.id, agency: names[a.agencyId] ?? "—", quantity: a.quantity })),
        planned: all.filter((a) => a.status === "planned").map((a) => ({ agencyId: a.agencyId, quantity: a.quantity })),
      };
    },
    [receiptId],
  );
  if (!data) return null;
  const installed = data.installed.reduce((s, a) => s + a.quantity, 0);
  if (installed >= data.quantity) return null;
  const total = installed + rows.reduce((s, x) => s + (Number(x.quantity) || 0), 0);
  const start = () => {
    const first = data.agencies.find((a) => !data.installed.some((x) => x.agency === a.name)) ?? data.agencies[0];
    setRows(data.planned.length ? data.planned.map((p) => ({ agencyId: p.agencyId, quantity: String(p.quantity) })) : first ? [{ agencyId: first.id, quantity: String(data.quantity - installed) }] : []);
    setOpen(true);
  };
  const submit = async () => {
    const r = await run({ type: "receipt.plan", payload: { receiptId, parts: rows.map((x) => ({ agencyId: x.agencyId, quantity: Number(x.quantity) })) } }, { success: m.plan.done });
    if (r.ok) setOpen(false);
  };
  const used = new Set(rows.map((x) => x.agencyId));

  return (
    <>
      <Button size="sm" variant="secondary" icon={<Share2 className="size-4" />} onClick={start}>
        {m.plan.action}
      </Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title={data.code ? f(m.plan.title, { code: data.code }) : m.plan.titleNew}
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} disabled={rows.length === 0 || rows.some((x) => !(Number(x.quantity) > 0)) || total > data.quantity} onClick={submit}>
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-body-md text-on-surface-variant">{m.plan.lead}</p>
          {data.installed.length > 0 && (
            <ul className="space-y-1">
              {data.installed.map((a) => (
                <li key={a.id} className="flex items-center justify-between rounded bg-surface-low px-3 py-2 text-body-md">
                  <span>{a.agency}</span>
                  <span className="flex items-center gap-2 font-mono">
                    {formatNumber(a.quantity, lang)} <StatusPill tone="success">{m.plan.status.installed}</StatusPill>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {rows.map((row, i) => (
            <div key={i} className="flex items-end gap-2">
              <Field label={m.plan.agency} className="flex-1">
                <Select value={row.agencyId} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, agencyId: e.target.value } : x)))}>
                  {data.agencies
                    .filter((a) => a.id === row.agencyId || !used.has(a.id))
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                </Select>
              </Field>
              <Field label={m.plan.quantity} className="w-32">
                <Input inputMode="numeric" value={row.quantity} onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, quantity: e.target.value.replace(/\D/g, "") } : x)))} />
              </Field>
              <IconButton label={m.plan.remove} onClick={() => setRows(rows.filter((_, j) => j !== i))}>
                <X className="size-4" />
              </IconButton>
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-2">
            {data.agencies.some((a) => !used.has(a.id)) && (
              <Button variant="ghost" size="sm" icon={<Plus className="size-4" />} onClick={() => setRows([...rows, { agencyId: data.agencies.find((a) => !used.has(a.id))!.id, quantity: "" }])}>
                {m.plan.add}
              </Button>
            )}
            <span className={cn("ml-auto font-mono text-body-sm", total > data.quantity ? "text-error" : "text-on-surface-variant")}>{f(m.plan.total, { n: formatNumber(total, lang), total: formatNumber(data.quantity, lang) })}</span>
          </div>
          <p className="text-body-sm text-on-surface-variant">{m.plan.direct}</p>
        </div>
      </Drawer>
    </>
  );
}
