"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Info, Layers3, Package, UserPlus, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Input, Segmented, Select } from "@/components/ui/Field";
import { Drawer, Modal } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/States";
import { Amount } from "@/components/data/Amount";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common, errorText } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { useOnline } from "@/lib/sync/network";
import { formatMoney, formatNumber, todayISO } from "@/lib/format";
import type { OutputProduct } from "@/lib/domain/types";
import type { ProfileKey } from "@/lib/domain/profiles";

/** Produit d'une vente directe d'animaux d'un lot, selon son profil d'élevage. */
const BATCH_PRODUCT: Record<ProfileKey, OutputProduct> = {
  poultry_broiler: "broilers",
  poultry_layer: "culled_hens",
  poultry_layer_breeder: "culled_hens",
  poultry_broiler_breeder: "broilers",
  pig_farrow_finish: "fattening_pigs",
};

export function NewSaleView() {
  const { m, f, lang } = useT(owner);
  const s = m.sale;
  const c = useT(common).m;
  const params = useSearchParams();
  const router = useRouter();
  const online = useOnline();
  const { run, busy } = useCommand();
  const preLot = params.get("lot");
  const [source, setSource] = useState<"output_stock" | "batch">(preLot ? "batch" : "output_stock");
  const [v, setV] = useState({ customerId: "", product: "eggs_standard" as OutputProduct, batchId: preLot ?? "", quantity: "", unitPrice: "", activityDate: todayISO() });
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [cust, setCust] = useState<{ name: string; contact: string; city: string } | null>(null);
  const data = useScopedData((db, sc) => ({
    customers: db.customers.filter((x) => x.organizationId === sc.organizationId),
    output: db.outputStock.filter((o) => o.organizationId === sc.organizationId),
    batches: db.batches.filter((b) => b.organizationId === sc.organizationId && b.state !== "closed" && b.state !== "planned" && b.currentCount > 0),
    profiles: db.profiles.filter((x) => x.organizationId === sc.organizationId),
  }));
  const available = useMemo(() => {
    if (!data) return 0;
    if (source === "batch") return data.batches.find((b) => b.id === v.batchId)?.currentCount ?? 0;
    return data.output.find((o) => o.product === v.product)?.available ?? 0;
  }, [data, source, v.batchId, v.product]);
  if (!data) return <PageSkeleton />;
  const qty = Number(v.quantity);
  const price = Number(v.unitPrice.replace(",", "."));
  const total = qty > 0 && price > 0 ? qty * price : 0;
  const batch = data.batches.find((b) => b.id === v.batchId);
  const batchProfile = batch && data.profiles.find((x) => x.id === batch.profileId);
  const product: OutputProduct = source === "batch" && batchProfile ? BATCH_PRODUCT[batchProfile.key] : v.product;
  // Produits proposés : ceux des profils activés, et tout produit encore en stock.
  const offered = new Set(data.profiles.filter((x) => x.enabled).flatMap((x) => x.outputs));
  const outputs = data.output.filter((o) => offered.has(o.product) || o.available > 0);
  const customer = data.customers.find((x) => x.id === v.customerId);

  const check = () => {
    setErr(null);
    if (!customer) return setErr(`${s.customer} : ${c.states.required}`);
    if (source === "batch" && !batch) return setErr(`${s.batch} : ${c.states.required}`);
    if (!(qty > 0)) return setErr(c.errors.invalid_quantity);
    if (qty > available) return setErr(c.errors.insufficient_stock);
    if (!(price > 0)) return setErr(c.errors.price_required);
    setConfirm(true);
  };
  const submit = async () => {
    const r = await run({ type: "sale.create", payload: { customerId: v.customerId, source, product, batchId: source === "batch" ? v.batchId : undefined, quantity: qty, unitPrice: price, activityDate: v.activityDate } }, { success: s.saved });
    setConfirm(false);
    if (r.ok) router.push("/proprietaire/ventes");
    else if (r.error) setErr(errorText(c.errors, r.error));
  };

  return (
    <div>
      <PageHeader title={s.title} description={s.lead} />
      {!online && (
        <p role="status" className="mb-5 flex items-center gap-2 rounded-md bg-warning-container px-4 py-3 text-body-md text-on-warning-container">
          <WifiOff className="size-4" /> {c.states.offlineAction}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="space-y-5 p-6 lg:col-span-7">
          <div className="flex items-end gap-2">
            <Field label={s.customer} required className="flex-1">
              <Select value={v.customerId} onChange={(e) => setV({ ...v, customerId: e.target.value })}>
                <option value="">—</option>
                {data.customers.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Button variant="secondary" size="lg" icon={<UserPlus className="size-4" />} onClick={() => setCust({ name: "", contact: "", city: "" })}>
              <span className="hidden sm:inline">{s.newCustomer}</span>
            </Button>
          </div>
          <div>
            <p className="mb-2 text-label-md font-semibold">{s.source}</p>
            <Segmented
              label={s.source}
              value={source}
              onChange={(x) => setSource(x)}
              options={[
                { value: "output_stock", label: s.fromStock, icon: <Package className="size-4" /> },
                { value: "batch", label: s.fromBatch, icon: <Layers3 className="size-4" /> },
              ]}
            />
          </div>
          {source === "output_stock" ? (
            <Field label={s.product} hint={f(s.available, { n: formatNumber(available, lang) })}>
              <Select value={v.product} onChange={(e) => setV({ ...v, product: e.target.value as OutputProduct })}>
                {outputs.map((o) => (
                  <option key={o.product} value={o.product}>
                    {c.product[o.product]} · {formatNumber(o.available, lang)}
                  </option>
                ))}
              </Select>
            </Field>
          ) : (
            <>
              <Field label={s.batch} required hint={batch ? `${c.product[product]} · ${f(s.available, { n: formatNumber(available, lang) })}` : undefined}>
                <Select value={v.batchId} onChange={(e) => setV({ ...v, batchId: e.target.value })}>
                  <option value="">—</option>
                  {data.batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.code} · {b.name} · {formatNumber(b.currentCount, lang)}
                    </option>
                  ))}
                </Select>
              </Field>
              <p className="flex items-start gap-2 rounded-md bg-surface-low px-4 py-3 text-body-md text-on-surface-variant">
                <Info className="mt-0.5 size-4 shrink-0" /> {s.batchNote}
              </p>
            </>
          )}
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label={s.quantity} required hint={source === "output_stock" && v.product.startsWith("eggs") && qty >= 30 ? f(s.trays, { n: Math.floor(qty / 30) }) : undefined}>
              <Input inputMode="numeric" value={v.quantity} onChange={(e) => setV({ ...v, quantity: e.target.value.replace(/\D/g, "") })} />
            </Field>
            <Field label={`${s.unitPrice} (FCFA)`} required>
              <Input inputMode="decimal" value={v.unitPrice} onChange={(e) => setV({ ...v, unitPrice: e.target.value })} />
            </Field>
            <Field label={s.date}>
              <Input type="date" value={v.activityDate} max={todayISO()} onChange={(e) => setV({ ...v, activityDate: e.target.value })} />
            </Field>
          </div>
          {err && (
            <p role="alert" className="rounded-md bg-error-container px-4 py-3 text-body-md font-semibold text-on-error-container">
              {err}
            </p>
          )}
          <Button size="lg" full disabled={!online} onClick={check}>
            {s.submit}
          </Button>
        </Card>
        <div className="space-y-6 lg:col-span-5">
          <Card className="p-6">
            <p className="text-label-md font-semibold text-on-surface-variant">{s.total}</p>
            <Amount value={total} className="mt-2 block text-display-lg" />
            {qty > 0 && price > 0 && (
              <p className="mt-1 font-mono text-body-md text-on-surface-variant">
                {formatNumber(qty, lang)} × {formatMoney(price, lang)}
              </p>
            )}
          </Card>
          <Card>
            <CardHeader title={s.output} />
            <ul className="divide-y divide-outline-variant">
              {data.output.map((o) => (
                <li key={o.product} className="flex items-center justify-between px-5 py-3 text-body-md">
                  <span>{c.product[o.product]}</span>
                  <span className="font-mono font-semibold">{formatNumber(o.available, lang)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title={s.confirmTitle}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} onClick={submit}>
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        <p className="text-body-lg">{f(s.confirmBody, { qty: formatNumber(qty, lang), product: c.product[product], price: formatMoney(price, lang), customer: customer?.name ?? "", total: formatMoney(total, lang) })}</p>
      </Modal>
      <Drawer
        open={!!cust}
        onClose={() => setCust(null)}
        title={s.newCustomer}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCust(null)}>
              {c.actions.cancel}
            </Button>
            <Button
              loading={busy}
              onClick={async () => {
                const r = await run({ type: "customer.save", payload: cust! }, { success: s.customerSaved });
                if (r.ok) {
                  setV({ ...v, customerId: r.result!.entityId! });
                  setCust(null);
                }
              }}
            >
              {c.actions.save}
            </Button>
          </>
        }
      >
        {cust && (
          <div className="space-y-5">
            <Field label={s.name} required>
              <Input value={cust.name} onChange={(e) => setCust({ ...cust, name: e.target.value })} />
            </Field>
            <Field label={s.contact}>
              <Input value={cust.contact} onChange={(e) => setCust({ ...cust, contact: e.target.value })} />
            </Field>
            <Field label={s.city}>
              <Input value={cust.city} onChange={(e) => setCust({ ...cust, city: e.target.value })} />
            </Field>
          </div>
        )}
      </Drawer>
    </div>
  );
}
