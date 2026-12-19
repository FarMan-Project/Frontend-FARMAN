"use client";

import { useState } from "react";
import { Check, Pencil, Plus, UserPlus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Checkbox, Field, Input, Select } from "@/components/ui/Field";
import { ConfirmWithReason, Drawer, Modal } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { Tabs } from "@/components/ui/Tabs";
import { Amount } from "@/components/data/Amount";
import { StaffRequestStatus, usePeriod } from "@/components/staff/StaffRequestCard";
import { useT } from "@/lib/i18n/provider";
import { org } from "@/lib/i18n/messages/organization";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { useUrlFilters } from "@/lib/useUrlFilters";
import { formatDate, formatMoney, todayISO } from "@/lib/format";
import type { StaffMember, StaffRequest } from "@/lib/domain/types";

function StaffDrawer({ staff, onClose }: { staff: Partial<StaffMember>; onClose: () => void }) {
  const { m } = useT(org);
  const s = m.staff;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [v, setV] = useState({ name: staff.name ?? "", jobTitle: staff.jobTitle ?? "", monthlyCost: staff.monthlyCost !== undefined ? String(staff.monthlyCost) : "", active: staff.active ?? true });
  return (
    <Drawer
      open
      onClose={onClose}
      title={staff.id ? s.edit : s.add}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              const r = await run({ type: "staff.save", payload: { id: staff.id, name: v.name, jobTitle: v.jobTitle, monthlyCost: Number(v.monthlyCost || "0"), active: v.active } }, { success: s.saved });
              if (r.ok) onClose();
            }}
          >
            {c.actions.save}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label={s.name} required>
          <Input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        </Field>
        <Field label={s.jobTitle} required hint={s.jobTitleHint}>
          <Input value={v.jobTitle} onChange={(e) => setV({ ...v, jobTitle: e.target.value })} />
        </Field>
        <Field label={s.monthlyCost} required>
          <Input inputMode="numeric" value={v.monthlyCost} onChange={(e) => setV({ ...v, monthlyCost: e.target.value.replace(/\D/g, "") })} className="font-mono sm:max-w-xs" />
        </Field>
        {staff.id && <Checkbox label={s.active} checked={v.active} onChange={(x) => setV({ ...v, active: x })} />}
      </div>
    </Drawer>
  );
}

function AssignModal({ staff, agencies, onClose }: { staff: StaffMember; agencies: { id: string; name: string }[]; onClose: () => void }) {
  const { m, f } = useT(org);
  const s = m.staff;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [v, setV] = useState({ agencyId: staff.agencyId ?? "", startDate: staff.startDate ?? todayISO(), endDate: staff.endDate ?? "" });
  return (
    <Modal
      open
      onClose={onClose}
      title={f(s.assignTitle, { name: staff.name })}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button
            loading={busy}
            onClick={async () => {
              const r = await run({ type: "staff.assign", payload: { staffId: staff.id, agencyId: v.agencyId || null, startDate: v.startDate, endDate: v.endDate || undefined } }, { success: s.assigned });
              if (r.ok) onClose();
            }}
          >
            {c.actions.save}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label={s.agency}>
          <Select value={v.agencyId} onChange={(e) => setV({ ...v, agencyId: e.target.value })}>
            <option value="">{s.unassigned}</option>
            {agencies.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
        </Field>
        {v.agencyId && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={s.startDate} required>
              <Input type="date" value={v.startDate} onChange={(e) => setV({ ...v, startDate: e.target.value })} />
            </Field>
            <Field label={s.endDate} hint={s.endHint}>
              <Input type="date" value={v.endDate} min={v.startDate} onChange={(e) => setV({ ...v, endDate: e.target.value })} />
            </Field>
          </div>
        )}
      </div>
    </Modal>
  );
}

function AcceptModal({ request, agencyName, people, onClose }: { request: StaffRequest; agencyName: string; people: { s: StaffMember; agency?: string }[]; onClose: () => void }) {
  const { m, f } = useT(org);
  const r = m.requests;
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) => setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= request.count ? cur : [...cur, id]));
  return (
    <Modal
      open
      size="lg"
      onClose={onClose}
      title={r.acceptTitle}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button
            loading={busy}
            disabled={picked.length === 0}
            onClick={async () => {
              const res = await run({ type: "staffRequest.accept", payload: { requestId: request.id, staffIds: picked } }, { success: r.accepted });
              if (res.ok) onClose();
            }}
          >
            {r.accept} ({picked.length}/{request.count})
          </Button>
        </>
      }
    >
      <p className="text-body-lg">{f(r.acceptBody, { n: request.count, agency: agencyName })}</p>
      {people.length === 0 ? (
        <p className="mt-4 text-body-md text-on-surface-variant">{r.acceptNone}</p>
      ) : (
        <ul className="mt-4 divide-y divide-outline-variant rounded-md border border-outline-variant">
          {people.map(({ s, agency }) => {
            const on = picked.includes(s.id);
            return (
              <li key={s.id}>
                <button type="button" aria-pressed={on} onClick={() => toggle(s.id)} className={cn("flex w-full items-center gap-3 px-4 py-3 text-left transition-app hover:bg-surface-low", on && "bg-primary-container/40")}>
                  <span className={cn("flex size-6 items-center justify-center rounded border", on ? "border-primary bg-primary text-on-primary" : "border-outline")}>{on && <Check className="size-4" />}</span>
                  <span className="flex-1">
                    <span className="block font-semibold">{s.name}</span>
                    <span className="block text-body-sm text-on-surface-variant">
                      {s.jobTitle}
                      {agency ? ` · ${f(r.currently, { agency })}` : ""}
                    </span>
                  </span>
                  <Amount value={s.monthlyCost} className="text-body-md" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}

export function StaffView() {
  const { m, f, lang } = useT(org);
  const s = m.staff;
  const r = m.requests;
  const period = usePeriod();
  const { run } = useCommand();
  const [filters, setFilters] = useUrlFilters({ onglet: "personnes", agence: "all" });
  const tab = filters.onglet === "demandes" ? "demandes" : "personnes";
  const [edit, setEdit] = useState<Partial<StaffMember> | null>(null);
  const [assign, setAssign] = useState<StaffMember | null>(null);
  const [accept, setAccept] = useState<StaffRequest | null>(null);
  const [reject, setReject] = useState<StaffRequest | null>(null);

  const data = useScopedData(
    (db, sc) => {
      const today = todayISO();
      const agencies = db.agencies.filter((a) => a.organizationId === sc.organizationId);
      const name = (id?: string) => agencies.find((a) => a.id === id)?.name;
      const current = (x: StaffMember) => !!x.agencyId && (!x.endDate || x.endDate >= today);
      const staff = db.staff
        .filter((x) => x.organizationId === sc.organizationId)
        .filter((x) => filters.agence === "all" || (filters.agence === "none" ? !current(x) : x.agencyId === filters.agence && current(x)))
        .sort((a, b) => Number(b.active) - Number(a.active) || a.name.localeCompare(b.name, "fr"))
        .map((x) => ({ x, agency: current(x) ? name(x.agencyId) : undefined }));
      const payroll = db.staff.filter((x) => x.organizationId === sc.organizationId && x.active && current(x)).reduce((t, x) => t + x.monthlyCost, 0);
      const requests = db.staffRequests
        .filter((x) => x.organizationId === sc.organizationId)
        .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending") || b.createdAt.localeCompare(a.createdAt))
        .map((x) => ({
          x,
          agency: name(x.agencyId) ?? "—",
          author: db.users.find((u) => u.id === x.requestedBy)?.name ?? "—",
          people: x.staffIds.map((id) => db.staff.find((p) => p.id === id)?.name ?? "—"),
        }));
      // Candidats à une demande : le personnel actif, les personnes libres en premier.
      const candidates = db.staff
        .filter((x) => x.organizationId === sc.organizationId && x.active)
        .map((x) => ({ s: x, agency: current(x) ? name(x.agencyId) : undefined }))
        .sort((a, b) => Number(!!a.agency) - Number(!!b.agency) || a.s.name.localeCompare(b.s.name, "fr"));
      return {
        staff,
        payroll,
        requests,
        candidates,
        activeAgencies: agencies.filter((a) => a.status === "active").map((a) => ({ id: a.id, name: a.name })),
        agencies: agencies.map((a) => ({ id: a.id, name: a.name })),
      };
    },
    [filters.agence],
  );
  if (!data) return <PageSkeleton />;
  const pending = data.requests.filter((x) => x.x.status === "pending").length;

  return (
    <div>
      <PageHeader
        title={s.title}
        description={tab === "personnes" ? s.lead : r.leadOwner}
        actions={
          tab === "personnes" ? (
            <Button icon={<Plus className="size-4" />} onClick={() => setEdit({})}>
              {s.add}
            </Button>
          ) : undefined
        }
      />
      <Tabs
        className="mb-6"
        value={tab}
        onChange={(v) => setFilters({ onglet: v })}
        tabs={[
          { value: "personnes", label: s.tabs.people, count: data.staff.length },
          { value: "demandes", label: s.tabs.requests, count: pending },
        ]}
      />
      {tab === "personnes" ? (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Select value={filters.agence} onChange={(e) => setFilters({ agence: e.target.value })} aria-label={s.agency} className="sm:max-w-xs">
              <option value="all">{s.filterAll}</option>
              {data.agencies.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
              <option value="none">{s.unassigned}</option>
            </Select>
            <p className="text-body-md text-on-surface-variant">{f(s.total, { amount: formatMoney(data.payroll, lang) })}</p>
          </div>
          {data.staff.length === 0 ? (
            <EmptyState title={s.empty} />
          ) : (
            <ResponsiveTable
              rows={data.staff}
              rowKey={(x) => x.x.id}
              mobileTitle={(x) => x.x.name}
              columns={[
                {
                  key: "name",
                  header: s.name,
                  mobileHidden: true,
                  cell: ({ x }) => (
                    <span>
                      <span className="block font-semibold">{x.name}</span>
                      {!x.active && <span className="block text-body-sm text-on-surface-variant">{s.inactive}</span>}
                    </span>
                  ),
                },
                { key: "job", header: s.jobTitle, cell: ({ x }) => x.jobTitle },
                { key: "cost", header: s.monthlyCost, cell: ({ x }) => <Amount value={x.monthlyCost} /> },
                { key: "agency", header: s.agency, cell: ({ agency }) => agency ?? <span className="text-on-surface-variant">{s.unassigned}</span> },
                { key: "period", header: s.period, cell: ({ x, agency }) => <span className="text-body-sm">{agency ? period(x.startDate, x.endDate) : "—"}</span> },
                {
                  key: "actions",
                  header: "",
                  cell: ({ x }) => (
                    <div className="flex justify-end gap-1">
                      {x.active && (
                        <Button size="sm" variant="ghost" icon={<UserPlus className="size-4" />} onClick={() => setAssign(x)}>
                          {s.assign}
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" icon={<Pencil className="size-4" />} onClick={() => setEdit(x)}>
                        {s.edit}
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </>
      ) : data.requests.length === 0 ? (
        <EmptyState title={r.empty} />
      ) : (
        <ul className="space-y-4">
          {data.requests.map(({ x, agency, author, people }) => (
            <li key={x.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-headline-sm">{f(r.summary, { count: x.count, job: x.jobTitle, agency })}</p>
                    <p className="text-body-md text-on-surface-variant">
                      {f(r.requestedBy, { name: author, date: formatDate(x.createdAt) })} · {period(x.startDate, x.endDate)}
                    </p>
                  </div>
                  <StaffRequestStatus status={x.status} />
                </div>
                <p className="mt-3 text-body-lg">« {x.reason} »</p>
                {x.status !== "pending" && (
                  <p className="mt-3 text-body-md text-on-surface-variant">
                    {f(r.decision, { date: formatDate(x.decidedAt ?? x.createdAt) })}
                    {x.status === "accepted" ? ` · ${f(r.assignedPeople, { names: people.join(", ") })}` : ` · ${x.decisionReason}`}
                  </p>
                )}
                {x.status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" icon={<Check className="size-4" />} onClick={() => setAccept(x)}>
                      {r.accept}
                    </Button>
                    <Button size="sm" variant="secondary" icon={<X className="size-4" />} onClick={() => setReject(x)}>
                      {r.reject}
                    </Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
      {edit && <StaffDrawer key={edit.id ?? "new"} staff={edit} onClose={() => setEdit(null)} />}
      {assign && <AssignModal staff={assign} agencies={data.activeAgencies} onClose={() => setAssign(null)} />}
      {accept && <AcceptModal request={accept} agencyName={data.requests.find((x) => x.x.id === accept.id)?.agency ?? ""} people={data.candidates} onClose={() => setAccept(null)} />}
      <ConfirmWithReason
        open={!!reject}
        onClose={() => setReject(null)}
        danger
        title={r.rejectTitle}
        body={r.rejectBody}
        reasonLabel={r.rejectReason}
        confirmLabel={r.reject}
        onConfirm={async (reason) => {
          await run({ type: "staffRequest.reject", payload: { requestId: reject!.id, reason } }, { success: r.rejected });
        }}
      />
    </div>
  );
}
