"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronRight, ClipboardPen } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Breadcrumb } from "@/components/ui/PageHeader";
import { DeniedState, PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { OccupancyBar } from "@/components/data/Charts";
import { batchStateTone } from "@/components/lots/LotDetail";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { penOccupancy, ageInDays } from "@/lib/domain/rules";
import { formatAge, formatDate, formatNumber, todayISO } from "@/lib/format";
import { findPen, pathOf, profileIdOf } from "@/lib/domain/spaces";
import { measureOf, profileById, spaceTermOf, textIn } from "@/lib/domain/profiles";

export default function PenDetail() {
  const { id } = useParams<{ id: string }>();
  const { m, lang } = useT(sup);
  const p = m.pen;
  const c = useT(common).m;
  const data = useScopedData(
    (db, s) => {
      if (!s.penIds.includes(id)) return null;
      const pen = findPen(db, id)!;
      const batches = db.batches.filter((b) => b.penId === id && b.state !== "closed");
      const ids = new Set(batches.map((b) => b.id));
      const profile = profileById(db, profileIdOf(db, pen));
      return {
        pen,
        profile,
        path: pathOf(db, pen),
        organization: db.organizations.find((f) => f.id === s.organizationId)!,
        batches,
        occ: penOccupancy(pen, db.batches),
        last: db.journal
          .filter((j) => j.penId === id)
          .sort((a, z) => z.recordedAt.localeCompare(a.recordedAt))
          .slice(0, 6),
        dues: db.healthDues
          .filter((d) => ids.has(d.batchId) && d.status === "expected")
          .sort((a, z) => a.dueDate.localeCompare(z.dueDate))
          .slice(0, 5),
      };
    },
    [id],
  );
  if (data === null) return <DeniedState homeHref="/agence" />;
  if (!data) return <PageSkeleton />;
  const today = todayISO();
  return (
    <div className="space-y-5">
      <Breadcrumb items={[{ label: data.organization.name, href: "/agence" }, { label: data.path }]} />
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-serif text-[2rem] font-bold leading-tight">{data.pen.name}</h1>
          <p className="text-body-lg text-on-surface-variant">
            {spaceTermOf(data.profile, lang, c.penType[data.pen.type])}
            {data.profile && ` · ${textIn(data.profile.name, lang)}`} · {c.penType[data.pen.type]} · {c.penState[data.pen.state]}
          </p>
        </div>
        {data.batches.length > 0 && data.pen.state !== "sanitary_break" && (
          <Button href={`/agence/journal?enclos=${data.pen.id}`} size="lg" icon={<ClipboardPen className="size-4" />}>
            {m.day.enter}
          </Button>
        )}
      </div>
      <Card className="p-4">
        <OccupancyBar value={data.occ} capacity={data.pen.capacity} label={p.occupancy} />
      </Card>
      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <div className="space-y-5">
          <Card>
            <CardHeader title={p.batches} />
            {data.batches.length === 0 ? (
              <p className="p-5 text-body-lg text-on-surface-variant">{p.noBatch}</p>
            ) : (
              <ul className="divide-y divide-outline-variant">
                {data.batches.map((b) => (
                  <li key={b.id}>
                    <Link href={`/agence/lots/${b.id}`} className="flex min-h-16 items-center gap-3 px-5 py-3">
                      <span className="flex-1">
                        <span className="block font-mono font-semibold">{b.code}</span>
                        <span className="block text-body-md text-on-surface-variant">
                          {formatAge(ageInDays(b.hatchDate, today), lang)} · {formatNumber(b.currentCount, lang)} · {b.name}
                        </span>
                      </span>
                      <StatusPill tone={batchStateTone(b.state)}>{c.batchState[b.state]}</StatusPill>
                      <ChevronRight className="size-5 text-on-surface-variant" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <CardHeader title={p.dues} />
            {data.dues.length === 0 ? (
              <p className="p-5 text-body-lg text-on-surface-variant">{p.noDues}</p>
            ) : (
              <ul className="divide-y divide-outline-variant">
                {data.dues.map((d) => (
                  <li key={d.id} className="flex items-center justify-between px-5 py-3">
                    <span>
                      <span className="block font-semibold">{d.label}</span>
                      <span className="font-mono text-body-sm text-on-surface-variant">{formatDate(d.dueDate)}</span>
                    </span>
                    <StatusPill tone={d.dueDate < today ? "error" : d.dueDate === today ? "warning" : "neutral"}>{formatDate(d.dueDate)}</StatusPill>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <Card>
          <CardHeader title={p.last} />
          {data.last.length === 0 ? (
            <p className="p-5 text-body-lg text-on-surface-variant">{p.noEntries}</p>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {data.last.map((j) => (
                <li key={j.id} className="flex items-center justify-between px-5 py-3 text-body-md">
                  <span className="font-semibold">{(() => {
                    const x = measureOf(data.profile, j);
                    return x ? textIn(x.label, lang) : c.journalType[j.type];
                  })()}</span>
                  <span className="font-mono text-on-surface-variant">{formatDate(j.activityDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
