"use client";

import { useState } from "react";
import { HandCoins, Receipt } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { Amount } from "@/components/data/Amount";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useOrganizationData } from "@/lib/services/scope";
import { addDays, formatDate, formatNumber, todayISO } from "@/lib/format";
import type { Customer, OutputProduct, Sale } from "@/lib/domain/types";

export default function SalesPage() {
  const { m, f, lang } = useT(owner);
  const s = m.sales;
  const c = useT(common).m;
  const [tab, setTab] = useState<"sales" | "customers" | "payments">("sales");
  const [days, setDays] = useState(30);
  const [product, setProduct] = useState<OutputProduct | "all">("all");
  const [customer, setCustomer] = useState("all");
  const data = useOrganizationData((db, sc) => ({
    sales: db.sales.filter((x) => x.organizationId === sc.organizationId).sort((a, z) => z.activityDate.localeCompare(a.activityDate) || z.createdAt.localeCompare(a.createdAt)),
    customers: db.customers.filter((x) => x.organizationId === sc.organizationId),
    batches: Object.fromEntries(db.batches.map((b) => [b.id, b.code])),
  }));
  if (!data) return <PageSkeleton />;
  const since = days ? addDays(todayISO(), -(days - 1)) : "0000";
  const sales = data.sales.filter((x) => x.activityDate >= since && (product === "all" || x.product === product) && (customer === "all" || x.customerId === customer));
  const names = Object.fromEntries(data.customers.map((x) => [x.id, x.name]));
  const revenue = sales.reduce((x, y) => x + y.total, 0);
  const custRows = data.customers.map((cu) => {
    const list = data.sales.filter((x) => x.customerId === cu.id);
    return { cu, total: list.reduce((x, y) => x + y.total, 0), count: list.length, last: list[0]?.activityDate };
  });
  return (
    <div>
      <PageHeader
        title={s.title}
        description={s.lead}
        actions={
          <Button href="/proprietaire/ventes/nouvelle" icon={<HandCoins className="size-4" />}>
            {m.sale.title}
          </Button>
        }
      />
      <Tabs
        value={tab}
        onChange={setTab}
        className="mb-6"
        tabs={[
          { value: "sales", label: s.tabs.sales, count: data.sales.length },
          { value: "customers", label: s.tabs.customers, count: data.customers.length },
          { value: "payments", label: s.tabs.payments },
        ]}
      />
      {tab === "sales" && (
        <>
          <div className="mb-5 grid gap-3 sm:grid-cols-4">
            <Select value={String(days)} onChange={(e) => setDays(Number(e.target.value))} aria-label={s.period}>
              {[7, 30, 45].map((n) => (
                <option key={n} value={n}>
                  {f(m.dashboard.days, { n })}
                </option>
              ))}
              <option value="0">{s.all}</option>
            </Select>
            <Select value={product} onChange={(e) => setProduct(e.target.value as OutputProduct | "all")} aria-label={s.product}>
              <option value="all">{s.all}</option>
              {(Object.keys(c.product) as OutputProduct[]).map((p) => (
                <option key={p} value={p}>
                  {c.product[p]}
                </option>
              ))}
            </Select>
            <Select value={customer} onChange={(e) => setCustomer(e.target.value)} aria-label={s.customer}>
              <option value="all">{s.all}</option>
              {data.customers.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </Select>
            <Card className="flex flex-col justify-center px-4 py-2">
              <span className="text-label-sm text-on-surface-variant">
                {s.revenue} · {f(s.count, { n: sales.length })}
              </span>
              <Amount value={revenue} className="text-headline-sm" />
            </Card>
          </div>
          {sales.length === 0 ? (
            <EmptyState title={s.empty} />
          ) : (
            <ResponsiveTable<Sale>
              rows={sales.slice(0, 60)}
              rowKey={(x) => x.id}
              mobileTitle={(x) => names[x.customerId]}
              columns={[
                { key: "date", header: s.date, cell: (x) => <span className="font-mono">{formatDate(x.activityDate)}</span> },
                { key: "cust", header: s.customer, mobileHidden: true, cell: (x) => <span className="font-semibold">{names[x.customerId]}</span> },
                { key: "prod", header: s.product, cell: (x) => c.product[x.product] },
                { key: "src", header: s.source, cell: (x) => (x.source === "batch" ? <span className="font-mono">{data.batches[x.batchId ?? ""]}</span> : m.sale.fromStock) },
                { key: "qty", header: s.quantity, align: "right", cell: (x) => <span className="font-mono">{formatNumber(x.quantity, lang)}</span> },
                { key: "price", header: s.unitPrice, align: "right", cell: (x) => <Amount value={x.unitPrice} /> },
                { key: "total", header: s.total, align: "right", cell: (x) => <Amount value={x.total} className="font-semibold" /> },
              ]}
            />
          )}
        </>
      )}
      {tab === "customers" && (
        <ResponsiveTable<{ cu: Customer; total: number; count: number; last?: string }>
          rows={custRows}
          rowKey={(x) => x.cu.id}
          mobileTitle={(x) => x.cu.name}
          columns={[
            { key: "name", header: m.sale.name, mobileHidden: true, cell: (x) => <span className="font-semibold">{x.cu.name}</span> },
            { key: "contact", header: m.sale.contact, cell: (x) => <span className="font-mono text-body-sm">{x.cu.contact}</span> },
            { key: "city", header: m.sale.city, cell: (x) => x.cu.city },
            { key: "count", header: s.purchases, align: "right", cell: (x) => <span className="font-mono">{x.count}</span> },
            { key: "last", header: s.lastSale, cell: (x) => <span className="font-mono">{x.last ? formatDate(x.last) : "—"}</span> },
            { key: "total", header: s.total, align: "right", cell: (x) => <Amount value={x.total} /> },
          ]}
        />
      )}
      {tab === "payments" && <EmptyState icon={<Receipt className="size-6" />} title={s.paymentsTitle} body={s.paymentsBody} />}
    </div>
  );
}
