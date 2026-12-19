"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Archive, CheckCircle2, Circle, Pencil, Plus, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, IconButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Drawer, Modal } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { OccupancyBar } from "@/components/data/Charts";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useOrganizationData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { penOccupancy, setupChecklist } from "@/lib/domain/rules";
import { VOCATIONS, type Line, type Pen, type PenState, type PenType, type Vocation } from "@/lib/domain/types";

const PEN_TYPES: PenType[] = ["closed", "open", "brooder", "incubator"];
const PEN_STATES: PenState[] = ["active", "sanitary_break", "out_of_service"];

export function PenStatePill({ state }: { state: PenState }) {
  const { m } = useT(common);
  return <StatusPill tone={state === "active" ? "success" : state === "sanitary_break" ? "warning" : "neutral"}>{m.penState[state]}</StatusPill>;
}

function LineDrawer({ line, onClose }: { line: Partial<Line> | null; onClose: () => void }) {
  const { m } = useT(owner);
  const o = m.spaces;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [v, setV] = useState({ name: line?.name ?? "", vocation: (line?.vocation ?? "layer_eggs") as Vocation, description: line?.description ?? "" });
  return (
    <Drawer
      open={!!line}
      onClose={onClose}
      title={line?.id ? o.editLine : o.newLine}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              const r = await run({ type: "line.save", payload: { id: line?.id, ...v } }, { success: o.saved });
              if (r.ok) onClose();
            }}
          >
            {c.actions.save}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label={o.name} required>
          <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
        <Field label={o.vocation}>
          <Select value={v.vocation} onChange={(e) => setV({ ...v, vocation: e.target.value as Vocation })}>
            {VOCATIONS.map((x) => (
              <option key={x} value={x}>
                {c.vocation[x]}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={o.description}>
          <Textarea value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
        </Field>
      </div>
    </Drawer>
  );
}

function PenDrawer({ pen, lines, onClose }: { pen: (Partial<Pen> & { lineId: string }) | null; lines: Line[]; onClose: () => void }) {
  const { m } = useT(owner);
  const o = m.spaces;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [v, setV] = useState({
    lineId: pen?.lineId ?? "",
    name: pen?.name ?? "",
    type: (pen?.type ?? "closed") as PenType,
    capacity: pen?.capacity ? String(pen.capacity) : "",
    unit: (pen?.unit ?? "birds") as "birds" | "eggs",
    equipment: (pen?.equipment ?? []).join(", "),
    state: (pen?.state ?? "active") as PenState,
    reason: "",
  });
  const stateChanged = !!pen?.id && v.state !== pen.state;
  return (
    <Drawer
      open={!!pen}
      onClose={onClose}
      title={pen?.id ? o.editPen : o.addPen}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              const r = await run(
                {
                  type: "pen.save",
                  payload: {
                    id: pen?.id,
                    lineId: v.lineId,
                    name: v.name,
                    type: v.type,
                    capacity: Number(v.capacity),
                    unit: v.unit,
                    equipment: v.equipment
                      .split(",")
                      .map((x) => x.trim())
                      .filter(Boolean),
                    state: v.state,
                    version: pen?.version,
                    reason: v.reason,
                  },
                },
                { success: o.saved },
              );
              if (r.ok) onClose();
            }}
          >
            {c.actions.save}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label={o.name} required>
          <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} placeholder="Bâtiment B1" />
        </Field>
        <Field label={o.line}>
          <Select value={v.lineId} onChange={(e) => setV({ ...v, lineId: e.target.value })}>
            {lines.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={o.type}>
            <Select value={v.type} onChange={(e) => setV({ ...v, type: e.target.value as PenType })}>
              {PEN_TYPES.map((t) => (
                <option key={t} value={t}>
                  {c.penType[t]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={o.unit}>
            <Select value={v.unit} onChange={(e) => setV({ ...v, unit: e.target.value as "birds" | "eggs" })}>
              <option value="birds">{o.unitBirds}</option>
              <option value="eggs">{o.unitEggs}</option>
            </Select>
          </Field>
        </div>
        <Field label={o.capacity} required>
          <Input inputMode="numeric" value={v.capacity} onChange={(e) => setV({ ...v, capacity: e.target.value.replace(/\D/g, "") })} />
        </Field>
        <Field label={o.equipment} hint={o.equipmentHint}>
          <Input value={v.equipment} onChange={(e) => setV({ ...v, equipment: e.target.value })} />
        </Field>
        {pen?.id && (
          <>
            <Field label={o.state}>
              <Select value={v.state} onChange={(e) => setV({ ...v, state: e.target.value as PenState })}>
                {PEN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {c.penState[s]}
                  </option>
                ))}
              </Select>
            </Field>
            {stateChanged && (
              <Field label={o.reason} required hint={o.reasonHint}>
                <Textarea value={v.reason} onChange={(e) => setV({ ...v, reason: e.target.value })} />
              </Field>
            )}
          </>
        )}
      </div>
    </Drawer>
  );
}

export function SpacesView() {
  const { m, f } = useT(owner);
  const o = m.spaces;
  const c = useT(common).m;
  const params = useSearchParams();
  const { run } = useCommand();
  const [lineEdit, setLineEdit] = useState<Partial<Line> | null>(null);
  const [penEdit, setPenEdit] = useState<(Partial<Pen> & { lineId: string }) | null>(null);
  const [archive, setArchive] = useState<Line | null>(null);
  const data = useOrganizationData((db, s) => {
    const lines = db.lines.filter((l) => l.organizationId === s.organizationId && !l.archived);
    const pens = db.pens.filter((p) => p.organizationId === s.organizationId);
    const batches = db.batches.filter((b) => b.organizationId === s.organizationId && b.state !== "closed");
    const categories = db.categories.filter((x) => x.organizationId === s.organizationId);
    return { lines, pens, batches, check: setupChecklist(db.lines.filter((l) => l.organizationId === s.organizationId), pens, categories) };
  });
  if (!data) return <PageSkeleton />;
  const { lines, pens, batches, check } = data;
  const checks = [
    { ok: check.hasLine, label: o.checkLine },
    { ok: check.hasPen, label: o.checkPen },
    { ok: check.categoriesOk, label: o.checkCategory },
  ];
  return (
    <div>
      <PageHeader
        title={o.title}
        description={o.lead}
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setLineEdit({})}>
            {o.newLine}
          </Button>
        }
      />
      {params.get("bienvenue") && (
        <p className="mb-5 flex items-start gap-2 rounded-md bg-tertiary-container px-4 py-3 text-body-md text-on-tertiary-container">
          <Sparkles className="mt-0.5 size-4 shrink-0" /> {o.welcome}
        </p>
      )}
      <Card className="mb-6 flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="font-serif text-headline-sm">{o.checklist}</p>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {checks.map((x) => (
              <li key={x.label} className={cn("flex items-center gap-2 text-body-md", x.ok ? "text-success" : "text-on-surface-variant")}>
                {x.ok ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />} {x.label}
              </li>
            ))}
          </ul>
          {check.missingCategoryFor.length > 0 && <p className="mt-2 text-body-sm text-warning">{f(o.missingCategory, { v: check.missingCategoryFor.map((v) => c.vocation[v]).join(", ") })}</p>}
        </div>
        {!check.categoriesOk && (
          <Button href="/proprietaire/referentiels" variant="secondary">
            {o.goReferentials}
          </Button>
        )}
      </Card>
      {lines.length === 0 ? (
        <EmptyState
          title={o.noLines}
          body={o.noLinesHint}
          action={
            <Button icon={<Plus className="size-4" />} onClick={() => setLineEdit({})}>
              {o.newLine}
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {lines.map((line) => {
            const lp = pens.filter((p) => p.lineId === line.id);
            return (
              <section key={line.id} aria-labelledby={`line-${line.id}`}>
                <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b border-outline-variant pb-3">
                  <div>
                    <h2 id={`line-${line.id}`} className="font-serif text-headline-md">
                      {line.name}
                    </h2>
                    <p className="text-body-md text-on-surface-variant">
                      {c.vocation[line.vocation]} · {f(o.pens, { n: lp.length })}
                      {line.description && ` · ${line.description}`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button size="sm" variant="tonal" icon={<Plus className="size-4" />} onClick={() => setPenEdit({ lineId: line.id })}>
                      {o.addPen}
                    </Button>
                    <IconButton label={o.editLine} onClick={() => setLineEdit(line)}>
                      <Pencil className="size-4" />
                    </IconButton>
                    <IconButton label={o.archiveLine} onClick={() => setArchive(line)}>
                      <Archive className="size-4" />
                    </IconButton>
                  </div>
                </div>
                {lp.length === 0 ? (
                  <p className="rounded-md border border-dashed border-outline-variant px-4 py-6 text-center text-body-md text-on-surface-variant">{o.noPens}</p>
                ) : (
                  <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {lp.map((pen) => {
                      const occ = penOccupancy(pen, batches);
                      const hosted = batches.filter((b) => b.penId === pen.id);
                      return (
                        <li key={pen.id}>
                          <Card className="flex h-full flex-col p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-serif text-headline-sm">{pen.name}</p>
                                <p className="text-body-sm text-on-surface-variant">{c.penType[pen.type]}</p>
                              </div>
                              <PenStatePill state={pen.state} />
                            </div>
                            <div className="mt-4">
                              <OccupancyBar value={occ} capacity={pen.capacity} label={f(o.available, { n: Math.max(0, pen.capacity - occ).toLocaleString("fr-FR") })} />
                            </div>
                            <div className="mt-4 flex-1">
                              <p className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{o.hosted}</p>
                              <div className="mt-1.5 flex flex-wrap gap-1.5">
                                {hosted.length === 0 ? (
                                  <span className="text-body-sm text-on-surface-variant">—</span>
                                ) : (
                                  hosted.map((b) => (
                                    <Link key={b.id} href={`/proprietaire/lots/${b.id}`} className="rounded bg-surface-high px-2 py-1 font-mono text-label-sm hover:bg-surface-highest">
                                      {b.code}
                                    </Link>
                                  ))
                                )}
                              </div>
                              {pen.equipment.length > 0 && <p className="mt-3 text-body-sm text-on-surface-variant">{pen.equipment.join(" · ")}</p>}
                            </div>
                            <Button size="sm" variant="ghost" className="mt-3 self-start" icon={<Pencil className="size-3.5" />} onClick={() => setPenEdit(pen)}>
                              {c.actions.edit}
                            </Button>
                          </Card>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
      {lineEdit && <LineDrawer key={lineEdit.id ?? "new"} line={lineEdit} onClose={() => setLineEdit(null)} />}
      {penEdit && <PenDrawer key={penEdit.id ?? "new" + penEdit.lineId} pen={penEdit} lines={lines} onClose={() => setPenEdit(null)} />}
      <Modal
        open={!!archive}
        onClose={() => setArchive(null)}
        title={o.archiveLine}
        footer={
          <>
            <Button variant="secondary" onClick={() => setArchive(null)}>
              {c.actions.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                const a = archive!;
                const r = await run({ type: "line.save", payload: { id: a.id, name: a.name, vocation: a.vocation, description: a.description, archived: true } }, { success: o.saved });
                if (r.ok || r.error) setArchive(null);
              }}
            >
              {c.actions.archive}
            </Button>
          </>
        }
      >
        <p className="text-body-lg">{archive && f(o.archiveConfirm, { name: archive.name })}</p>
      </Modal>
    </div>
  );
}
