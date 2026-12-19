"use client";

import { useState } from "react";
import { Archive, Pencil, Plus } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { Drawer } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import type { Breed, Category, Dimension, LossCause, LossType, Unit } from "@/lib/domain/types";
import { textIn } from "@/lib/domain/profiles";

type Tab = "categories" | "breeds" | "units" | "causes";
const LOSS_TYPES: LossType[] = ["birds", "eggs_broken", "spoiled_input", "theft"];

export default function ReferentialsPage() {
  const { m, lang } = useT(owner);
  const r = m.referentials;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [tab, setTab] = useState<Tab>("categories");
  const [drawer, setDrawer] = useState<{ tab: Tab; item?: Category | Breed | LossCause } | null>(null);
  const [form, setForm] = useState<Record<string, string | boolean | string[]>>({});
  const data = useScopedData((db, s) => ({
    categories: db.categories.filter((x) => x.organizationId === s.organizationId && !x.archived),
    breeds: db.breeds.filter((x) => x.organizationId === s.organizationId && !x.archived),
    units: db.units.filter((x) => x.organizationId === s.organizationId),
    causes: db.lossCauses.filter((x) => x.organizationId === s.organizationId && !x.archived),
    profiles: db.profiles.filter((x) => x.organizationId === s.organizationId),
  }));
  if (!data) return <PageSkeleton />;
  const profileName = (id: string) => {
    const x = data.profiles.find((p) => p.id === id);
    return x ? textIn(x.name, lang) : "—";
  };
  const profileRank = (id: string) => data.profiles.findIndex((p) => p.id === id);

  const open = (t: Tab, item?: Category | Breed | LossCause) => {
    setDrawer({ tab: t, item });
    const it = item as Partial<Category & Breed & LossCause> | undefined;
    setForm({
      name: it?.name ?? "",
      label: it?.label ?? "",
      profileId: it?.profileId ?? data.profiles.find((p) => p.enabled)?.id ?? "",
      minAge: it?.minAgeDays !== undefined ? String(it.minAgeDays) : "",
      maxAge: it?.maxAgeDays !== undefined ? String(it.maxAgeDays) : "",
      minW: it?.minWeightG !== undefined ? String(it.minWeightG) : "",
      maxW: it?.maxWeightG !== undefined ? String(it.maxWeightG) : "",
      code: "",
      dimension: "mass",
      factor: "1",
      appliesTo: it?.appliesTo ?? ["birds"],
    });
  };
  const s = (k: string) => (e: { target: { value: string } }) => setForm((x) => ({ ...x, [k]: e.target.value }));

  const save = async () => {
    if (!drawer) return;
    const id = drawer.item?.id;
    const num = (k: string) => (form[k] === "" ? undefined : Number(form[k]));
    const cmd =
      drawer.tab === "categories"
        ? ({ type: "category.save", payload: { id, name: String(form.name), profileId: String(form.profileId), minAgeDays: num("minAge") ?? 0, maxAgeDays: num("maxAge") ?? 0, minWeightG: num("minW"), maxWeightG: num("maxW") } } as const)
        : drawer.tab === "breeds"
          ? ({ type: "breed.save", payload: { id, name: String(form.name), profileId: String(form.profileId) } } as const)
          : drawer.tab === "units"
            ? ({ type: "unit.save", payload: { code: String(form.code), label: String(form.label), dimension: form.dimension as Dimension, toBase: Number(form.factor) } } as const)
            : ({ type: "cause.save", payload: { id, label: String(form.label), appliesTo: form.appliesTo as LossType[] } } as const);
    const res = await run(cmd, { success: r.saved });
    if (res.ok) setDrawer(null);
  };

  const archiveItem = (t: Tab, item: Category | Breed | LossCause) => {
    if (t === "categories") {
      const x = item as Category;
      return run({ type: "category.save", payload: { id: x.id, name: x.name, profileId: x.profileId, minAgeDays: x.minAgeDays, maxAgeDays: x.maxAgeDays, archived: true } }, { success: r.saved });
    }
    if (t === "breeds") {
      const x = item as Breed;
      return run({ type: "breed.save", payload: { id: x.id, name: x.name, profileId: x.profileId, archived: true } }, { success: r.saved });
    }
    const x = item as LossCause;
    return run({ type: "cause.save", payload: { id: x.id, label: x.label, appliesTo: x.appliesTo, archived: true } }, { success: r.saved });
  };

  const actions = (t: Tab, item: Category | Breed | LossCause) => (
    <div className="flex justify-end gap-1">
      <IconButton label={c.actions.edit} onClick={(e) => (e.stopPropagation(), open(t, item))}>
        <Pencil className="size-4" />
      </IconButton>
      <IconButton label={c.actions.archive} onClick={(e) => (e.stopPropagation(), void archiveItem(t, item))}>
        <Archive className="size-4" />
      </IconButton>
    </div>
  );

  return (
    <div>
      <PageHeader
        title={r.title}
        description={r.lead}
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => open(tab)}>
            {r.add}
          </Button>
        }
      />
      <Tabs
        value={tab}
        onChange={setTab}
        className="mb-5"
        tabs={[
          { value: "categories", label: r.tabs.categories, count: data.categories.length },
          { value: "breeds", label: r.tabs.breeds, count: data.breeds.length },
          { value: "units", label: r.tabs.units, count: data.units.length },
          { value: "causes", label: r.tabs.causes, count: data.causes.length },
        ]}
      />
      {tab === "categories" && (
        <>
          <p className="mb-4 text-body-md text-on-surface-variant">{r.versionHint}</p>
          <ResponsiveTable<Category>
            rows={[...data.categories].sort((a, b) => profileRank(a.profileId) - profileRank(b.profileId) || a.minAgeDays - b.minAgeDays)}
            rowKey={(x) => x.id}
            mobileTitle={(x) => x.name}
            columns={[
              { key: "name", header: r.name, mobileHidden: true, cell: (x) => <span className="font-semibold">{x.name}</span> },
              { key: "voc", header: r.profile, cell: (x) => profileName(x.profileId) },
              { key: "age", header: r.age, cell: (x) => <span className="font-mono">{x.minAgeDays} – {x.maxAgeDays >= 9999 ? "∞" : x.maxAgeDays}</span> },
              { key: "w", header: r.weight, cell: (x) => <span className="font-mono">{x.minWeightG !== undefined ? `${x.minWeightG} – ${x.maxWeightG ?? "∞"}` : "—"}</span> },
              { key: "v", header: r.version, cell: (x) => <span className="font-mono">v{x.version}</span> },
              { key: "a", header: "", cell: (x) => actions("categories", x) },
            ]}
          />
        </>
      )}
      {tab === "breeds" && (
        <ResponsiveTable<Breed>
          rows={data.breeds}
          rowKey={(x) => x.id}
          mobileTitle={(x) => x.name}
          columns={[
            { key: "name", header: r.name, mobileHidden: true, cell: (x) => <span className="font-semibold">{x.name}</span> },
            { key: "voc", header: r.profile, cell: (x) => profileName(x.profileId) },
            { key: "a", header: "", cell: (x) => actions("breeds", x) },
          ]}
        />
      )}
      {tab === "units" && (
        <ResponsiveTable<Unit>
          rows={data.units}
          rowKey={(x) => x.id}
          mobileTitle={(x) => x.label}
          columns={[
            { key: "code", header: r.code, cell: (x) => <span className="font-mono font-semibold">{x.code}</span> },
            { key: "label", header: r.label, mobileHidden: true, cell: (x) => x.label },
            { key: "dim", header: r.dimension, cell: (x) => r.dims[x.dimension] },
            { key: "f", header: r.factor, align: "right", cell: (x) => <span className="font-mono">× {x.toBase}</span> },
          ]}
        />
      )}
      {tab === "causes" &&
        (data.causes.length === 0 ? (
          <EmptyState title={r.empty} />
        ) : (
          <ResponsiveTable<LossCause>
            rows={data.causes}
            rowKey={(x) => x.id}
            mobileTitle={(x) => x.label}
            columns={[
              { key: "label", header: r.label, mobileHidden: true, cell: (x) => <span className="font-semibold">{x.label}</span> },
              { key: "applies", header: r.appliesTo, cell: (x) => x.appliesTo.map((t) => c.lossType[t]).join(", ") },
              { key: "a", header: "", cell: (x) => actions("causes", x) },
            ]}
          />
        ))}

      <Drawer
        open={!!drawer}
        onClose={() => setDrawer(null)}
        title={drawer ? `${drawer.item ? c.actions.edit : r.add} · ${r.tabs[drawer.tab]}` : ""}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDrawer(null)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} onClick={save}>
              {c.actions.save}
            </Button>
          </>
        }
      >
        {drawer && (
          <div className="space-y-5">
            {(drawer.tab === "categories" || drawer.tab === "breeds") && (
              <>
                <Field label={r.name} required>
                  <Input value={String(form.name)} onChange={s("name")} />
                </Field>
                <Field label={r.profile}>
                  <Select value={String(form.profileId)} onChange={s("profileId")}>
                    {data.profiles
                      .filter((p) => p.enabled || p.id === form.profileId)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {textIn(p.name, lang)}
                        </option>
                      ))}
                  </Select>
                </Field>
              </>
            )}
            {drawer.tab === "categories" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Field label={`${r.age} · ${r.from}`} required>
                    <Input inputMode="numeric" value={String(form.minAge)} onChange={s("minAge")} />
                  </Field>
                  <Field label={`${r.age} · ${r.to}`} required>
                    <Input inputMode="numeric" value={String(form.maxAge)} onChange={s("maxAge")} />
                  </Field>
                  <Field label={`${r.weight} · ${r.from}`}>
                    <Input inputMode="numeric" value={String(form.minW)} onChange={s("minW")} />
                  </Field>
                  <Field label={`${r.weight} · ${r.to}`}>
                    <Input inputMode="numeric" value={String(form.maxW)} onChange={s("maxW")} />
                  </Field>
                </div>
                <p className="text-body-sm text-on-surface-variant">{r.versionHint}</p>
              </>
            )}
            {drawer.tab === "units" && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Field label={r.code} required>
                    <Input value={String(form.code)} onChange={s("code")} placeholder="sac25" />
                  </Field>
                  <Field label={r.dimension}>
                    <Select value={String(form.dimension)} onChange={s("dimension")}>
                      {(["mass", "volume", "count"] as const).map((d) => (
                        <option key={d} value={d}>
                          {r.dims[d]}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>
                <Field label={r.label} required>
                  <Input value={String(form.label)} onChange={s("label")} placeholder="Sac de 25 kg" />
                </Field>
                <Field label={r.factor} hint={r.factorHint} required>
                  <Input inputMode="decimal" value={String(form.factor)} onChange={s("factor")} />
                </Field>
              </>
            )}
            {drawer.tab === "causes" && (
              <>
                <Field label={r.label} required>
                  <Input value={String(form.label)} onChange={s("label")} />
                </Field>
                <fieldset>
                  <legend className="mb-2 text-label-md font-semibold">{r.appliesTo}</legend>
                  {LOSS_TYPES.map((t) => (
                    <Checkbox
                      key={t}
                      label={c.lossType[t]}
                      checked={(form.appliesTo as string[]).includes(t)}
                      onChange={(on) => setForm((x) => ({ ...x, appliesTo: on ? [...(x.appliesTo as string[]), t] : (x.appliesTo as string[]).filter((y) => y !== t) }))}
                    />
                  ))}
                </fieldset>
              </>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
