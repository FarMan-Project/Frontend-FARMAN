"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Egg, Package, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { Amount } from "@/components/data/Amount";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common, errorText } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { useOnline } from "@/lib/sync/network";
import { nextCmp, validateReceiptCost } from "@/lib/domain/rules";
import { formatDate, formatNumber, todayISO } from "@/lib/format";
import { textIn } from "@/lib/domain/profiles";
import { PlanButton, ReceiptShares } from "@/components/lots/ReceiptPlan";

export default function ReceiptPage() {
  const { m, lang } = useT(owner);
  const r = m.receipt;
  const c = useT(common).m;
  const online = useOnline();
  const { run, busy } = useCommand();
  const [tab, setTab] = useState<"inputs" | "chicks">("inputs");
  const [err, setErr] = useState<string | null>(null);
  const [v, setV] = useState({ itemId: "", quantity: "", unitCost: "", supplierId: "", activityDate: todayISO(), lot: "", expiry: "", donation: false, reason: "" });
  const [ck, setCk] = useState({ supplierId: "", profileId: "", breedId: "", quantity: "", unitCost: "", activityDate: todayISO() });
  const data = useScopedData((db, s) => ({
    items: db.items.filter((i) => i.organizationId === s.organizationId && !i.archived && i.category !== "chicks"),
    suppliers: db.suppliers.filter((x) => x.organizationId === s.organizationId && !x.archived),
    balances: db.balances,
    breeds: db.breeds.filter((b) => b.organizationId === s.organizationId && !b.archived),
    profiles: db.profiles.filter((x) => x.organizationId === s.organizationId),
    pendingChicks: db.chickReceipts.filter((x) => x.organizationId === s.organizationId && !x.installedBatchId),
  }));
  const item = data?.items.find((i) => i.id === v.itemId);
  const bal = data?.balances.find((b) => b.itemId === v.itemId);
  const q = Number(v.quantity.replace(",", "."));
  const cost = v.donation ? 0 : v.unitCost === "" ? null : Number(v.unitCost.replace(",", "."));
  const preview = useMemo(() => {
    if (!bal || !(q > 0) || cost === null || Number.isNaN(cost)) return null;
    return { qty: bal.quantity + q, cmp: nextCmp(bal.quantity, bal.cmp, q, cost) };
  }, [bal, q, cost]);
  if (!data) return <PageSkeleton />;
  const ckProfile = ck.profileId || data.profiles.find((x) => x.enabled)?.id || "";
  const profileName = (id: string) => {
    const x = data.profiles.find((p) => p.id === id);
    return x ? textIn(x.name, lang) : "—";
  };

  const submitInputs = async () => {
    setErr(null);
    if (!item) return setErr(c.errors.not_found);
    if (!(q > 0)) return setErr(c.errors.invalid_quantity);
    const costErr = validateReceiptCost(cost, v.donation, v.reason);
    if (costErr) return setErr(errorText(c.errors, costErr));
    if (!v.supplierId) return setErr(c.states.required);
    const res = await run(
      { type: "receipt.create", payload: { itemId: item.id, quantity: q, unitCost: cost, supplierId: v.supplierId, donation: v.donation, donationReason: v.reason || undefined, manufacturerLot: v.lot || undefined, expiry: v.expiry || undefined, activityDate: v.activityDate } },
      { success: r.saved },
    );
    if (res.ok) setV({ ...v, quantity: "", unitCost: "", lot: "", expiry: "", donation: false, reason: "" });
    else if (res.error) setErr(errorText(c.errors, res.error));
  };

  const submitChicks = async () => {
    setErr(null);
    const qty = Number(ck.quantity);
    const price = Number(ck.unitCost.replace(",", "."));
    if (!ck.supplierId || !ck.breedId || !(qty > 0)) return setErr(c.states.required);
    if (!(price > 0)) return setErr(c.errors.cost_required);
    const res = await run({ type: "chickReceipt.create", payload: { supplierId: ck.supplierId, profileId: ckProfile, breedId: ck.breedId, quantity: qty, unitCost: price, activityDate: ck.activityDate } }, { success: r.chicksSaved });
    if (res.ok) setCk({ ...ck, quantity: "", unitCost: "" });
  };

  return (
    <div>
      <PageHeader title={r.title} description={r.lead} />
      {!online && (
        <p role="status" className="mb-5 flex items-center gap-2 rounded-md bg-warning-container px-4 py-3 text-body-md text-on-warning-container">
          <WifiOff className="size-4" /> {r.offline} {c.states.offlineAction}
        </p>
      )}
      <Tabs
        value={tab}
        onChange={(t) => {
          setTab(t);
          setErr(null);
        }}
        className="mb-6"
        tabs={[
          { value: "inputs", label: r.tabs.inputs },
          { value: "chicks", label: r.tabs.chicks, count: data.pendingChicks.length },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-5 p-6 lg:col-span-7">
          {tab === "inputs" ? (
            <>
              <Field label={r.item} required>
                <Select value={v.itemId} onChange={(e) => setV({ ...v, itemId: e.target.value })}>
                  <option value="">—</option>
                  {data.items.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.unit})
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={`${r.quantity}${item ? ` (${item.unit})` : ""}`} required>
                  <Input inputMode="decimal" value={v.quantity} onChange={(e) => setV({ ...v, quantity: e.target.value })} />
                </Field>
                <Field label={`${r.unitCost} (FCFA)`} required={!v.donation}>
                  <Input inputMode="decimal" value={v.donation ? "0" : v.unitCost} disabled={v.donation} onChange={(e) => setV({ ...v, unitCost: e.target.value })} />
                </Field>
                <Field label={r.supplier} required>
                  <Select value={v.supplierId} onChange={(e) => setV({ ...v, supplierId: e.target.value })}>
                    <option value="">—</option>
                    {data.suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={r.date}>
                  <Input type="date" value={v.activityDate} max={todayISO()} onChange={(e) => setV({ ...v, activityDate: e.target.value })} />
                </Field>
                {item?.category === "veterinary" && (
                  <>
                    <Field label={r.lot} required>
                      <Input value={v.lot} onChange={(e) => setV({ ...v, lot: e.target.value })} className="font-mono" />
                    </Field>
                    <Field label={r.expiry} required>
                      <Input type="date" value={v.expiry} onChange={(e) => setV({ ...v, expiry: e.target.value })} />
                    </Field>
                  </>
                )}
              </div>
              <Checkbox label={r.donation} checked={v.donation} onChange={(d) => setV({ ...v, donation: d })} />
              {v.donation && (
                <Field label={r.donationReason} required>
                  <Textarea value={v.reason} onChange={(e) => setV({ ...v, reason: e.target.value })} />
                </Field>
              )}
            </>
          ) : (
            <>
              <p className="text-body-md text-on-surface-variant">{r.chicksHint}</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={r.profile}>
                  <Select value={ckProfile} onChange={(e) => setCk({ ...ck, profileId: e.target.value, breedId: "" })}>
                    {data.profiles
                      .filter((x) => x.enabled)
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {textIn(x.name, lang)}
                        </option>
                      ))}
                  </Select>
                </Field>
                <Field label={r.breed} required>
                  <Select value={ck.breedId} onChange={(e) => setCk({ ...ck, breedId: e.target.value })}>
                    <option value="">—</option>
                    {data.breeds
                      .filter((b) => b.profileId === ckProfile)
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                  </Select>
                </Field>
                <Field label={r.quantity} required>
                  <Input inputMode="numeric" value={ck.quantity} onChange={(e) => setCk({ ...ck, quantity: e.target.value.replace(/\D/g, "") })} />
                </Field>
                <Field label={`${r.unitCost} (FCFA)`} required>
                  <Input inputMode="decimal" value={ck.unitCost} onChange={(e) => setCk({ ...ck, unitCost: e.target.value })} />
                </Field>
                <Field label={r.supplier} required>
                  <Select value={ck.supplierId} onChange={(e) => setCk({ ...ck, supplierId: e.target.value })}>
                    <option value="">—</option>
                    {data.suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label={r.date}>
                  <Input type="date" value={ck.activityDate} max={todayISO()} onChange={(e) => setCk({ ...ck, activityDate: e.target.value })} />
                </Field>
              </div>
            </>
          )}
          {err && (
            <p role="alert" className="rounded-md bg-error-container px-4 py-3 text-body-md font-semibold text-on-error-container">
              {err}
            </p>
          )}
          <Button size="lg" full loading={busy} disabled={!online} icon={<CheckCircle2 className="size-4" />} onClick={tab === "inputs" ? submitInputs : submitChicks}>
            {r.submit}
          </Button>
        </Card>
        <div className="space-y-6 lg:col-span-5">
          {tab === "inputs" ? (
            <Card>
              <CardHeader title={r.preview} description={<span className="font-mono text-body-sm">{r.formula}</span>} />
              <div className="grid grid-cols-2 gap-3 p-5">
                <div className="rounded-md bg-surface-low p-4">
                  <p className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
                    <Package className="size-3.5" /> {r.current}
                  </p>
                  <p className="mt-1 font-mono text-headline-sm">{bal ? `${formatNumber(bal.quantity, lang)} ${item?.unit}` : "—"}</p>
                  {bal && <Amount value={bal.cmp} className="text-body-md text-on-surface-variant" />}
                </div>
                <div className="rounded-md bg-secondary-container p-4 text-on-secondary-container">
                  <p className="text-label-sm">{r.after}</p>
                  <p className="mt-1 font-mono text-headline-sm">{preview ? `${formatNumber(preview.qty, lang)} ${item?.unit}` : "N/A"}</p>
                  {preview && <Amount value={preview.cmp} className="text-body-md" />}
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <CardHeader title={r.pendingChicks} />
              {data.pendingChicks.length === 0 ? (
                <p className="p-5 text-body-md text-on-surface-variant">{r.none}</p>
              ) : (
                <ul className="divide-y divide-outline-variant">
                  {data.pendingChicks.map((x) => (
                    <li key={x.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                      <Egg className="size-5 text-terracotta" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold">
                          {formatNumber(x.quantity, lang)} · {data.breeds.find((b) => b.id === x.breedId)?.name}
                        </span>
                        <span className="block text-body-sm text-on-surface-variant">
                          {x.code ? `${x.code} · ` : ""}
                          {profileName(x.profileId)} · {formatDate(x.activityDate)}
                        </span>
                        <ReceiptShares receiptId={x.id} />
                      </span>
                      <Amount value={x.unitCost * x.quantity} className="text-body-md" />
                      <div className="basis-full pl-8">
                        <PlanButton receiptId={x.id} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
