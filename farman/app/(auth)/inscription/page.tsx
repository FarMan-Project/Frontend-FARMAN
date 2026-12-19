"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, PasswordInput, Select } from "@/components/ui/Field";
import { Stepper } from "@/components/ui/Tabs";
import { useLang, useT } from "@/lib/i18n/provider";
import { auth } from "@/lib/i18n/messages/auth";
import { useSession } from "@/lib/session";
import { call } from "@/lib/sync/engine";
import { initDb } from "@/lib/mock/db";
import { uid } from "@/lib/mock/util";
import type { Lang } from "@/lib/domain/types";
import { DEFAULT_ACTIVITY_TYPES, activityTypeLabel } from "@/lib/domain/activityTypes";
import { REGIONS, citiesOfRegion, findCity, type RegionCode } from "@/lib/geo/localities";

export default function RegisterPage() {
  const { m } = useT(auth);
  const r = m.register;
  const { lang } = useLang();
  const { loginAs } = useSession();
  const router = useRouter();
  const requestId = useRef(uid("req"));
  const [step, setStep] = useState(0);
  const [v, setV] = useState({ name: "", email: "", phone: "", password: "", organizationName: "", longName: "", activityTypeCode: "", region: "", cityId: "", language: lang as Lang, terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));

  const s1 = z.object({ name: z.string().trim().min(2, r.errors.name), email: z.string().trim().email(r.errors.email), password: z.string().min(8, r.errors.password) });
  const s2 = z.object({
    organizationName: z.string().trim().min(2, r.errors.organizationName),
    activityTypeCode: z.string().min(1, r.errors.activity),
    region: z.string().min(1, r.errors.region),
    cityId: z.string().min(1, r.errors.city),
  });
  const city = findCity(v.cityId);

  const validate = (schema: z.ZodTypeAny) => {
    const p = schema.safeParse(v);
    if (p.success) return (setErrors({}), true);
    const e: Record<string, string> = {};
    p.error.issues.forEach((i) => (e[String(i.path[0])] = i.message));
    setErrors(e);
    return false;
  };

  const submit = async () => {
    if (!v.terms) return setErrors({ terms: r.termsError });
    setBusy(true);
    try {
      await initDb();
      // Same requestId on a double click: the server returns the same organization (idempotent).
      const res = await call({ userId: null, organizationId: null }, { type: "auth.register", payload: { requestId: requestId.current, name: v.name, email: v.email, phone: v.phone, password: v.password, organizationName: v.organizationName, longName: v.longName, activityTypeCode: v.activityTypeCode, cityId: v.cityId, language: v.language } });
      if (res.status !== "confirmed") {
        setErrors({ form: res.message === "email_taken" ? r.errors.email_taken : r.errors.generic });
        if (res.message === "email_taken") setStep(0);
        return;
      }
      const userId = res.message === "duplicate" ? undefined : res.message;
      // La demande est en attente : la session mène à /demande jusqu'à la décision de la plateforme.
      if (userId) router.push(loginAs(userId));
    } catch {
      setErrors({ form: r.errors.generic });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h1 className="font-serif text-[2.4rem] font-bold leading-tight sm:text-[2.8rem]">{r.title}</h1>
      <p className="mt-2 text-body-lg text-on-surface-variant">{r.lead}</p>
      <div className="mt-8">
        <Stepper steps={[r.steps.account, r.steps.organization, r.steps.confirm]} current={step} />
      </div>
      <div className="mt-8 space-y-5">
        {step === 0 && (
          <>
            <Field label={r.name} required error={errors.name}>
              <Input value={v.name} onChange={set("name")} autoComplete="name" />
            </Field>
            <Field label={r.email} required error={errors.email}>
              <Input type="email" value={v.email} onChange={set("email")} autoComplete="email" />
            </Field>
            <Field label={r.phone}>
              <Input type="tel" value={v.phone} onChange={set("phone")} autoComplete="tel" placeholder="+237 6XX XX XX XX" />
            </Field>
            <Field label={r.password} required hint={r.passwordHint} error={errors.password}>
              <PasswordInput value={v.password} onChange={set("password")} autoComplete="new-password" />
            </Field>
          </>
        )}
        {step === 1 && (
          <>
            <Field label={r.organizationName} required error={errors.organizationName}>
              <Input value={v.organizationName} onChange={set("organizationName")} placeholder="Ferme des Collines" />
            </Field>
            <Field label={r.longName} hint={r.longNameHint}>
              <Input value={v.longName} onChange={set("longName")} />
            </Field>
            <Field label={r.activity} required error={errors.activityTypeCode}>
              <Select value={v.activityTypeCode} onChange={set("activityTypeCode")}>
                <option value="">{r.choose}</option>
                {DEFAULT_ACTIVITY_TYPES.filter((t) => !t.archived).map((t) => (
                  <option key={t.code} value={t.code}>
                    {activityTypeLabel(t, lang)}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={r.region} required error={errors.region}>
                <Select value={v.region} onChange={(e) => setV((x) => ({ ...x, region: e.target.value, cityId: "" }))}>
                  <option value="">{r.choose}</option>
                  {REGIONS.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.name[lang]}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={r.city} required error={errors.cityId}>
                <Select value={v.cityId} onChange={set("cityId")} disabled={!v.region}>
                  <option value="">{v.region ? r.choose : r.cityFirst}</option>
                  {v.region &&
                    citiesOfRegion(v.region as RegionCode).map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </Select>
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={r.currency} hint={r.currencyHint}>
                <Input value="XAF (FCFA)" readOnly disabled />
              </Field>
              <Field label={r.language}>
                <Select value={v.language} onChange={set("language")}>
                  <option value="fr">Français</option>
                  <option value="en">English</option>
                </Select>
              </Field>
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <div className="rounded-md border border-outline-variant bg-surface-lowest p-5">
              <p className="text-label-sm font-semibold uppercase tracking-wider text-on-surface-variant">{r.summary}</p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body-md">
                <dt className="text-on-surface-variant">{r.name}</dt>
                <dd className="font-semibold">{v.name}</dd>
                <dt className="text-on-surface-variant">{r.email}</dt>
                <dd className="font-semibold">{v.email}</dd>
                <dt className="text-on-surface-variant">{r.organizationName}</dt>
                <dd className="font-semibold">{v.organizationName}</dd>
                <dt className="text-on-surface-variant">{r.activity}</dt>
                <dd className="font-semibold">{activityTypeLabel(DEFAULT_ACTIVITY_TYPES.find((t) => t.code === v.activityTypeCode) ?? { name: "", nameEn: "" }, lang)}</dd>
                <dt className="text-on-surface-variant">{r.city}</dt>
                <dd className="font-semibold">{city ? `${city.name}, Cameroun` : ""}</dd>
                <dt className="text-on-surface-variant">{r.currency}</dt>
                <dd className="font-mono font-semibold">XAF</dd>
              </dl>
            </div>
            <Checkbox label={r.terms} checked={v.terms} onChange={(t) => setV((x) => ({ ...x, terms: t }))} />
            {errors.terms && (
              <p role="alert" className="text-body-sm font-semibold text-error">
                {errors.terms}
              </p>
            )}
          </>
        )}
        {errors.form && (
          <p role="alert" className="rounded-md bg-error-container px-4 py-3 text-body-md font-semibold text-on-error-container">
            {errors.form}
          </p>
        )}
        <div className="flex gap-3 pt-2">
          {step > 0 && (
            <Button variant="secondary" size="lg" onClick={() => setStep(step - 1)}>
              {r.back}
            </Button>
          )}
          {step < 2 ? (
            <Button size="lg" className="flex-1" onClick={() => validate(step === 0 ? s1 : s2) && setStep(step + 1)}>
              {r.next}
            </Button>
          ) : (
            <Button size="lg" className="flex-1" loading={busy} onClick={submit}>
              {r.submit}
            </Button>
          )}
        </div>
      </div>
      <p className="mt-8 text-body-md text-on-surface-variant">
        {r.already}{" "}
        <Link href="/connexion" className="font-semibold text-primary underline-offset-4 hover:underline">
          {r.login}
        </Link>
      </p>
    </div>
  );
}
