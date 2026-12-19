"use client";

import Link from "next/link";
import { useState } from "react";
import { Archive, ArchiveRestore, Building2, Pencil, Plus, Rows3, Warehouse } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, IconButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Drawer, Modal } from "@/components/ui/Overlay";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { OccupancyBar } from "@/components/data/Charts";
import { useT } from "@/lib/i18n/provider";
import { org } from "@/lib/i18n/messages/organization";
import { owner } from "@/lib/i18n/messages/owner";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { useSession } from "@/lib/session";
import { penOccupancy } from "@/lib/domain/rules";
import { descendantsOf, isPen, profileIdOf } from "@/lib/domain/spaces";
import type { SpacePayload } from "@/lib/mock/commands";
import type { PenState, PenType, PhysicalSpace } from "@/lib/domain/types";
import { spaceTermOf, textIn, type BreedingProfile } from "@/lib/domain/profiles";

const PEN_TYPES: PenType[] = ["closed", "open", "brooder", "incubator"];
const PEN_STATES: PenState[] = ["active", "sanitary_break", "out_of_service"];
type Kind = PhysicalSpace["spaceType"];

export function PenStatePill({ state }: { state: PenState }) {
  const { m } = useT(common);
  return <StatusPill tone={state === "active" ? "success" : state === "sanitary_break" ? "warning" : "neutral"}>{m.penState[state]}</StatusPill>;
}

/** Charge utile complète d'un espace existant, pour l'archiver ou le réactiver sans rien perdre. */
function payloadOf(s: PhysicalSpace, over: Partial<SpacePayload> = {}): SpacePayload {
  return {
    id: s.id,
    parentSpaceId: s.parentSpaceId,
    spaceType: s.spaceType,
    name: s.name,
    description: s.description,
    profileId: s.profileId,
    active: s.active,
    pen: isPen(s) ? { type: s.type, capacity: s.capacity, unit: s.unit, equipment: s.equipment, state: s.state, version: s.version } : undefined,
    ...over,
  };
}

/** Ce qu'on peut ranger dans un espace : à la racine, bâtiment ou ligne ; dans un bâtiment, ligne ou enclos ; dans une ligne, des enclos. */
const childKinds = (parent: Kind | null, depot: boolean): Kind[] => {
  const kinds: Kind[] = parent === null ? ["building", "line"] : parent === "building" ? ["line", "pen"] : parent === "line" ? ["pen"] : [];
  return depot ? kinds.filter((k) => k !== "pen") : kinds;
};

interface Draft {
  space?: PhysicalSpace;
  parentSpaceId?: string;
  spaceType: Kind;
}

function SpaceDrawer({ draft, agencyId, spaces, profiles, onClose }: { draft: Draft; agencyId: string; spaces: PhysicalSpace[]; profiles: BreedingProfile[]; onClose: () => void }) {
  const { m, f, lang } = useT(org);
  const t = m.tree;
  const o = useT(owner).m.spaces;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const s = draft.space;
  const pen = s && isPen(s) ? s : undefined;
  const [v, setV] = useState({
    parentSpaceId: s?.parentSpaceId ?? draft.parentSpaceId ?? "",
    name: s?.name ?? "",
    description: s?.description ?? "",
    profileId: s?.profileId ?? "",
    type: (pen?.type ?? "closed") as PenType,
    capacity: pen ? String(pen.capacity) : "",
    unit: (pen?.unit ?? "birds") as "birds" | "eggs",
    equipment: (pen?.equipment ?? []).join(", "),
    state: (pen?.state ?? "active") as PenState,
    reason: "",
  });
  const kind = draft.spaceType;
  // Parents possibles : les regroupements actifs de l'agence, sauf l'espace lui-même et sa descendance (pas de cycle).
  const banned = new Set(s ? [s.id, ...descendantsOf({ spaces }, s.id).map((d) => d.id)] : []);
  const parents = spaces.filter((x) => !isPen(x) && x.active && !banned.has(x.id) && (kind === "pen" || x.spaceType === "building"));
  const parent = spaces.find((x) => x.id === v.parentSpaceId);
  const inheritedId = parent ? profileIdOf({ spaces }, parent) : undefined;
  const nameOf = (id: string) => {
    const x = profiles.find((p) => p.id === id);
    return x ? textIn(x.name, lang) : "—";
  };
  const inherited = inheritedId ? nameOf(inheritedId) : undefined;
  // Profils proposés : ceux activés, plus celui déjà posé sur l'espace.
  const choices = profiles.filter((p) => p.enabled || p.id === s?.profileId);
  const stateChanged = !!pen && v.state !== pen.state;

  const save = async () => {
    const payload: SpacePayload = {
      id: s?.id,
      agencyId,
      parentSpaceId: v.parentSpaceId || undefined,
      spaceType: kind,
      name: v.name,
      description: v.description,
      profileId: v.profileId || undefined,
      active: s?.active,
      pen:
        kind === "pen"
          ? {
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
            }
          : undefined,
    };
    const r = await run({ type: "space.save", payload }, { success: t.saved });
    if (r.ok) onClose();
  };

  return (
    <Drawer
      open
      onClose={onClose}
      title={s ? t.editSpace : `${t.newSpace} · ${t.kinds[kind]}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button loading={busy} onClick={save}>
            {c.actions.save}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label={t.name} required>
          <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
        <Field label={t.parent}>
          <Select value={v.parentSpaceId} onChange={(e) => setV({ ...v, parentSpaceId: e.target.value })}>
            {kind !== "pen" && <option value="">{t.root}</option>}
            {kind === "pen" && !v.parentSpaceId && <option value="">{t.root}</option>}
            {parents.map((x) => (
              <option key={x.id} value={x.id}>
                {"— ".repeat(x.levelNumber)}
                {x.name} ({t.kinds[x.spaceType]})
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t.profile} required={kind === "line"} hint={inherited && !v.profileId ? f(t.inherit, { v: inherited }) : undefined}>
          <Select value={v.profileId} onChange={(e) => setV({ ...v, profileId: e.target.value })}>
            {kind !== "line" && <option value="">{inherited ? f(t.inherit, { v: inherited }) : t.noProfile}</option>}
            {kind === "line" && !v.profileId && <option value="">{t.noProfile}</option>}
            {choices.map((x) => (
              <option key={x.id} value={x.id}>
                {textIn(x.name, lang)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t.description}>
          <Textarea value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} />
        </Field>
        {kind === "pen" && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={o.type}>
                <Select value={v.type} onChange={(e) => setV({ ...v, type: e.target.value as PenType })}>
                  {PEN_TYPES.map((x) => (
                    <option key={x} value={x}>
                      {c.penType[x]}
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
            {pen && (
              <>
                <Field label={o.state}>
                  <Select value={v.state} onChange={(e) => setV({ ...v, state: e.target.value as PenState })}>
                    {PEN_STATES.map((x) => (
                      <option key={x} value={x}>
                        {c.penState[x]}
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
          </>
        )}
      </div>
    </Drawer>
  );
}

/**
 * Éditeur de l'arbre des espaces d'une agence (3.4, D12) : le business owner dans toutes les agences,
 * le responsable dans celles qu'il dirige. Le serveur simulé refait chaque contrôle.
 */
export function SpaceTree({ lotHref }: { lotHref: string }) {
  const { m, f, lang } = useT(org);
  const t = m.tree;
  const o = useT(owner).m.spaces;
  const c = useT(common).m;
  const { ctx } = useSession();
  const { run } = useCommand();
  const [picked, setPicked] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [archive, setArchive] = useState<PhysicalSpace | null>(null);

  const data = useScopedData(
    (db, s) => {
      const agencies = db.agencies
        .filter((a) => s.agencyIds.includes(a.id) && a.status === "active")
        .sort((a, b) => Number(b.isHeadquarter) - Number(a.isHeadquarter) || a.name.localeCompare(b.name, "fr"));
      const agency = agencies.find((a) => a.id === picked) ?? agencies.find((a) => a.id === ctx.agencyId) ?? agencies[0];
      const profiles = db.profiles.filter((x) => x.organizationId === s.organizationId);
      if (!agency) return { agencies, agency: undefined, spaces: [], batches: [], profiles };
      const spaces = db.spaces.filter((x) => x.agencyId === agency.id).sort((a, b) => a.code.localeCompare(b.code));
      const ids = new Set(spaces.map((x) => x.id));
      const batches = db.batches.filter((b) => ids.has(b.penId) && b.state !== "closed");
      return { agencies, agency, spaces, batches, profiles };
    },
    [picked, ctx.agencyId],
  );
  if (!data) return <PageSkeleton />;
  const { agencies, agency, spaces, batches, profiles } = data;
  const profileOf = (x: PhysicalSpace) => profiles.find((p) => p.id === profileIdOf({ spaces }, x));
  if (!agency) return <EmptyState title={t.noAgency} />;
  const depot = agency.agencyType === "depot";
  const visible = spaces.filter((x) => showArchived || x.active);
  const childrenOf = (id: string | undefined) => visible.filter((x) => (x.parentSpaceId ?? undefined) === id);
  const kindIcon = (k: Kind) => (k === "building" ? <Building2 className="size-5" /> : <Rows3 className="size-5" />);

  const addButtons = (parent: PhysicalSpace | null) =>
    childKinds(parent?.spaceType ?? null, depot).map((k) => (
      <Button key={k} size="sm" variant={parent ? "tonal" : "primary"} icon={<Plus className="size-4" />} onClick={() => setDraft({ spaceType: k, parentSpaceId: parent?.id })}>
        {k === "building" ? t.addBuilding : k === "line" ? t.addLine : t.addPen}
      </Button>
    ));

  const archiveButton = (x: PhysicalSpace) =>
    x.active ? (
      <IconButton label={t.archive} onClick={() => setArchive(x)}>
        <Archive className="size-4" />
      </IconButton>
    ) : (
      <IconButton label={t.restore} onClick={() => void run({ type: "space.save", payload: payloadOf(x, { active: true }) }, { success: t.saved })}>
        <ArchiveRestore className="size-4" />
      </IconButton>
    );

  const penCard = (pen: PhysicalSpace) => {
    if (!isPen(pen)) return null;
    const occ = penOccupancy(pen, batches);
    const hosted = batches.filter((b) => b.penId === pen.id);
    return (
      <li key={pen.id}>
        <Card className={cn("flex h-full flex-col p-4", !pen.active && "opacity-60")}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="font-serif text-headline-sm">{pen.name}</p>
              <p className="text-body-sm text-on-surface-variant">
                {spaceTermOf(profileOf(pen), lang, t.kinds.pen)} · <span className="font-mono">{pen.code}</span> · {c.penType[pen.type]}
              </p>
            </div>
            {pen.active ? <PenStatePill state={pen.state} /> : <StatusPill tone="neutral">{t.archived}</StatusPill>}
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
                  <Link key={b.id} href={`${lotHref}/${b.id}`} className="rounded bg-surface-high px-2 py-1 font-mono text-label-sm hover:bg-surface-highest">
                    {b.code}
                  </Link>
                ))
              )}
            </div>
            {pen.equipment.length > 0 && <p className="mt-3 text-body-sm text-on-surface-variant">{pen.equipment.join(" · ")}</p>}
          </div>
          <div className="mt-3 flex items-center gap-1">
            <Button size="sm" variant="ghost" icon={<Pencil className="size-3.5" />} onClick={() => setDraft({ space: pen, spaceType: "pen" })}>
              {c.actions.edit}
            </Button>
            <span className="ml-auto">{archiveButton(pen)}</span>
          </div>
        </Card>
      </li>
    );
  };

  const groupNode = (g: PhysicalSpace) => {
    const kids = childrenOf(g.id);
    const groups = kids.filter((x) => !isPen(x));
    const pens = kids.filter(isPen);
    const prof = profileOf(g);
    return (
      <section key={g.id} aria-labelledby={`space-${g.id}`} className={cn(!g.active && "opacity-60")}>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3 border-b border-outline-variant pb-3">
          <div className="flex items-start gap-3">
            <span className="mt-1 flex size-9 shrink-0 items-center justify-center rounded bg-tertiary-container text-on-tertiary-container">{kindIcon(g.spaceType)}</span>
            <div>
              <h3 id={`space-${g.id}`} className="font-serif text-headline-md">
                {g.name}
              </h3>
              <p className="text-body-md text-on-surface-variant">
                {t.kinds[g.spaceType]} · <span className="font-mono">{g.code}</span>
                {prof && ` · ${g.profileId ? textIn(prof.name, lang) : f(t.inherit, { v: textIn(prof.name, lang) })}`}
                {pens.length > 0 && ` · ${f(o.pens, { n: pens.length })}`}
                {g.description && ` · ${g.description}`}
                {!g.active && ` · ${t.archived}`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {g.active && addButtons(g)}
            <IconButton label={t.editSpace} onClick={() => setDraft({ space: g, spaceType: g.spaceType })}>
              <Pencil className="size-4" />
            </IconButton>
            {archiveButton(g)}
          </div>
        </div>
        {kids.length === 0 ? (
          <p className="rounded-md border border-dashed border-outline-variant px-4 py-5 text-center text-body-md text-on-surface-variant">{t.emptyGroup}</p>
        ) : (
          <div className="space-y-6">
            {pens.length > 0 && <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{pens.map(penCard)}</ul>}
            {groups.length > 0 && <div className="space-y-6 border-l-2 border-outline-variant pl-4 sm:pl-6">{groups.map(groupNode)}</div>}
          </div>
        )}
      </section>
    );
  };

  const roots = childrenOf(undefined);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end gap-3">
        {agencies.length > 1 && (
          <Field label={t.agency} className="min-w-64">
            <Select value={agency.id} onChange={(e) => setPicked(e.target.value)}>
              {agencies.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} · {m.agencies.types[a.agencyType]}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <div className="flex flex-1 flex-wrap justify-end gap-2">{addButtons(null)}</div>
      </div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Checkbox label={t.showArchived} checked={showArchived} onChange={setShowArchived} />
        {depot && (
          <p className="flex items-center gap-2 text-body-md text-on-surface-variant">
            <Warehouse className="size-4" /> {t.depot}
          </p>
        )}
      </div>
      {roots.length === 0 ? (
        <EmptyState title={t.empty} body={t.emptyHint} />
      ) : (
        <div className="space-y-10">
          {roots.filter(isPen).length > 0 && <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{roots.filter(isPen).map(penCard)}</ul>}
          {roots.filter((x) => !isPen(x)).map(groupNode)}
        </div>
      )}
      {draft && <SpaceDrawer key={draft.space?.id ?? `new-${draft.spaceType}-${draft.parentSpaceId ?? "root"}`} draft={draft} agencyId={agency.id} spaces={spaces} profiles={profiles} onClose={() => setDraft(null)} />}
      <Modal
        open={!!archive}
        onClose={() => setArchive(null)}
        title={archive ? f(t.archiveTitle, { name: archive.name }) : ""}
        footer={
          <>
            <Button variant="secondary" onClick={() => setArchive(null)}>
              {c.actions.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                const r = await run({ type: "space.save", payload: payloadOf(archive!, { active: false }) }, { success: t.saved });
                if (r.ok) setArchive(null);
              }}
            >
              {t.archive}
            </Button>
          </>
        }
      >
        <p className="text-body-lg">{t.archiveBody}</p>
      </Modal>
    </div>
  );
}
