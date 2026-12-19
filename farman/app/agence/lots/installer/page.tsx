"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Info, PackageOpen, Share2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { NumberStepper } from "@/components/ui/NumberStepper";
import { EmptyState, PageSkeleton } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { sup } from "@/lib/i18n/messages/supervisor";
import { common, errorText } from "@/lib/i18n/messages/common";
import { journey } from "@/lib/i18n/messages/journey";
import { useScopedData } from "@/lib/services/scope";
import { useCommand } from "@/lib/services/useCommand";
import { penOccupancy } from "@/lib/domain/rules";
import { uid } from "@/lib/mock/util";
import { formatDate, formatNumber, todayISO } from "@/lib/format";
import { findPen, profileIdOf } from "@/lib/domain/spaces";
import { textIn } from "@/lib/domain/profiles";

export default function InstallPage() {
  const { m, f, lang } = useT(sup);
  const t = m.install;
  const c = useT(common).m;
  const j = useT(journey).m;
  const router = useRouter();
  const toast = useToast();
  const { run, busy } = useCommand();
  const [receiptId, setReceiptId] = useState<string | "none" | "">("");
  const [chosenProfile, setChosenProfile] = useState("");
  const [breedId, setBreedId] = useState("");
  const [hatch, setHatch] = useState(todayISO());
  const [estimated, setEstimated] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [penId, setPenId] = useState("");
  const [waiver, setWaiver] = useState("");
  const [name, setName] = useState("");
  const data = useScopedData((db, s) => ({
    // Réceptions sans plan : installation directe. Réceptions réparties : seules les parts de mes agences (D9).
    receipts: db.chickReceipts
      .filter((x) => x.organizationId === s.organizationId && !x.installedBatchId && !db.allocations.some((a) => a.receiptId === x.id && a.status !== "cancelled"))
      .map((x) => ({ x, breed: db.breeds.find((b) => b.id === x.breedId)?.name ?? "" })),
    shares: db.allocations
      .filter((a) => a.organizationId === s.organizationId && a.status === "planned" && s.agencyIds.includes(a.agencyId))
      .map((a) => {
        const x = db.chickReceipts.find((r) => r.id === a.receiptId)!;
        return { a, x, breed: db.breeds.find((b) => b.id === x.breedId)?.name ?? "", agency: db.agencies.find((g) => g.id === a.agencyId)?.name ?? "" };
      }),
    breeds: db.breeds.filter((b) => b.organizationId === s.organizationId && !b.archived),
    profiles: db.profiles.filter((x) => x.organizationId === s.organizationId && x.enabled),
    pens: s.penIds
      .map((id) => findPen(db, id)!)
      .filter((p) => p && p.state === "active")
      .map((p) => ({ p, profileId: profileIdOf(db, p), free: Math.max(0, p.capacity - penOccupancy(p, db.batches)) })),
  }));
  if (!data) return <PageSkeleton />;
  const share = data.shares.find((r) => `alc:${r.a.id}` === receiptId);
  const receipt = share?.x ?? data.receipts.find((r) => r.x.id === receiptId)?.x;
  const maxCount = share ? share.a.quantity : receipt?.quantity;
  const profileId = receipt?.profileId ?? (chosenProfile || data.profiles[0]?.id || "");
  const profile = data.profiles.find((x) => x.id === profileId);
  const profileName = (id: string) => {
    const x = data.profiles.find((p) => p.id === id);
    return x ? textIn(x.name, lang) : "—";
  };
  // Seuls les enclos rattachés au profil du lot l'accueillent.
  // Une part s'installe dans un enclos de l'agence à qui elle revient.
  const pens = data.pens.filter((x) => (!x.profileId || x.profileId === profileId) && (!share || x.p.agencyId === share.a.agencyId));
  const pen = pens.find((x) => x.p.id === penId);
  const over = pen && count ? count > pen.free : false;

  const submit = async () => {
    if (!receiptId) return toast({ kind: "error", title: `${t.receipt} : ${c.states.required}` });
    if (!count) return toast({ kind: "error", title: c.errors.invalid_quantity });
    if (maxCount && count > maxCount) return toast({ kind: "error", title: c.errors.exceeds_received });
    if (!pen) return toast({ kind: "error", title: `${t.pen} : ${c.states.required}` });
    if (over && waiver.trim().length < 3) return toast({ kind: "error", title: c.errors.capacity_exceeded });
    const bid = uid("bat");
    const r = await run(
      { type: "batch.install", payload: { batchId: bid, chickReceiptId: share ? undefined : receipt?.id, allocationId: share?.a.id, profileId, breedId: receipt?.breedId ?? breedId, hatchDate: hatch, hatchEstimated: estimated, count, penId: pen.p.id, name, waiverReason: over ? waiver : undefined } },
      { success: t.saved, queued: t.savedPending },
    );
    if (r.ok) router.push(r.queued ? "/agence/synchronisation" : `/agence/lots/${bid}`);
    else if (r.error) toast({ kind: "error", title: errorText(c.errors, r.error) });
  };

  if (data.pens.length === 0) return <EmptyState title={t.noPen} body={m.day.noPensHint} />;

  return (
    <div className="space-y-5 lg:max-w-3xl">
      <header>
        <h1 className="font-serif text-[2rem] font-bold leading-tight">{t.title}</h1>
        <p className="text-body-md text-on-surface-variant">{t.lead}</p>
      </header>
      {data.shares.length > 0 && (
        <fieldset className="space-y-2">
          <legend className="mb-1 text-label-md font-semibold">{j.install.shares}</legend>
          <p className="mb-2 text-body-sm text-on-surface-variant">{j.install.sharesLead}</p>
          {data.shares.map(({ a, x, breed, agency }) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={receiptId === `alc:${a.id}`}
              onClick={() => (setReceiptId(`alc:${a.id}`), setCount(a.quantity), setHatch(x.activityDate), setPenId(""))}
              className={cn("flex min-h-16 w-full items-center gap-3 rounded-md border px-4 py-3 text-left transition-app", receiptId === `alc:${a.id}` ? "border-primary bg-primary-container/40" : "border-terracotta/40 bg-surface-lowest")}
            >
              <Share2 className="size-6 shrink-0 text-terracotta" />
              <span className="flex-1">
                <span className="block font-semibold">
                  {f(j.install.share, { code: x.code ?? "—", n: formatNumber(a.quantity, lang) })} · {breed}
                </span>
                <span className="block text-body-sm text-on-surface-variant">
                  {agency} · {profileName(x.profileId)} · {formatDate(x.activityDate)}
                </span>
              </span>
            </button>
          ))}
        </fieldset>
      )}
      <fieldset className="space-y-2">
        <legend className="mb-2 text-label-md font-semibold">{t.receipt}</legend>
        {data.receipts.map(({ x, breed }) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={receiptId === x.id}
            onClick={() => (setReceiptId(x.id), setCount(x.quantity), setHatch(x.activityDate), setPenId(""))}
            className={cn("flex min-h-16 w-full items-center gap-3 rounded-md border px-4 py-3 text-left transition-app", receiptId === x.id ? "border-primary bg-primary-container/40" : "border-outline-variant bg-surface-lowest")}
          >
            <PackageOpen className="size-6 shrink-0 text-terracotta" />
            <span className="flex-1">
              <span className="block font-semibold">
                {formatNumber(x.quantity, lang)} · {breed}
              </span>
              <span className="block text-body-sm text-on-surface-variant">
                {profileName(x.profileId)} · {formatDate(x.activityDate)}
              </span>
            </span>
          </button>
        ))}
        <button
          type="button"
          aria-pressed={receiptId === "none"}
          onClick={() => setReceiptId("none")}
          className={cn("flex min-h-14 w-full items-center rounded-md border border-dashed px-4 text-left text-body-md transition-app", receiptId === "none" ? "border-primary bg-primary-container/40" : "border-outline")}
        >
          {t.noReceipt}
        </button>
      </fieldset>

      {receiptId === "none" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t.profile}>
            <Select value={profileId} onChange={(e) => (setChosenProfile(e.target.value), setBreedId(""), setPenId(""))}>
              {data.profiles.map((x) => (
                <option key={x.id} value={x.id}>
                  {textIn(x.name, lang)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t.breed}>
            <Select value={breedId} onChange={(e) => setBreedId(e.target.value)}>
              <option value="">—</option>
              {data.breeds
                .filter((b) => b.profileId === profileId)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
            </Select>
          </Field>
        </div>
      )}

      {receiptId && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.hatch}>
              <Input type="date" value={hatch} max={todayISO()} onChange={(e) => setHatch(e.target.value)} />
            </Field>
            <div className="flex items-end pb-2">
              <Checkbox label={t.estimated} checked={estimated} onChange={setEstimated} />
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-label-md font-semibold">{t.received}</p>
            <NumberStepper label={t.received} value={count} onChange={setCount} step={10} max={maxCount} unit={profile ? textIn(profile.countingUnit, lang) : c.units.birds} />
            {maxCount !== undefined && <p className="mt-1 text-body-sm text-on-surface-variant">{f(t.max, { n: formatNumber(maxCount, lang) })}</p>}
          </div>
          <fieldset>
            <legend className="mb-2 text-label-md font-semibold">{t.pen}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {pens.map(({ p, free }) => {
                const tooSmall = !!count && count > free;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={penId === p.id}
                    onClick={() => setPenId(p.id)}
                    className={cn("flex min-h-16 items-center justify-between rounded-md border px-4 text-left transition-app", penId === p.id ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-lowest")}
                  >
                    <span className="font-semibold">{p.name}</span>
                    <span className={cn("text-label-md font-semibold", penId !== p.id && tooSmall && "text-warning")}>{tooSmall ? t.full : f(t.available, { n: formatNumber(free, lang) })}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          {over && pen && (
            <Field label={t.waiver} required hint={f(t.waiverHint, { n: formatNumber(pen.free, lang) })}>
              <Textarea value={waiver} onChange={(e) => setWaiver(e.target.value)} />
            </Field>
          )}
          <Field label={t.name}>
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <p className="flex items-start gap-2 rounded-md bg-surface-low px-4 py-3 text-body-md text-on-surface-variant">
            <Info className="mt-0.5 size-4 shrink-0" /> {t.deadOnArrival}
          </p>
          <Button size="lg" full loading={busy} onClick={submit}>
            {t.submit}
          </Button>
        </>
      )}
    </div>
  );
}
