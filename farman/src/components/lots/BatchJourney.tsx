"use client";

// Parcours du lot (4b) : effectif calculé et mouvements, traçabilité, animaux identifiés.
import Link from "next/link";
import { useState } from "react";
import { ArrowDownToLine, ArrowRightLeft, ArrowUpFromLine, Baby, Combine, Lock, LogOut, Plus, Split, Tag, X } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Checkbox, Field, Input, Segmented, Select, Textarea } from "@/components/ui/Field";
import { Modal } from "@/components/ui/Overlay";
import { EmptyState } from "@/components/ui/States";
import { StatusPill } from "@/components/ui/StatusPill";
import { Amount } from "@/components/data/Amount";
import { useT } from "@/lib/i18n/provider";
import { journey } from "@/lib/i18n/messages/journey";
import { common } from "@/lib/i18n/messages/common";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { headcountTerms, rootsOf, traceBackward, traceForward } from "@/lib/domain/lineage";
import { profileById } from "@/lib/domain/profiles";
import { penOccupancy } from "@/lib/domain/rules";
import { findPen, pensOf, profileIdOf } from "@/lib/domain/spaces";
import { formatDate, formatNumber, todayISO } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Animal, Batch, DB, HeadcountKind, OutputProduct } from "@/lib/domain/types";
import type { Scope } from "@/lib/services/scope";

type Base = "/proprietaire" | "/agence";
const signed = (n: number, lang: "fr" | "en") => `${n > 0 ? "+" : n < 0 ? "−" : ""}${formatNumber(Math.abs(n), lang)}`;
const KIND_ORDER: HeadcountKind[] = ["entry", "birth", "split_in", "merge_in", "split_out", "merge_out", "death", "loss", "theft", "sale", "slaughter", "cull", "adjustment"];

/** Enclos actifs du périmètre qui acceptent le profil du lot, avec leurs places libres. */
function pensFor(db: DB, s: Scope, profileId: string) {
  const agencies = Object.fromEntries(db.agencies.map((a) => [a.id, a.name]));
  return pensOf(db, s.organizationId)
    .filter((p) => s.penIds.includes(p.id) && p.active && p.state === "active" && profileIdOf(db, p) === profileId)
    .map((p) => ({ id: p.id, name: p.name, agency: agencies[p.agencyId] ?? "—", free: Math.max(0, p.capacity - penOccupancy(p, db.batches)) }));
}

const openBatches = (db: DB, s: Scope, profileId: string) =>
  db.batches.filter((x) => x.organizationId === s.organizationId && x.profileId === profileId && x.state !== "closed" && s.penIds.includes(x.penId));

// ── Effectif et mouvements ──────────────────────────────────────────────────────────────────────────

type Move = "transfer" | "split" | "merge" | "exit" | "close" | "wean" | null;

export function BatchHeadcount({ batchId, base }: { batchId: string; base: Base }) {
  const { m, f, lang } = useT(journey);
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const today = todayISO();
  const [move, setMove] = useState<Move>(null);
  const [date, setDate] = useState(today);
  const [penId, setPenId] = useState("");
  const [waiver, setWaiver] = useState("");
  const [parts, setParts] = useState<{ penId: string; quantity: string; name: string }[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [exitKind, setExitKind] = useState<"slaughter" | "cull" | "death">("slaughter");
  const [qty, setQty] = useState("");
  const [product, setProduct] = useState("");
  const [cause, setCause] = useState("");
  const [animalIds, setAnimalIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [sanitary, setSanitary] = useState(true);
  const [name, setName] = useState("");

  const data = useScopedData(
    (db, s) => {
      const b = db.batches.find((x) => x.id === batchId && x.organizationId === s.organizationId);
      if (!b || !s.penIds.includes(b.penId)) return null;
      const profile = profileById(db, b.profileId);
      return {
        b: { ...b },
        profile,
        penName: findPen(db, b.penId)?.name ?? "—",
        movements: db.headcount.filter((x) => x.batchId === b.id).sort((a, z) => z.activityDate.localeCompare(a.activityDate) || z.at.localeCompare(a.at)),
        terms: headcountTerms(db, b.id),
        users: Object.fromEntries(db.users.map((u) => [u.id, u.name])),
        pens: pensFor(db, s, b.profileId),
        others: openBatches(db, s, b.profileId)
          .filter((x) => x.id !== b.id)
          .map((x) => ({ id: x.id, code: x.code, name: x.name, count: x.currentCount, pen: findPen(db, x.penId)?.name ?? "—", origin: x.origin })),
        causes: db.lossCauses.filter((x) => x.organizationId === s.organizationId && !x.archived && x.appliesTo.includes("birds")),
        animals: db.animals.filter((a) => a.batchId === b.id && a.status === "present").map((a) => ({ id: a.id, tag: a.tag })),
      };
    },
    [batchId],
  );
  if (!data) return null;
  const { b, profile } = data;
  const closed = b.state === "closed";
  const events = profile?.events ?? [];
  const canWean = events.includes("weaning") && b.origin === "birth";
  const litters = data.others.filter((x) => x.origin === "birth");
  const otherPens = data.pens.filter((p) => p.id !== b.penId);
  const penLabel = (p: (typeof data.pens)[number]) => f(m.form.penOption, { pen: p.name, agency: p.agency, free: formatNumber(p.free, lang) });

  const open = (next: Move) => {
    setDate(today);
    setWaiver("");
    setNote("");
    setName("");
    setQty("");
    setAnimalIds([]);
    setPicked(next === "wean" ? [b.id] : []);
    setPenId((next === "transfer" ? otherPens[0]?.id : data.pens.find((p) => p.id !== b.penId)?.id) ?? "");
    setParts([{ penId: otherPens[0]?.id ?? b.penId, quantity: "", name: "" }]);
    setProduct(profile?.outputs[0] ?? "");
    setCause(data.causes[0]?.id ?? "");
    setExitKind("slaughter");
    setSanitary(true);
    setMove(next);
  };
  const close = () => setMove(null);
  const done = (ok: boolean) => ok && close();

  const submit = async () => {
    const w = waiver.trim() || undefined;
    switch (move) {
      case "transfer":
        return done((await run({ type: "batch.transfer", payload: { batchId: b.id, version: b.version, penId, activityDate: date, waiverReason: w } }, { success: m.transfer.done })).ok);
      case "split":
        return done(
          (await run({ type: "batch.split", payload: { batchId: b.id, version: b.version, activityDate: date, parts: parts.map((p) => ({ penId: p.penId, quantity: Number(p.quantity), name: p.name.trim() || undefined, waiverReason: w })) } }, { success: m.split.done })).ok,
        );
      case "merge":
        return done((await run({ type: "batch.merge", payload: { targetBatchId: b.id, version: b.version, sourceBatchIds: picked, activityDate: date, waiverReason: w } }, { success: m.merge.done })).ok);
      case "exit": {
        const quantity = animalIds.length || Number(qty);
        return done(
          (
            await run(
              {
                type: "batch.exit",
                payload: { batchId: b.id, kind: exitKind, quantity, product: exitKind === "death" ? undefined : (product as OutputProduct), causeId: exitKind === "death" ? cause : undefined, animalIds: animalIds.length ? animalIds : undefined, activityDate: date, note: note.trim() || undefined },
              },
              { success: m.exit.done },
            )
          ).ok,
        );
      }
      case "close":
        return done((await run({ type: "batch.close", payload: { batchId: b.id, version: b.version, activityDate: date, sanitaryBreak: sanitary } }, { success: m.close.done })).ok);
      case "wean":
        return done((await run({ type: "batch.wean", payload: { batchIds: picked, penId, activityDate: date, name: name.trim(), waiverReason: w } }, { success: m.wean.done })).ok);
    }
  };

  const splitTotal = parts.reduce((s, p) => s + (Number(p.quantity) || 0), 0);
  const dateField = (
    <Field label={m.form.date} required>
      <Input type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
    </Field>
  );
  const waiverField = (
    <Field label={m.form.waiver} hint={m.form.waiverHint}>
      <Input value={waiver} onChange={(e) => setWaiver(e.target.value)} />
    </Field>
  );
  const penSelect = (value: string, onChange: (v: string) => void, list = data.pens) =>
    list.length === 0 ? (
      <p className="text-body-md text-on-surface-variant">{m.form.noPen}</p>
    ) : (
      <Field label={m.form.pen} required>
        <Select value={value} onChange={(e) => onChange(e.target.value)}>
          {list.map((p) => (
            <option key={p.id} value={p.id}>
              {penLabel(p)}
            </option>
          ))}
        </Select>
      </Field>
    );
  const terms = KIND_ORDER.filter((k) => data.terms[k] !== undefined);
  const disabled =
    move === "transfer" ? !penId : move === "split" ? parts.some((p) => !p.penId || !(Number(p.quantity) > 0)) : move === "merge" ? picked.length === 0 : move === "wean" ? picked.length === 0 || !penId : move === "exit" ? !(animalIds.length || Number(qty) > 0) : false;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title={m.actions.title} description={closed ? m.actions.closed : m.actions.lead} />
        {!closed && (
          <div className="flex flex-wrap gap-2 p-5">
            <Button variant="secondary" icon={<ArrowRightLeft className="size-4" />} onClick={() => open("transfer")}>
              {m.actions.transfer}
            </Button>
            <Button variant="secondary" icon={<Split className="size-4" />} onClick={() => open("split")}>
              {m.actions.split}
            </Button>
            <Button variant="secondary" icon={<Combine className="size-4" />} onClick={() => open("merge")}>
              {m.actions.merge}
            </Button>
            {canWean && (
              <Button variant="secondary" icon={<Baby className="size-4" />} onClick={() => open("wean")}>
                {m.actions.wean}
              </Button>
            )}
            <Button variant="secondary" icon={<LogOut className="size-4" />} onClick={() => open("exit")}>
              {m.actions.exit}
            </Button>
            <Button variant={b.currentCount === 0 ? "primary" : "ghost"} icon={<Lock className="size-4" />} disabled={b.currentCount !== 0} onClick={() => open("close")}>
              {m.actions.close}
            </Button>
            {b.currentCount !== 0 && <p className="basis-full text-body-sm text-on-surface-variant">{f(m.actions.closeLocked, { n: formatNumber(b.currentCount, lang) })}</p>}
          </div>
        )}
      </Card>

      {b.closing && (
        <Card>
          <CardHeader title={m.closing.title} description={f(m.closing.lead, { date: formatDate(b.closedAt ?? today) })} />
          <dl className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.closing.feed}</dt>
              <dd className="mt-0.5 text-body-lg font-semibold">{formatNumber(b.closing.feedKg, lang)} kg</dd>
            </div>
            <div>
              <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.closing.sold}</dt>
              <dd className="mt-0.5 text-body-lg font-semibold">{formatNumber(b.closing.sold, lang)}</dd>
            </div>
            {base === "/proprietaire" && b.closing.salesTotal !== undefined && (
              <div>
                <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.closing.sales}</dt>
                <dd className="mt-0.5 text-body-lg font-semibold">
                  <Amount value={b.closing.salesTotal} />
                </dd>
              </div>
            )}
            <div>
              <dt className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{m.closing.days}</dt>
              <dd className="mt-0.5 text-body-lg font-semibold">
                {formatNumber(b.closing.days, lang)} {c.units.days}
              </dd>
            </div>
          </dl>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 lg:self-start">
          <CardHeader title={m.headcount.title} description={m.headcount.lead} />
          <dl className="divide-y divide-outline-variant">
            {terms.map((k) => (
              <div key={k} className="flex items-center justify-between gap-3 px-5 py-2.5">
                <dt>{m.kinds[k]}</dt>
                <dd className={cn("font-mono font-semibold", data.terms[k]! < 0 && "text-error")}>{signed(data.terms[k]!, lang)}</dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 bg-surface-low px-5 py-3">
              <dt className="font-semibold">{m.headcount.total}</dt>
              <dd className="font-mono text-headline-sm">{formatNumber(b.currentCount, lang)}</dd>
            </div>
          </dl>
        </Card>
        <Card className="lg:col-span-7">
          <CardHeader title={m.headcount.movements} />
          {data.movements.length === 0 ? (
            <p className="p-5 text-body-md text-on-surface-variant">{m.headcount.empty}</p>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {data.movements.slice(0, 120).map((mv) => (
                <li key={mv.id} className="flex items-start gap-3 px-5 py-3">
                  <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded bg-surface-high", mv.quantity < 0 ? "text-error" : "text-primary")}>
                    {mv.quantity < 0 ? <ArrowUpFromLine className="size-4" /> : <ArrowDownToLine className="size-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-body-md">
                      <span className="font-semibold">{m.kinds[mv.kind]}</span> · <span className="font-mono">{signed(mv.quantity, lang)}</span>
                    </p>
                    <p className="font-mono text-body-sm text-on-surface-variant">
                      {formatDate(mv.activityDate)} · {data.users[mv.by] ?? "—"}
                    </p>
                    {mv.note && <p className="text-body-sm italic text-on-surface-variant">{mv.note}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Modal
        open={move !== null}
        onClose={close}
        size="lg"
        title={move ? { transfer: m.transfer.title, split: m.split.title, merge: m.merge.title, exit: m.exit.title, close: m.close.title, wean: m.wean.title }[move] : ""}
        footer={
          <>
            <Button variant="secondary" onClick={close}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} disabled={disabled} onClick={submit}>
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {move === "transfer" && (
            <>
              <p className="text-body-md text-on-surface-variant">{m.transfer.lead}</p>
              {penSelect(penId, setPenId, otherPens)}
              {dateField}
              {waiverField}
            </>
          )}
          {move === "split" && (
            <>
              <p className="text-body-md text-on-surface-variant">{m.split.lead}</p>
              {parts.map((p, i) => (
                <fieldset key={i} className="space-y-3 rounded border border-outline-variant p-4">
                  <legend className="flex w-full items-center justify-between px-1 text-label-md font-semibold">
                    {f(m.split.part, { n: i + 1 })}
                    {parts.length > 1 && (
                      <IconButton label={m.split.remove} onClick={() => setParts(parts.filter((_, j) => j !== i))}>
                        <X className="size-4" />
                      </IconButton>
                    )}
                  </legend>
                  {penSelect(p.penId, (v) => setParts(parts.map((x, j) => (j === i ? { ...x, penId: v } : x))))}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={m.form.quantity} required>
                      <Input inputMode="numeric" value={p.quantity} onChange={(e) => setParts(parts.map((x, j) => (j === i ? { ...x, quantity: e.target.value.replace(/\D/g, "") } : x)))} />
                    </Field>
                    <Field label={m.form.name}>
                      <Input value={p.name} onChange={(e) => setParts(parts.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                    </Field>
                  </div>
                </fieldset>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button variant="ghost" size="sm" icon={<Plus className="size-4" />} onClick={() => setParts([...parts, { penId: otherPens[0]?.id ?? b.penId, quantity: "", name: "" }])}>
                  {m.split.add}
                </Button>
                <span className={cn("font-mono text-body-sm", splitTotal > b.currentCount ? "text-error" : "text-on-surface-variant")}>{f(m.split.total, { n: formatNumber(splitTotal, lang), total: formatNumber(b.currentCount, lang) })}</span>
              </div>
              {dateField}
              {waiverField}
            </>
          )}
          {(move === "merge" || move === "wean") && (
            <>
              <p className="text-body-md text-on-surface-variant">{move === "merge" ? m.merge.lead : m.wean.lead}</p>
              {(move === "merge" ? data.others : [{ id: b.id, code: b.code, name: b.name, count: b.currentCount, pen: data.penName, origin: b.origin }, ...litters]).length === 0 ? (
                <p className="text-body-md text-on-surface-variant">{move === "merge" ? m.merge.none : m.wean.none}</p>
              ) : (
                <div className="max-h-64 space-y-1 overflow-y-auto">
                  {(move === "merge" ? data.others : [{ id: b.id, code: b.code, name: b.name, count: b.currentCount, pen: data.penName, origin: b.origin }, ...litters]).map((x) => (
                    <Checkbox
                      key={x.id}
                      checked={picked.includes(x.id)}
                      onChange={(on) => setPicked(on ? [...picked, x.id] : picked.filter((id) => id !== x.id))}
                      label={`${x.code} · ${x.name}`}
                      description={`${formatNumber(x.count, lang)}${x.pen ? ` · ${x.pen}` : ""}`}
                    />
                  ))}
                </div>
              )}
              {move === "wean" && (
                <>
                  {penSelect(penId, setPenId)}
                  <Field label={m.form.name}>
                    <Input value={name} onChange={(e) => setName(e.target.value)} />
                  </Field>
                </>
              )}
              {dateField}
              {waiverField}
            </>
          )}
          {move === "exit" && (
            <>
              <p className="text-body-md text-on-surface-variant">{m.exit.lead}</p>
              <Field label={m.exit.kind}>
                <Segmented
                  label={m.exit.kind}
                  value={exitKind}
                  onChange={setExitKind}
                  options={(["slaughter", "cull", "death"] as const).filter((k) => events.includes(k)).map((k) => ({ value: k, label: m.exit.kinds[k] }))}
                />
              </Field>
              {exitKind === "death" ? (
                <Field label={m.exit.cause} required>
                  <Select value={cause} onChange={(e) => setCause(e.target.value)}>
                    {data.causes.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.label}
                      </option>
                    ))}
                  </Select>
                </Field>
              ) : (
                <Field label={m.exit.product} required>
                  <Select value={product} onChange={(e) => setProduct(e.target.value)}>
                    {(profile?.outputs ?? []).map((p) => (
                      <option key={p} value={p}>
                        {c.product[p]}
                      </option>
                    ))}
                  </Select>
                </Field>
              )}
              {data.animals.length > 0 && (
                <Field label={m.exit.animals} hint={m.exit.animalsHint}>
                  <div className="flex flex-wrap gap-x-5">
                    {data.animals.map((a) => (
                      <Checkbox key={a.id} label={a.tag} checked={animalIds.includes(a.id)} onChange={(on) => setAnimalIds(on ? [...animalIds, a.id] : animalIds.filter((id) => id !== a.id))} />
                    ))}
                  </div>
                </Field>
              )}
              <Field label={m.form.quantity} required>
                <Input inputMode="numeric" value={animalIds.length ? String(animalIds.length) : qty} disabled={animalIds.length > 0} onChange={(e) => setQty(e.target.value.replace(/\D/g, ""))} />
              </Field>
              {dateField}
              <Field label={m.form.note}>
                <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
              </Field>
            </>
          )}
          {move === "close" && (
            <>
              <p className="text-body-md text-on-surface-variant">{m.close.lead}</p>
              <Checkbox label={m.close.sanitary} description={m.close.sanitaryHint} checked={sanitary} onChange={setSanitary} />
              {dateField}
            </>
          )}
        </div>
      </Modal>
    </div>
  );
}

// ── Traçabilité ─────────────────────────────────────────────────────────────────────────────────────

export function BatchTrace({ batchId, base }: { batchId: string; base: Base }) {
  const { m, f, lang } = useT(journey);
  const c = useT(common).m;
  const data = useScopedData(
    (db, s) => {
      const b = db.batches.find((x) => x.id === batchId && x.organizationId === s.organizationId);
      if (!b) return null;
      const batchInfo = (id: string) => {
        const x = db.batches.find((y) => y.id === id);
        if (!x) return null;
        const sales = db.sales.filter((y) => y.batchId === id);
        return { id, code: x.code, name: x.name, state: x.state, count: x.currentCount, sold: sales.reduce((t, y) => t + y.quantity, 0), visible: s.penIds.includes(x.penId) };
      };
      const receiptInfo = (id: string) => {
        const r = db.chickReceipts.find((y) => y.id === id);
        if (!r) return null;
        return { id, code: r.code, date: r.activityDate, quantity: r.quantity, supplier: db.suppliers.find((y) => y.id === r.supplierId)?.name ?? "—" };
      };
      const back = traceBackward(db, b.id);
      const roots = rootsOf(db, b.id);
      const forward = roots.map((root) => ({ root, nodes: traceForward(db, root).filter((n) => n.kind !== "birth" || root.id === b.id) }));
      const ids = new Set([b.id, ...back.filter((n) => n.type === "batch").map((n) => n.id), ...forward.flatMap((x) => [x.root, ...x.nodes]).filter((n) => n.type === "batch").map((n) => n.id)]);
      const rids = new Set([...back, ...roots].filter((n) => n.type === "receipt").map((n) => n.id));
      const mother = b.motherAnimalId ? db.animals.find((a) => a.id === b.motherAnimalId) : undefined;
      return {
        b: { id: b.id },
        back,
        forward,
        mother: mother?.tag,
        batches: Object.fromEntries([...ids].map((id) => [id, batchInfo(id)])),
        receipts: Object.fromEntries([...rids].map((id) => [id, receiptInfo(id)])),
      };
    },
    [batchId],
  );
  if (!data) return null;
  const receiptLine = (id: string) => {
    const r = data.receipts[id];
    if (!r) return "—";
    const vars = { code: r.code ?? "", date: formatDate(r.date), supplier: r.supplier, n: formatNumber(r.quantity, lang) };
    return r.code ? f(m.trace.receipt, vars) : f(m.trace.receiptNoCode, vars);
  };
  const batchLine = (id: string, current: boolean) => {
    const x = data.batches[id];
    if (!x) return null;
    const label = (
      <>
        <span className="font-mono">{x.code}</span> · {x.name}
      </>
    );
    return (
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {x.visible && !current ? (
          <Link href={`${base}/lots/${x.id}`} className="font-semibold text-primary underline-offset-2 hover:underline">
            {label}
          </Link>
        ) : (
          <span className="font-semibold">{label}</span>
        )}
        {current && <StatusPill tone="info">{m.trace.current}</StatusPill>}
        <StatusPill tone={x.state === "closed" ? "neutral" : "success"}>{c.batchState[x.state]}</StatusPill>
        <span className="font-mono text-body-sm text-on-surface-variant">
          {f(m.trace.present, { n: formatNumber(x.count, lang) })}
          {x.sold > 0 && ` · ${f(m.trace.sold, { n: formatNumber(x.sold, lang) })}`}
        </span>
      </span>
    );
  };
  const via = (kind?: string, q?: number) => (kind ? f(m.trace.via, { kind: m.trace.links[kind as keyof typeof m.trace.links], n: formatNumber(q ?? 0, lang) }) : null);
  const noLinks = data.back.length === 0 && data.forward.every((x) => x.nodes.length === 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="lg:self-start">
        <CardHeader title={m.trace.back} description={m.trace.backLead} />
        <ol className="space-y-3 p-5">
          <li>{batchLine(data.b.id, true)}</li>
          {data.mother && <li className="text-body-md text-on-surface-variant">{f(m.trace.mother, { tag: data.mother })}</li>}
          {data.back.length === 0 ? (
            <li className="text-body-md text-on-surface-variant">{m.trace.noOrigin}</li>
          ) : (
            data.back.map((n) => (
              <li key={`${n.type}:${n.id}`} className="border-l-2 border-outline-variant pl-3" style={{ marginLeft: `${(n.depth - 1) * 1}rem` }}>
                <p className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{via(n.kind, n.quantity)}</p>
                {n.type === "receipt" ? <p className="font-semibold">{receiptLine(n.id)}</p> : batchLine(n.id, false)}
              </li>
            ))
          )}
        </ol>
      </Card>
      <Card>
        <CardHeader title={m.trace.forward} description={m.trace.forwardLead} />
        {noLinks ? (
          <div className="p-5">
            <EmptyState title={m.trace.none} />
          </div>
        ) : (
          <div className="space-y-5 p-5">
            {data.forward.map(({ root, nodes }) => (
              <ol key={`${root.type}:${root.id}`} className="space-y-3">
                <li>{root.type === "receipt" ? <p className="font-semibold">{receiptLine(root.id)}</p> : batchLine(root.id, root.id === data.b.id)}</li>
                {nodes.map((n) => (
                  <li key={n.id} className="border-l-2 border-outline-variant pl-3" style={{ marginLeft: `${n.depth * 1}rem` }}>
                    <p className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{via(n.kind, n.quantity)}</p>
                    {batchLine(n.id, n.id === data.b.id)}
                  </li>
                ))}
              </ol>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

// ── Animaux identifiés ──────────────────────────────────────────────────────────────────────────────

const statusTone = (s: Animal["status"]) => (s === "present" ? "success" : s === "dead" ? "error" : "neutral");

export function BatchAnimals({ batchId }: { batchId: string }) {
  const { m, f, lang } = useT(journey);
  const c = useT(common).m;
  const { run, busy } = useCommand();
  const today = todayISO();
  const [modal, setModal] = useState<"register" | Animal | null>(null);
  const [tag, setTag] = useState("");
  const [sex, setSex] = useState<"female" | "male">("female");
  const [birthDate, setBirthDate] = useState("");
  const [bornAlive, setBornAlive] = useState("");
  const [stillborn, setStillborn] = useState("0");
  const [penId, setPenId] = useState("");
  const [name, setName] = useState("");
  const [date, setDate] = useState(today);

  const data = useScopedData(
    (db, s) => {
      const b = db.batches.find((x) => x.id === batchId && x.organizationId === s.organizationId);
      if (!b || !s.penIds.includes(b.penId)) return null;
      const animals = db.animals.filter((a) => a.batchId === b.id).sort((a, z) => (a.status === z.status ? a.tag.localeCompare(z.tag) : a.status === "present" ? -1 : 1));
      const litters = (id: string) => db.batches.filter((x) => x.motherAnimalId === id).map((x) => ({ id: x.id, code: x.code }));
      return {
        b: { ...b } as Batch,
        profile: profileById(db, b.profileId),
        animals: animals.map((a) => ({ ...a, litters: litters(a.id) })),
        pens: pensFor(db, s, b.profileId),
      };
    },
    [batchId],
  );
  if (!data) return null;
  const { b, profile } = data;
  const closed = b.state === "closed";
  const canFarrow = !!profile?.events.includes("farrowing") && !closed;
  const present = data.animals.filter((a) => a.status === "present").length;
  const openFarrow = (a: Animal) => {
    setBornAlive("");
    setStillborn("0");
    setPenId(b.penId);
    setName("");
    setDate(today);
    setModal(a);
  };
  const openRegister = () => {
    setTag("");
    setSex("female");
    setBirthDate("");
    setModal("register");
  };
  const submit = async () => {
    if (modal === "register") {
      const r = await run({ type: "animal.register", payload: { batchId: b.id, tag, sex, birthDate: birthDate || undefined } }, { success: m.animals.done });
      if (r.ok) setModal(null);
    } else if (modal) {
      const r = await run(
        { type: "batch.farrow", payload: { batchId: b.id, motherAnimalId: modal.id, bornAlive: Number(bornAlive), stillborn: Number(stillborn || 0), activityDate: date, penId: penId || undefined, name: name.trim() || undefined } },
        { success: m.farrow.done },
      );
      if (r.ok) setModal(null);
    }
  };

  return (
    <Card>
      <CardHeader
        title={m.animals.title}
        description={`${m.animals.lead} ${f(m.animals.count, { n: formatNumber(present, lang), total: formatNumber(b.currentCount, lang) })}`}
        action={
          !closed && (
            <Button size="sm" icon={<Tag className="size-4" />} onClick={openRegister}>
              {m.actions.register}
            </Button>
          )
        }
      />
      {data.animals.length === 0 ? (
        <div className="p-5">
          <EmptyState title={m.animals.empty} />
        </div>
      ) : (
        <ul className="divide-y divide-outline-variant">
          {data.animals.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-body-lg font-semibold">{a.tag}</span>
                  <span className="text-body-md text-on-surface-variant">{m.animals.sexes[a.sex]}</span>
                  <StatusPill tone={statusTone(a.status)}>{m.animals.statuses[a.status]}</StatusPill>
                </span>
                <span className="block font-mono text-body-sm text-on-surface-variant">
                  {f(m.animals.entered, { date: formatDate(a.enteredAt) })}
                  {a.exitedAt && ` · ${f(m.animals.exited, { date: formatDate(a.exitedAt) })}`}
                  {a.litters.length > 0 && ` · ${f(m.animals.litters, { n: a.litters.length })} (${a.litters.map((x) => x.code).join(", ")})`}
                </span>
              </span>
              {canFarrow && a.status === "present" && a.sex === "female" && (
                <Button size="sm" variant="secondary" icon={<Baby className="size-4" />} onClick={() => openFarrow(a)}>
                  {m.actions.farrow}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal === "register" ? m.actions.register : modal ? f(m.farrow.title, { tag: modal.tag }) : ""}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModal(null)}>
              {c.actions.cancel}
            </Button>
            <Button loading={busy} disabled={modal === "register" ? !tag.trim() : !(Number(bornAlive) > 0)} onClick={submit}>
              {c.actions.confirm}
            </Button>
          </>
        }
      >
        {modal === "register" ? (
          <div className="space-y-4">
            <Field label={m.animals.tag} required>
              <Input value={tag} onChange={(e) => setTag(e.target.value)} autoCapitalize="characters" />
            </Field>
            <Field label={m.animals.sex}>
              <Segmented
                label={m.animals.sex}
                value={sex}
                onChange={setSex}
                options={[
                  { value: "female", label: m.animals.sexes.female },
                  { value: "male", label: m.animals.sexes.male },
                ]}
              />
            </Field>
            <Field label={m.animals.birthDate}>
              <Input type="date" value={birthDate} max={today} onChange={(e) => setBirthDate(e.target.value)} />
            </Field>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-body-md text-on-surface-variant">{m.farrow.lead}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={m.farrow.bornAlive} required>
                <Input inputMode="numeric" value={bornAlive} onChange={(e) => setBornAlive(e.target.value.replace(/\D/g, ""))} />
              </Field>
              <Field label={m.farrow.stillborn}>
                <Input inputMode="numeric" value={stillborn} onChange={(e) => setStillborn(e.target.value.replace(/\D/g, ""))} />
              </Field>
            </div>
            <Field label={m.form.pen}>
              <Select value={penId} onChange={(e) => setPenId(e.target.value)}>
                {data.pens.map((p) => (
                  <option key={p.id} value={p.id}>
                    {f(m.form.penOption, { pen: p.name, agency: p.agency, free: formatNumber(p.free, lang) })}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={m.form.name}>
              <Input value={name} placeholder={modal ? f(m.farrow.defaultName, { tag: modal.tag }) : ""} onChange={(e) => setName(e.target.value)} />
            </Field>
            <Field label={m.form.date} required>
              <Input type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </div>
        )}
      </Modal>
    </Card>
  );
}
