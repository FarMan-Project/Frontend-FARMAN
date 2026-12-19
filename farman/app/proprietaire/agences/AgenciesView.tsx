"use client";

import { useState } from "react";
import { Ban, Building2, LocateFixed, Lock, Pencil, Plus, RotateCcw, UserRoundCog, Warehouse } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { ConfirmWithReason, Drawer, Modal } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill, type Tone } from "@/components/ui/StatusPill";
import { useT } from "@/lib/i18n/provider";
import { org } from "@/lib/i18n/messages/organization";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { pensOf } from "@/lib/domain/spaces";
import { CITIES, REGIONS, citiesOfRegion, findCity, type RegionCode } from "@/lib/geo/localities";
import { formatDate, todayISO } from "@/lib/format";
import type { Agency, AgencyStatus } from "@/lib/domain/types";
import type { AgencyPayload } from "@/lib/mock/commands";

const STATUS_TONE: Record<AgencyStatus, Tone> = { active: "success", suspended: "warning", closed: "neutral" };
type Action = "suspend" | "activate" | "close";

function AgencyDrawer({ agency, onClose }: { agency: Partial<Agency>; onClose: () => void }) {
  const { m, lang } = useT(org);
  const a = m.agencies;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const city = agency.cityId ? findCity(agency.cityId) : CITIES.find((x) => x.name === agency.city);
  const [v, setV] = useState({
    code: agency.code ?? "",
    name: agency.name ?? "",
    region: (city?.regionCode ?? "") as RegionCode | "",
    cityId: city?.id ?? "",
    latitude: agency.latitude !== undefined ? String(agency.latitude) : "",
    longitude: agency.longitude !== undefined ? String(agency.longitude) : "",
    phone: agency.phone ?? "",
    whatsapp: agency.whatsapp ?? "",
    agencyType: agency.agencyType ?? "site",
    isPublic: agency.isPublic ?? true,
  });
  const [locating, setLocating] = useState(false);
  const [locateErr, setLocateErr] = useState(false);
  // Le centre de la ville choisie sert de position par défaut tant qu'aucune n'est saisie.
  const pickCity = (cityId: string) => {
    const x = findCity(cityId);
    setV({ ...v, cityId, latitude: x ? String(x.lat) : v.latitude, longitude: x ? String(x.lng) : v.longitude });
  };
  const locate = () => {
    setLocateErr(false);
    if (!navigator.geolocation) return setLocateErr(true);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setV((cur) => ({ ...cur, latitude: pos.coords.latitude.toFixed(5), longitude: pos.coords.longitude.toFixed(5) }));
      },
      () => {
        setLocating(false);
        setLocateErr(true);
      },
      { timeout: 10000 },
    );
  };
  const num = (s: string) => (s.trim() === "" ? undefined : Number(s.replace(",", ".")));
  const save = async () => {
    const payload: AgencyPayload = {
      id: agency.id,
      code: v.code,
      name: v.name,
      cityId: v.cityId,
      latitude: num(v.latitude),
      longitude: num(v.longitude),
      phone: v.phone,
      whatsapp: v.whatsapp,
      agencyType: v.agencyType,
      isPublic: v.isPublic,
    };
    const r = await run({ type: "agency.save", payload }, { success: a.saved });
    if (r.ok) onClose();
  };
  return (
    <Drawer
      open
      onClose={onClose}
      title={agency.id ? a.edit : a.add}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button loading={busy} disabled={!v.code.trim() || !v.name.trim() || !v.cityId} onClick={save}>
            {c.actions.save}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={a.code} required hint={a.codeHint}>
            <Input value={v.code} onChange={(e) => setV({ ...v, code: e.target.value.toUpperCase() })} className="font-mono" />
          </Field>
          <Field label={a.type} hint={a.typeHint}>
            <Select value={v.agencyType} onChange={(e) => setV({ ...v, agencyType: e.target.value as "site" | "depot" })} disabled={agency.isHeadquarter}>
              <option value="site">{a.types.site}</option>
              <option value="depot">{a.types.depot}</option>
            </Select>
          </Field>
        </div>
        <Field label={a.name} required>
          <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={a.region} required>
            <Select value={v.region} onChange={(e) => setV({ ...v, region: e.target.value as RegionCode, cityId: "" })}>
              <option value="">{a.choose}</option>
              {REGIONS.map((g) => (
                <option key={g.code} value={g.code}>
                  {g.name[lang]}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={a.city} required>
            <Select value={v.cityId} onChange={(e) => pickCity(e.target.value)} disabled={!v.region}>
              <option value="">{v.region ? a.choose : a.cityFirst}</option>
              {v.region &&
                citiesOfRegion(v.region).map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
            </Select>
          </Field>
        </div>
        <fieldset className="space-y-3">
          <legend className="text-label-md font-semibold">{a.position}</legend>
          <p className="text-body-sm text-on-surface-variant">{a.positionHint}</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={a.latitude}>
              <Input inputMode="decimal" value={v.latitude} onChange={(e) => setV({ ...v, latitude: e.target.value })} className="font-mono" />
            </Field>
            <Field label={a.longitude}>
              <Input inputMode="decimal" value={v.longitude} onChange={(e) => setV({ ...v, longitude: e.target.value })} className="font-mono" />
            </Field>
          </div>
          <Button variant="secondary" size="sm" loading={locating} icon={<LocateFixed className="size-4" />} onClick={locate}>
            {locating ? a.locating : a.locate}
          </Button>
          {locateErr && <p className="text-body-sm text-warning">{a.locateFailed}</p>}
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={a.phone}>
            <Input type="tel" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} />
          </Field>
          <Field label={a.whatsapp}>
            <Input type="tel" value={v.whatsapp} onChange={(e) => setV({ ...v, whatsapp: e.target.value })} />
          </Field>
        </div>
        <Checkbox label={a.isPublic} description={a.isPublicHint} checked={v.isPublic} onChange={(x) => setV({ ...v, isPublic: x })} />
      </div>
    </Drawer>
  );
}

function AppointModal({ agency, managers, current, onClose }: { agency: Agency; managers: { id: string; name: string }[]; current?: string; onClose: () => void }) {
  const { m, f } = useT(org);
  const a = m.agencies;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [userId, setUserId] = useState(current && !current.startsWith("pending:") ? current : "");
  const [validFrom, setValidFrom] = useState(todayISO());
  return (
    <Modal
      open
      onClose={onClose}
      title={f(a.appointTitle, { name: agency.name })}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              const r = await run({ type: "responsibility.set", payload: { agencyId: agency.id, userId: userId || null, validFrom } }, { success: a.appointed });
              if (r.ok) onClose();
            }}
          >
            {c.actions.save}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-body-lg">{a.appointBody}</p>
        <Field label={a.manager} hint={a.appointHint}>
          <Select value={userId} onChange={(e) => setUserId(e.target.value)}>
            <option value="">{a.appointNone}</option>
            {managers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={a.validFrom}>
          <Input type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} className="sm:max-w-xs" />
        </Field>
      </div>
    </Modal>
  );
}

export function AgenciesView() {
  const { m, f } = useT(org);
  const a = m.agencies;
  const c = useT(common).m;
  const { run } = useCommand();
  const [edit, setEdit] = useState<Partial<Agency> | null>(null);
  const [appoint, setAppoint] = useState<Agency | null>(null);
  const [action, setAction] = useState<{ agency: Agency; action: Action } | null>(null);
  const data = useScopedData((db, s) => {
    const today = todayISO();
    const pens = pensOf(db, s.organizationId).filter((p) => p.active);
    const rows = db.agencies
      .filter((x) => x.organizationId === s.organizationId)
      .sort((x, y) => Number(y.isHeadquarter) - Number(x.isHeadquarter) || Number(x.status === "closed") - Number(y.status === "closed") || x.name.localeCompare(y.name, "fr"))
      .map((agency) => {
        const resp = db.responsibilities.find((r) => r.agencyId === agency.id && r.validFrom <= today && (!r.validTo || r.validTo >= today)) ?? db.responsibilities.find((r) => r.agencyId === agency.id && !r.validTo);
        let manager: string | undefined;
        if (resp?.userId.startsWith("pending:")) {
          const inv = db.invitations.find((i) => i.token === resp.userId.slice(8));
          manager = f(a.invited, { contact: inv?.contact ?? "—" });
        } else if (resp) manager = db.users.find((u) => u.id === resp.userId)?.name;
        return {
          agency,
          responsibility: resp,
          manager,
          since: resp?.validFrom,
          pens: pens.filter((p) => p.agencyId === agency.id).length,
          staff: db.staff.filter((x) => x.active && x.agencyId === agency.id && (!x.endDate || x.endDate >= today)).length,
        };
      });
    const managers = db.memberships
      .filter((x) => x.organizationId === s.organizationId && x.active && x.role === "agency_manager")
      .map((x) => ({ id: x.userId, name: db.users.find((u) => u.id === x.userId)?.name ?? "—" }))
      .sort((x, y) => x.name.localeCompare(y.name, "fr"));
    return { rows, managers };
  });
  if (!data) return <PageSkeleton />;

  const titles: Record<Action, { title: string; body: string; label: string; danger: boolean; optional: boolean }> = {
    suspend: { title: a.suspendTitle, body: a.suspendBody, label: a.suspend, danger: true, optional: false },
    activate: { title: a.activateTitle, body: a.activateBody, label: a.activate, danger: false, optional: true },
    close: { title: a.closeTitle, body: a.closeBody, label: a.close, danger: true, optional: false },
  };
  const current = action ? titles[action.action] : null;

  return (
    <div>
      <PageHeader
        title={a.title}
        description={a.lead}
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEdit({})}>
            {a.add}
          </Button>
        }
      />
      {data.rows.length === 0 ? (
        <EmptyState title={a.empty} />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {data.rows.map(({ agency, manager, since, pens, staff, responsibility }) => {
            const closed = agency.status === "closed";
            return (
              <li key={agency.id}>
                <Card className="flex h-full flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded bg-tertiary-container text-on-tertiary-container">
                      {agency.agencyType === "depot" ? <Warehouse className="size-5" /> : <Building2 className="size-5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-serif text-headline-sm">{agency.name}</p>
                      <p className="text-body-md text-on-surface-variant">
                        <span className="font-mono">{agency.code}</span> · {agency.city} · {a.types[agency.agencyType]}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <StatusPill tone={STATUS_TONE[agency.status]}>{a.status[agency.status]}</StatusPill>
                      {agency.isHeadquarter && <StatusPill tone="info">{a.headquarter}</StatusPill>}
                    </div>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-body-md">
                    <dt className="text-on-surface-variant">{a.manager}</dt>
                    <dd className="font-semibold">
                      {manager ?? <span className="font-normal text-on-surface-variant">{a.noManager}</span>}
                      {manager && since && !responsibility?.userId.startsWith("pending:") && <span className="block text-body-sm font-normal text-on-surface-variant">{formatDate(since)}</span>}
                    </dd>
                    <dt className="text-on-surface-variant">{a.contents}</dt>
                    <dd>
                      {f(a.pens, { n: pens })} · {f(a.staff, { n: staff })}
                    </dd>
                    {agency.phone && (
                      <>
                        <dt className="text-on-surface-variant">{a.phone}</dt>
                        <dd className="font-mono">{agency.phone}</dd>
                      </>
                    )}
                  </dl>
                  {!closed && (
                    <div className="mt-4 flex flex-wrap gap-1 border-t border-outline-variant pt-3">
                      <Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} onClick={() => setEdit(agency)}>
                        {c.actions.edit}
                      </Button>
                      {agency.status === "active" && (
                        <Button size="sm" variant="ghost" icon={<UserRoundCog className="size-4" />} onClick={() => setAppoint(agency)}>
                          {a.appoint}
                        </Button>
                      )}
                      {!agency.isHeadquarter && agency.status === "active" && (
                        <Button size="sm" variant="ghost" icon={<Ban className="size-4" />} onClick={() => setAction({ agency, action: "suspend" })}>
                          {a.suspend}
                        </Button>
                      )}
                      {agency.status === "suspended" && (
                        <Button size="sm" variant="ghost" icon={<RotateCcw className="size-4" />} onClick={() => setAction({ agency, action: "activate" })}>
                          {a.activate}
                        </Button>
                      )}
                      {!agency.isHeadquarter && (
                        <Button size="sm" variant="ghost" className="ml-auto text-error" icon={<Lock className="size-4" />} onClick={() => setAction({ agency, action: "close" })}>
                          {a.close}
                        </Button>
                      )}
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      {edit && <AgencyDrawer key={edit.id ?? "new"} agency={edit} onClose={() => setEdit(null)} />}
      {appoint && (
        <AppointModal
          agency={appoint}
          managers={data.managers}
          current={data.rows.find((r) => r.agency.id === appoint.id)?.responsibility?.userId}
          onClose={() => setAppoint(null)}
        />
      )}
      <ConfirmWithReason
        open={!!action}
        onClose={() => setAction(null)}
        danger={current?.danger}
        reasonOptional={current?.optional}
        title={action && current ? f(current.title, { name: action.agency.name }) : ""}
        body={current?.body ?? ""}
        reasonLabel={a.reason}
        confirmLabel={current?.label ?? ""}
        onConfirm={async (reason) => {
          if (!action) return;
          const payload = { agencyId: action.agency.id, reason };
          const command = action.action === "suspend" ? ({ type: "agency.suspend", payload } as const) : action.action === "activate" ? ({ type: "agency.activate", payload } as const) : ({ type: "agency.close", payload } as const);
          await run(command, { success: a.done });
        }}
      />
    </div>
  );
}
