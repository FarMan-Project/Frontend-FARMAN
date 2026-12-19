"use client";

import { useState } from "react";
import { Plus, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Drawer } from "@/components/ui/Overlay";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { StaffRequestStatus, usePeriod } from "@/components/staff/StaffRequestCard";
import { useT } from "@/lib/i18n/provider";
import { org } from "@/lib/i18n/messages/organization";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { useSession } from "@/lib/session";
import { addDays, formatDate, todayISO } from "@/lib/format";

function RequestDrawer({ agencies, onClose }: { agencies: { id: string; name: string }[]; onClose: () => void }) {
  const { m } = useT(org);
  const r = m.requests;
  const c = useT(common).m;
  const { ctx } = useSession();
  const { run, busy } = useCommand();
  const [v, setV] = useState({
    agencyId: agencies.find((a) => a.id === ctx.agencyId)?.id ?? agencies[0]?.id ?? "",
    count: "1",
    jobTitle: "",
    startDate: addDays(todayISO(), 7),
    endDate: "",
    reason: "",
  });
  const missing = !v.agencyId || !v.jobTitle.trim() || !(Number(v.count) >= 1) || v.reason.trim().length < 3;
  return (
    <Drawer
      open
      onClose={onClose}
      title={r.add}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {c.actions.cancel}
          </Button>
          <Button
            loading={busy}
            disabled={missing}
            icon={<Send className="size-4" />}
            onClick={async () => {
              const res = await run(
                { type: "staffRequest.create", payload: { agencyId: v.agencyId, count: Number(v.count), jobTitle: v.jobTitle, startDate: v.startDate, endDate: v.endDate || undefined, reason: v.reason } },
                { success: r.sent },
              );
              if (res.ok) onClose();
            }}
          >
            {r.submit}
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        {agencies.length > 1 && (
          <Field label={r.agency} required>
            <Select value={v.agencyId} onChange={(e) => setV({ ...v, agencyId: e.target.value })}>
              {agencies.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </Field>
        )}
        <div className="grid gap-5 sm:grid-cols-[8rem_1fr]">
          <Field label={r.count} required>
            <Input inputMode="numeric" value={v.count} onChange={(e) => setV({ ...v, count: e.target.value.replace(/\D/g, "") })} className="font-mono" />
          </Field>
          <Field label={r.jobTitle} required hint={m.staff.jobTitleHint}>
            <Input value={v.jobTitle} onChange={(e) => setV({ ...v, jobTitle: e.target.value })} />
          </Field>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={r.startDate} required>
            <Input type="date" value={v.startDate} onChange={(e) => setV({ ...v, startDate: e.target.value })} />
          </Field>
          <Field label={r.endDate} hint={r.endHint}>
            <Input type="date" value={v.endDate} min={v.startDate} onChange={(e) => setV({ ...v, endDate: e.target.value })} />
          </Field>
        </div>
        <Field label={r.reason} required hint={r.reasonHint}>
          <Textarea value={v.reason} onChange={(e) => setV({ ...v, reason: e.target.value })} />
        </Field>
      </div>
    </Drawer>
  );
}

export default function AgencyStaffPage() {
  const { m, f } = useT(org);
  const r = m.requests;
  const period = usePeriod();
  const [open, setOpen] = useState(false);
  // Le responsable ne voit ni les coûts (R4, retirés par useScopedData) ni les agences qu'il ne dirige pas (R1).
  const data = useScopedData((db, s) => {
    const today = todayISO();
    const agencies = db.agencies.filter((a) => s.agencyIds.includes(a.id));
    const name = (id: string) => agencies.find((a) => a.id === id)?.name ?? "—";
    return {
      agencies: agencies.filter((a) => a.status === "active").map((a) => ({ id: a.id, name: a.name })),
      requests: db.staffRequests
        .filter((x) => x.organizationId === s.organizationId && s.agencyIds.includes(x.agencyId))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((x) => ({ x, agency: name(x.agencyId), people: x.staffIds.map((id) => db.staff.find((p) => p.id === id)?.name ?? "—") })),
      staff: db.staff
        .filter((x) => x.organizationId === s.organizationId && x.active && !!x.agencyId && s.agencyIds.includes(x.agencyId) && (!x.endDate || x.endDate >= today))
        .sort((a, b) => a.name.localeCompare(b.name, "fr"))
        .map((x) => ({ id: x.id, name: x.name, jobTitle: x.jobTitle, agency: name(x.agencyId!), startDate: x.startDate, endDate: x.endDate })),
    };
  });
  if (!data) return <PageSkeleton />;

  return (
    <div>
      <PageHeader
        title={r.title}
        description={r.leadManager}
        actions={
          data.agencies.length > 0 ? (
            <Button icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
              {r.add}
            </Button>
          ) : undefined
        }
      />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {data.requests.length === 0 ? (
            <EmptyState title={r.empty} />
          ) : (
            data.requests.map(({ x, agency, people }) => (
              <Card key={x.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-headline-sm">{f(r.summary, { count: x.count, job: x.jobTitle, agency })}</p>
                    <p className="text-body-md text-on-surface-variant">
                      {formatDate(x.createdAt)} · {period(x.startDate, x.endDate)}
                    </p>
                  </div>
                  <StaffRequestStatus status={x.status} />
                </div>
                <p className="mt-3 text-body-lg">« {x.reason} »</p>
                {x.status !== "pending" && (
                  <p className="mt-3 rounded-md bg-surface-low px-4 py-3 text-body-md">
                    {f(r.decision, { date: formatDate(x.decidedAt ?? x.createdAt) })} · {x.status === "accepted" ? f(r.assignedPeople, { names: people.join(", ") }) : x.decisionReason}
                  </p>
                )}
              </Card>
            ))
          )}
        </div>
        <Card className="self-start lg:col-span-5">
          <CardHeader title={r.myStaff} />
          {data.staff.length === 0 ? (
            <p className="p-5 text-body-md text-on-surface-variant">{r.myStaffEmpty}</p>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {data.staff.map((p) => (
                <li key={p.id} className="px-5 py-3">
                  <p className="font-semibold">{p.name}</p>
                  <p className="text-body-sm text-on-surface-variant">
                    {p.jobTitle} · {data.agencies.length > 1 ? `${p.agency} · ` : ""}
                    {period(p.startDate, p.endDate)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {open && <RequestDrawer agencies={data.agencies} onClose={() => setOpen(false)} />}
    </div>
  );
}
