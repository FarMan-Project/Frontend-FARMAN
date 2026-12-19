"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Segmented, Select, Textarea } from "@/components/ui/Field";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { Modal } from "@/components/ui/Overlay";
import { PageSkeleton } from "@/components/ui/States";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { common } from "@/lib/i18n/messages/common";
import { useOrganizationData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { addDays, formatNumber, todayISO } from "@/lib/format";
import type { LossType } from "@/lib/domain/types";

export function LossView() {
  const { m, f, lang } = useT(sup);
  const l = m.loss;
  const c = useT(common).m;
  const params = useSearchParams();
  const router = useRouter();
  const { run, busy } = useCommand();
  const [type, setType] = useState<LossType>("birds");
  const [batchId, setBatchId] = useState(params.get("lot") ?? "");
  const [itemId, setItemId] = useState("");
  const [qty, setQty] = useState<number | null>(null);
  const [cause, setCause] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayISO());
  const [confirm, setConfirm] = useState(false);
  const data = useOrganizationData((db, s) => ({
    organization: db.organizations.find((x) => x.id === s.organizationId)!,
    batches: db.batches.filter((b) => s.penIds.includes(b.penId) && b.state !== "closed" && b.state !== "planned"),
    items: db.items.filter((i) => i.organizationId === s.organizationId && !i.archived && i.category !== "chicks"),
    causes: db.lossCauses.filter((x) => x.organizationId === s.organizationId && !x.archived),
  }));
  if (!data) return <PageSkeleton />;
  const batch = data.batches.find((b) => b.id === batchId) ?? data.batches[0];
  const needsBatch = type !== "spoiled_input";
  const causes = data.causes.filter((x) => x.appliesTo.includes(type));
  const pct = batch && qty && type !== "eggs_broken" && type !== "spoiled_input" ? (qty / Math.max(1, batch.currentCount)) * 100 : 0;
  const above = pct > data.organization.settings.lossThresholdPct;

  const send = async () => {
    setConfirm(false);
    const r = await run({ type: "loss.declare", payload: { lossType: type, quantity: qty!, batchId: needsBatch ? batch?.id : undefined, itemId: needsBatch ? undefined : itemId, causeId: cause, note, activityDate: date } }, { success: l.saved, queued: m.journal.savedPending });
    if (r.ok) router.push("/agence");
  };
  const submit = () => {
    if (!qty) return;
    if (!cause) return;
    if (above) return setConfirm(true);
    void send();
  };

  return (
    <div className="space-y-5 lg:max-w-3xl">
      <header>
        <h1 className="font-serif text-[2rem] font-bold leading-tight">{l.title}</h1>
        <p className="text-body-md text-on-surface-variant">{l.lead}</p>
      </header>
      <div>
        <p className="mb-2 text-label-md font-semibold">{l.type}</p>
        <Segmented
          label={l.type}
          value={type}
          onChange={(t) => (setType(t), setCause(""))}
          options={(["birds", "eggs_broken", "spoiled_input", "theft"] as LossType[]).map((t) => ({ value: t, label: c.lossType[t] }))}
        />
      </div>
      {type === "birds" && (
        <p className="flex flex-wrap items-center gap-2 rounded-md bg-surface-low px-4 py-3 text-body-md text-on-surface-variant">
          <Info className="size-4" /> {l.mortalityHint}
          <Link href={`/agence/journal${batch ? `?lot=${batch.id}` : ""}`} className="font-semibold text-primary underline">
            {l.goJournal}
          </Link>
        </p>
      )}
      {needsBatch ? (
        <Field label={l.batch} required>
          <Select value={batch?.id} onChange={(e) => setBatchId(e.target.value)}>
            {data.batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.code} · {b.name} · {formatNumber(b.currentCount, lang)}
              </option>
            ))}
          </Select>
        </Field>
      ) : (
        <Field label={l.item} required>
          <Select value={itemId} onChange={(e) => setItemId(e.target.value)}>
            <option value="">—</option>
            {data.items.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name} ({i.unit})
              </option>
            ))}
          </Select>
        </Field>
      )}
      <div>
        <p className="mb-1.5 text-label-md font-semibold">{l.qty}</p>
        <NumberStepper label={l.qty} value={qty} onChange={setQty} unit={needsBatch ? (type === "eggs_broken" ? c.units.eggs : c.units.birds) : data.items.find((i) => i.id === itemId)?.unit} />
      </div>
      <Field label={l.cause} required>
        <Select value={cause} onChange={(e) => setCause(e.target.value)}>
          <option value="">—</option>
          {causes.map((x) => (
            <option key={x.id} value={x.id}>
              {x.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label={m.journal.date}>
        <Input type="date" value={date} min={addDays(todayISO(), -data.organization.settings.retroWindowDays)} max={todayISO()} onChange={(e) => setDate(e.target.value || todayISO())} />
      </Field>
      <Field label={l.note}>
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
      </Field>
      <Button size="lg" full loading={busy} disabled={!qty || !cause || (!needsBatch && !itemId)} onClick={submit}>
        {l.submit}
      </Button>
      <Modal
        open={confirm}
        onClose={() => setConfirm(false)}
        title={l.thresholdTitle}
        footer={
          <>
            <Button variant="secondary" size="lg" onClick={() => setConfirm(false)}>
              {c.actions.cancel}
            </Button>
            <Button variant="danger" size="lg" onClick={send}>
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        <p className="text-body-lg">{f(l.thresholdBody, { n: formatNumber(qty ?? 0, lang), pct: formatNumber(pct, lang, 1) })}</p>
      </Modal>
    </div>
  );
}
