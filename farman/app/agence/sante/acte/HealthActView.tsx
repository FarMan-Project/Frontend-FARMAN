"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { useOrganizationData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { addDays, formatDate, todayISO } from "@/lib/format";

export function HealthActView() {
  const { m, f } = useT(sup);
  const h = m.health;
  const params = useSearchParams();
  const router = useRouter();
  const { run, busy } = useCommand();
  const [batchId, setBatchId] = useState(params.get("lot") ?? "");
  const [dueId, setDueId] = useState(params.get("echeance") ?? "");
  const [itemId, setItemId] = useState("");
  const [lotId, setLotId] = useState("");
  const [dose, setDose] = useState<number | null>(null);
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState("");
  const data = useOrganizationData((db, s) => ({
    organization: db.organizations.find((x) => x.id === s.organizationId)!,
    batches: db.batches.filter((b) => s.penIds.includes(b.penId) && b.state !== "closed" && b.state !== "planned"),
    dues: db.healthDues.filter((d) => d.status === "expected"),
    products: db.items.filter((i) => i.organizationId === s.organizationId && i.category === "veterinary" && !i.archived),
    lots: db.stockLots.filter((l) => l.organizationId === s.organizationId && l.remaining > 0),
  }));
  if (!data) return <PageSkeleton />;
  if (data.batches.length === 0) return <EmptyState title={m.lots.empty} />;
  const batch = data.batches.find((b) => b.id === batchId) ?? data.batches[0];
  const dues = data.dues.filter((d) => d.batchId === batch.id).sort((a, z) => a.dueDate.localeCompare(z.dueDate));
  const due = dues.find((d) => d.id === dueId);
  const product = itemId || due?.productItemId || "";
  const lots = data.lots.filter((l) => l.itemId === product).sort((a, z) => a.expiry.localeCompare(z.expiry));
  const lot = lots.find((l) => l.id === lotId) ?? lots.find((l) => l.expiry >= date) ?? lots[0];
  const expired = lot && lot.expiry < date;

  const submit = async () => {
    const r = await run({ type: "health.act", payload: { batchId: batch.id, dueId: due?.id, itemId: product, stockLotId: lot?.id, dose: dose ?? batch.currentCount, activityDate: date, note } }, { success: h.saved, queued: m.journal.savedPending });
    if (r.ok) router.push("/agence");
  };

  return (
    <div className="space-y-5 lg:max-w-3xl">
      <header>
        <h1 className="font-serif text-[2rem] font-bold leading-tight">{h.title}</h1>
        <p className="text-body-md text-on-surface-variant">{h.lead}</p>
      </header>
      <Field label={h.batch}>
        <Select value={batch.id} onChange={(e) => (setBatchId(e.target.value), setDueId(""))}>
          {data.batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.code} · {b.name}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={h.due}>
        <Select value={dueId} onChange={(e) => (setDueId(e.target.value), setItemId(""), setLotId(""))}>
          <option value="">{h.offPlan}</option>
          {dues.map((d) => (
            <option key={d.id} value={d.id}>
              {d.label} · J{d.ageDay} · {formatDate(d.dueDate)}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={h.product} required>
        <Select value={product} onChange={(e) => (setItemId(e.target.value), setLotId(""))}>
          <option value="">—</option>
          {data.products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.unit})
            </option>
          ))}
        </Select>
      </Field>
      {lots.length > 0 && (
        <Field label={h.stockLot}>
          <Select value={lot?.id} onChange={(e) => setLotId(e.target.value)}>
            {lots.map((l) => (
              <option key={l.id} value={l.id}>
                {l.manufacturerLot} · {f(h.expires, { date: formatDate(l.expiry) })}
              </option>
            ))}
          </Select>
        </Field>
      )}
      {expired && (
        <p role="alert" className="flex items-start gap-2 rounded-md bg-error-container px-4 py-3 text-body-md text-on-error-container">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {h.expired}
        </p>
      )}
      <div>
        <p className="mb-1.5 text-label-md font-semibold">{h.dose}</p>
        <NumberStepper label={h.dose} value={dose} onChange={setDose} suggested={batch.currentCount} step={10} unit={data.products.find((p) => p.id === product)?.unit} />
      </div>
      <Field label={h.date}>
        <Input type="date" value={date} min={addDays(todayISO(), -data.organization.settings.retroWindowDays)} max={todayISO()} onChange={(e) => setDate(e.target.value || todayISO())} />
      </Field>
      <Field label={h.note}>
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <p className="flex items-start gap-2 text-body-sm text-on-surface-variant">
        <Info className="mt-0.5 size-4 shrink-0" /> {h.noRecommendation}
      </p>
      <Button size="lg" full loading={busy} disabled={!product} onClick={submit}>
        {h.submit}
      </Button>
    </div>
  );
}
