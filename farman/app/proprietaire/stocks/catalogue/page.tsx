"use client";

import { useState } from "react";
import { Archive, ArchiveRestore, Pencil, Plus } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { Drawer } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { Tabs } from "@/components/ui/Tabs";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useOrganizationData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import type { Item, ItemCategory, Supplier } from "@/lib/domain/types";

const CATS: ItemCategory[] = ["feed", "veterinary", "litter", "chicks", "other"];

export default function CataloguePage() {
  const { m } = useT(owner);
  const k = m.catalogue;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [tab, setTab] = useState<"items" | "suppliers">("items");
  const [showArchived, setShowArchived] = useState(false);
  const [item, setItem] = useState<Partial<Item> | null>(null);
  const [sup, setSup] = useState<Partial<Supplier> | null>(null);
  const data = useOrganizationData((db, s) => ({
    items: db.items.filter((x) => x.organizationId === s.organizationId),
    suppliers: db.suppliers.filter((x) => x.organizationId === s.organizationId),
    units: db.units.filter((u) => u.organizationId === s.organizationId),
  }));
  if (!data) return <PageSkeleton />;
  const items = data.items.filter((x) => showArchived || !x.archived);
  const suppliers = data.suppliers.filter((x) => showArchived || !x.archived);
  const saveItem = (x: Partial<Item>) => run({ type: "item.save", payload: { id: x.id, name: x.name ?? "", category: x.category ?? "feed", unit: x.unit ?? "kg", alertThreshold: Number(x.alertThreshold ?? 0), archived: x.archived } }, { success: k.saved });
  const saveSup = (x: Partial<Supplier>) => run({ type: "supplier.save", payload: { id: x.id, name: x.name ?? "", contact: x.contact ?? "", city: x.city ?? "", archived: x.archived } }, { success: k.saved });
  return (
    <div>
      <PageHeader
        title={k.title}
        description={k.lead}
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => (tab === "items" ? setItem({ category: "feed", unit: "kg", alertThreshold: 0 }) : setSup({}))}>
            {tab === "items" ? k.newItem : k.newSupplier}
          </Button>
        }
      />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: "items", label: k.tabs.items, count: data.items.filter((x) => !x.archived).length },
            { value: "suppliers", label: k.tabs.suppliers, count: data.suppliers.filter((x) => !x.archived).length },
          ]}
        />
        <Checkbox label={k.showArchived} checked={showArchived} onChange={setShowArchived} />
      </div>
      {tab === "items" ? (
        <ResponsiveTable<Item>
          rows={items}
          rowKey={(x) => x.id}
          mobileTitle={(x) => x.name}
          columns={[
            { key: "name", header: k.name, mobileHidden: true, cell: (x) => <span className="font-semibold">{x.name}</span> },
            { key: "cat", header: k.category, cell: (x) => c.itemCategory[x.category] },
            { key: "unit", header: k.unit, cell: (x) => <span className="font-mono">{x.unit}</span> },
            { key: "thr", header: k.threshold, align: "right", cell: (x) => <span className="font-mono">{x.alertThreshold.toLocaleString("fr-FR")}</span> },
            { key: "st", header: "", cell: (x) => (x.archived ? <StatusPill tone="neutral">{k.archived}</StatusPill> : null) },
            {
              key: "a",
              header: "",
              cell: (x) => (
                <div className="flex justify-end gap-1">
                  <IconButton label={c.actions.edit} onClick={() => setItem(x)}>
                    <Pencil className="size-4" />
                  </IconButton>
                  <IconButton label={x.archived ? k.restore : k.archive} onClick={() => void saveItem({ ...x, archived: !x.archived })}>
                    {x.archived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
                  </IconButton>
                </div>
              ),
            },
          ]}
        />
      ) : (
        <ResponsiveTable<Supplier>
          rows={suppliers}
          rowKey={(x) => x.id}
          mobileTitle={(x) => x.name}
          columns={[
            { key: "name", header: k.name, mobileHidden: true, cell: (x) => <span className="font-semibold">{x.name}</span> },
            { key: "contact", header: k.contact, cell: (x) => <span className="font-mono text-body-sm">{x.contact}</span> },
            { key: "city", header: k.city, cell: (x) => x.city },
            { key: "st", header: "", cell: (x) => (x.archived ? <StatusPill tone="neutral">{k.archived}</StatusPill> : null) },
            {
              key: "a",
              header: "",
              cell: (x) => (
                <div className="flex justify-end gap-1">
                  <IconButton label={c.actions.edit} onClick={() => setSup(x)}>
                    <Pencil className="size-4" />
                  </IconButton>
                  <IconButton label={x.archived ? k.restore : k.archive} onClick={() => void saveSup({ ...x, archived: !x.archived })}>
                    {x.archived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
                  </IconButton>
                </div>
              ),
            },
          ]}
        />
      )}
      <Drawer
        open={!!item}
        onClose={() => setItem(null)}
        title={item?.id ? c.actions.edit : k.newItem}
        footer={
          <>
            <Button variant="secondary" onClick={() => setItem(null)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} onClick={async () => (await saveItem(item!)).ok && setItem(null)}>
              {c.actions.save}
            </Button>
          </>
        }
      >
        {item && (
          <div className="space-y-5">
            <Field label={k.name} required>
              <Input value={item.name ?? ""} onChange={(e) => setItem({ ...item, name: e.target.value })} />
            </Field>
            <Field label={k.category}>
              <Select value={item.category} onChange={(e) => setItem({ ...item, category: e.target.value as ItemCategory })}>
                {CATS.map((x) => (
                  <option key={x} value={x}>
                    {c.itemCategory[x]}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={k.unit}>
                <Select value={item.unit} onChange={(e) => setItem({ ...item, unit: e.target.value })}>
                  {data.units.map((u) => (
                    <option key={u.id} value={u.code}>
                      {u.code} · {u.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={k.threshold}>
                <Input inputMode="decimal" value={String(item.alertThreshold ?? 0)} onChange={(e) => setItem({ ...item, alertThreshold: Number(e.target.value.replace(",", ".")) || 0 })} />
              </Field>
            </div>
          </div>
        )}
      </Drawer>
      <Drawer
        open={!!sup}
        onClose={() => setSup(null)}
        title={sup?.id ? c.actions.edit : k.newSupplier}
        footer={
          <>
            <Button variant="secondary" onClick={() => setSup(null)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} onClick={async () => (await saveSup(sup!)).ok && setSup(null)}>
              {c.actions.save}
            </Button>
          </>
        }
      >
        {sup && (
          <div className="space-y-5">
            <Field label={k.name} required>
              <Input value={sup.name ?? ""} onChange={(e) => setSup({ ...sup, name: e.target.value })} />
            </Field>
            <Field label={k.contact}>
              <Input value={sup.contact ?? ""} onChange={(e) => setSup({ ...sup, contact: e.target.value })} />
            </Field>
            <Field label={k.city}>
              <Input value={sup.city ?? ""} onChange={(e) => setSup({ ...sup, city: e.target.value })} />
            </Field>
          </div>
        )}
      </Drawer>
    </div>
  );
}
