"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { help } from "@/lib/i18n/messages/pages";
import { PageIntro } from "@/components/site/PageIntro";
import { EmptyState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";

type Cat = keyof (typeof help)["fr"]["categories"];

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function HelpPage() {
  const { m, f } = useT(help);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const articles = useMemo(() => Object.entries(m.articles).map(([id, a]) => ({ id, ...a, cat: a.cat as Cat })), [m]);
  const results = articles.filter((a) => (cat === "all" || a.cat === cat) && (!q.trim() || normalize(a.q + " " + a.a).includes(normalize(q.trim()))));
  const counts = (c: Cat) => articles.filter((a) => a.cat === c).length;
  return (
    <>
      <PageIntro eyebrow={m.eyebrow} title={m.title} lead="">
        <label className="relative mt-2 block">
          <span className="sr-only">{m.search}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={m.search} className="h-14 w-full rounded-full border border-outline bg-surface-lowest pl-12 pr-4 text-body-lg focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/25" />
        </label>
      </PageIntro>
      <section className="bg-surface pb-16">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
            <button type="button" onClick={() => setCat("all")} aria-pressed={cat === "all"} className={cn("h-11 shrink-0 rounded-full border px-5 text-label-lg font-semibold", cat === "all" ? "border-primary bg-primary text-on-primary" : "border-outline-variant hover:border-outline")}>
              {m.all}
            </button>
            {(Object.keys(m.categories) as Cat[]).map((c) => (
              <button key={c} type="button" onClick={() => setCat(c)} aria-pressed={cat === c} className={cn("h-11 shrink-0 rounded-full border px-5 text-label-lg font-semibold", cat === c ? "border-primary bg-primary text-on-primary" : "border-outline-variant hover:border-outline")}>
                {m.categories[c]} <span className="ml-1 font-mono text-label-sm opacity-70">{counts(c)}</span>
              </button>
            ))}
          </div>
          <div className="mt-8 grid gap-10 md:grid-cols-12">
            <h2 className="font-serif text-headline-lg md:col-span-3">{m.popular}</h2>
            <div className="md:col-span-9">
              {results.length === 0 ? (
                <EmptyState
                  title={f(m.noResult, { q })}
                  action={
                    <Button href="/contact" variant="secondary">
                      {m.noResultCta}
                    </Button>
                  }
                />
              ) : (
                <ul className="divide-y divide-outline-variant border-y border-outline-variant">
                  {results.map((a) => (
                    <li key={a.id}>
                      <button type="button" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? null : a.id)} className="flex w-full items-start justify-between gap-4 py-5 text-left">
                        <span>
                          <span className="block font-mono text-label-sm uppercase tracking-wider text-terracotta">{m.categories[a.cat]}</span>
                          <span className="mt-1 block font-serif text-headline-sm">{a.q}</span>
                        </span>
                        <ChevronDown className={cn("mt-6 size-5 shrink-0 transition-transform duration-300", open === a.id && "rotate-180")} />
                      </button>
                      <AnimatePresence initial={false}>
                        {open === a.id && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                            <p className="max-w-3xl pb-6 text-body-lg text-on-surface-variant">{a.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-10 flex flex-wrap items-center gap-4 rounded-[20px] bg-surface-low p-6">
                <p className="font-serif text-headline-sm">{m.contactCta}</p>
                <Button href="/contact" className="rounded-full">
                  {m.noResultCta}
                </Button>
              </div>
            </div>
          </div>
          <div className="mt-20 grid gap-8 border-t border-outline-variant pt-12 md:grid-cols-2">
            <section id="legal" className="scroll-mt-28">
              <h2 className="font-serif text-headline-md">{m.legalTitle}</h2>
              <p className="mt-3 text-body-lg text-on-surface-variant">{m.legal}</p>
            </section>
            <section id="credits" className="scroll-mt-28">
              <h2 className="font-serif text-headline-md">{m.creditsTitle}</h2>
              <p className="mt-3 text-body-lg text-on-surface-variant">{m.credits}</p>
              <Link href="https://unsplash.com/license" className="mt-3 inline-block font-semibold underline underline-offset-4" target="_blank" rel="noreferrer">
                unsplash.com/license
              </Link>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
