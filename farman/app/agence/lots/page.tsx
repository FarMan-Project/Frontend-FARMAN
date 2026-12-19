"use client";

import Link from "next/link";
import { ChevronRight, Egg } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { batchStateTone } from "@/components/lots/LotDetail";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { ageInDays } from "@/lib/domain/rules";
import { formatAge, formatNumber, todayISO } from "@/lib/format";
import { findPen } from "@/lib/domain/spaces";

export default function AgencyLots() {
  const { m, f, lang } = useT(sup);
  const c = useT(common).m;
  const data = useScopedData((db, s) =>
    db.batches
      .filter((b) => b.organizationId === s.organizationId && s.penIds.includes(b.penId) && b.state !== "closed")
      .map((b) => ({ b, pen: findPen(db, b.penId)!.name }))
      .sort((a, z) => a.pen.localeCompare(z.pen)),
  );
  if (!data) return <PageSkeleton />;
  const today = todayISO();
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-[2rem] font-bold leading-tight">{m.lots.title}</h1>
          <p className="text-body-lg text-on-surface-variant">{m.lots.lead}</p>
        </div>
        <Button href="/agence/lots/installer" size="lg" icon={<Egg className="size-4" />}>
          {m.day.install}
        </Button>
      </div>
      {data.length === 0 ? (
        <EmptyState title={m.lots.empty} />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {data.map(({ b, pen }) => (
            <li key={b.id}>
              <Link href={`/agence/lots/${b.id}`} className="flex h-full min-h-20 items-center gap-3 rounded-md border border-outline-variant bg-surface-lowest px-4 py-3 transition-app hover:border-outline">
                <span className="flex-1">
                  <span className="block font-mono text-label-md text-on-surface-variant">{b.code}</span>
                  <span className="block font-serif text-headline-sm">{b.name}</span>
                  <span className="block text-body-md text-on-surface-variant">
                    {pen} · {formatAge(ageInDays(b.hatchDate, today), lang)} · {f(m.lots.headcount, { n: formatNumber(b.currentCount, lang) })}
                  </span>
                </span>
                <StatusPill tone={batchStateTone(b.state)}>{c.batchState[b.state]}</StatusPill>
                <ChevronRight className="size-5 text-on-surface-variant" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
