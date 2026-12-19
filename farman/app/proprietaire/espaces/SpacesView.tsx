"use client";

import { useSearchParams } from "next/navigation";
import { CheckCircle2, Circle, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageSkeleton } from "@/components/ui/States";
import { SpaceTree } from "@/components/spaces/SpaceTree";
import { useT } from "@/lib/i18n/provider";
import { owner } from "@/lib/i18n/messages/owner";
import { org } from "@/lib/i18n/messages/organization";
import { useScopedData } from "@/lib/services/scope";
import { setupChecklist } from "@/lib/domain/rules";
import { textIn } from "@/lib/domain/profiles";

export function SpacesView() {
  const { m, f, lang } = useT(owner);
  const o = m.spaces;
  const t = useT(org).m.tree;
  const params = useSearchParams();
  const data = useScopedData((db, s) => ({
    check: setupChecklist(
      db,
      s.organizationId,
      db.categories.filter((x) => x.organizationId === s.organizationId),
    ),
    profiles: db.profiles.filter((x) => x.organizationId === s.organizationId),
  }));
  if (!data) return <PageSkeleton />;
  const { check } = data;
  const profileLabel = (id: string) => {
    const x = data.profiles.find((p) => p.id === id);
    return x ? textIn(x.name, lang) : "—";
  };
  const checks = [
    { ok: check.hasLine, label: o.checkLine },
    { ok: check.hasPen, label: o.checkPen },
    { ok: check.categoriesOk, label: o.checkCategory },
  ];
  return (
    <div>
      <PageHeader title={t.title} description={t.lead} />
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
          {check.missingCategoryFor.length > 0 && <p className="mt-2 text-body-sm text-warning">{f(o.missingCategory, { v: check.missingCategoryFor.map((v) => profileLabel(v)).join(", ") })}</p>}
        </div>
        {!check.categoriesOk && (
          <Button href="/proprietaire/referentiels" variant="secondary">
            {o.goReferentials}
          </Button>
        )}
      </Card>
      <SpaceTree lotHref="/proprietaire/lots" />
    </div>
  );
}
