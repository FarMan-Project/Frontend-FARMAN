"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { pricing } from "@/lib/i18n/messages/pages";
import { PageIntro } from "@/components/site/PageIntro";
import { Reveal } from "@/components/landing/motion";

export default function PricingPage() {
  const { m } = useT(pricing);
  const [openFaq, setOpenFaq] = useState<string | null>("q1");
  const plans = [
    { k: "pilot" as const, highlight: false },
    { k: "organization" as const, highlight: true },
    { k: "group" as const, highlight: false },
  ];
  const v = m.values;
  const rows: [string, string, string, string][] = [
    [m.rows.organizations, v.one, v.one, v.many],
    [m.rows.supervisors, v.three, v.unlimited, v.unlimited],
    [m.rows.offline, v.yes, v.yes, v.yes],
    [m.rows.stocks, v.yes, v.yes, v.yes],
    [m.rows.sales, "—", v.yes, v.yes],
    [m.rows.health, "—", v.yes, v.yes],
    [m.rows.support, v.onboarding, v.assisted, v.dedicated],
  ];
  return (
    <>
      <PageIntro eyebrow={m.eyebrow} title={m.title} lead={m.lead} />
      <section className="bg-surface pb-20">
        <div className="mx-auto grid max-w-[1400px] gap-5 px-5 md:grid-cols-3 md:px-10">
          {plans.map((p, i) => {
            const plan = m.plans[p.k];
            return (
              <Reveal key={p.k} delay={i * 0.08}>
                <article className={cn("relative flex h-full flex-col rounded-[24px] border p-7", p.highlight ? "border-navy bg-navy text-white" : "border-outline-variant bg-surface-lowest")}>
                  {p.highlight && <span className="absolute right-6 top-6 rounded-full bg-terracotta px-3 py-1 text-label-sm font-semibold text-white">{m.popular}</span>}
                  <h2 className="font-serif text-headline-lg">{plan.name}</h2>
                  <p className={cn("mt-2 text-body-lg", p.highlight ? "text-white/75" : "text-on-surface-variant")}>{plan.desc}</p>
                  <p className="mt-8 font-serif text-[2.6rem] font-bold leading-none">{m.quote}</p>
                  <p className={cn("mt-1 font-mono text-body-sm", p.highlight ? "text-white/60" : "text-on-surface-variant")}>{m.perOrganization}</p>
                  <ul className="mt-8 flex-1 space-y-3">
                    {[plan.f1, plan.f2, plan.f3, plan.f4].map((f) => (
                      <li key={f} className="flex items-start gap-3 text-body-lg">
                        <Check className={cn("mt-0.5 size-5 shrink-0", p.highlight ? "text-sand" : "text-success")} /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link href={`/contact?sujet=${p.k}`} className={cn("mt-8 inline-flex h-12 items-center justify-center rounded-full font-semibold transition-colors", p.highlight ? "bg-terracotta text-white hover:brightness-110" : "border border-outline hover:bg-surface-low")}>
                    {m.choose}
                  </Link>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>
      <section className="bg-surface pb-24">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <h2 className="font-serif text-headline-lg">{m.compare}</h2>
          <div className="mt-6 overflow-x-auto rounded-[18px] border border-outline-variant">
            <table className="w-full min-w-[640px] text-left">
              <thead className="bg-surface-low">
                <tr>
                  <th scope="col" className="px-5 py-4 text-label-sm uppercase tracking-wider text-on-surface-variant">{m.feature}</th>
                  {plans.map((p) => (
                    <th key={p.k} scope="col" className="px-5 py-4 font-serif text-title-md">
                      {m.plans[p.k].name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-surface-lowest">
                {rows.map((r) => (
                  <tr key={r[0]} className="border-t border-outline-variant">
                    <th scope="row" className="px-5 py-4 text-body-lg font-semibold">{r[0]}</th>
                    {r.slice(1).map((c, i) => (
                      <td key={i} className="px-5 py-4 text-body-lg text-on-surface-variant">
                        {c === v.yes ? (
                          <span className="inline-flex items-center gap-1.5 text-success">
                            <Check className="size-4" /> {c}
                          </span>
                        ) : (
                          c
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-20 grid gap-10 md:grid-cols-12">
            <h2 className="font-serif text-headline-lg md:col-span-4">{m.faqTitle}</h2>
            <ul className="divide-y divide-outline-variant border-y border-outline-variant md:col-span-8">
              {(["q1", "q2", "q3"] as const).map((q) => (
                <li key={q}>
                  <button type="button" aria-expanded={openFaq === q} onClick={() => setOpenFaq(openFaq === q ? null : q)} className="flex w-full items-center justify-between gap-4 py-5 text-left font-serif text-headline-sm">
                    {m.faq[q].q}
                    <ChevronDown className={cn("size-5 shrink-0 transition-transform duration-300", openFaq === q && "rotate-180")} />
                  </button>
                  <div className={cn("grid transition-all duration-300", openFaq === q ? "grid-rows-[1fr] pb-5" : "grid-rows-[0fr]")}>
                    <p className="overflow-hidden text-body-lg text-on-surface-variant">{m.faq[q].a}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
