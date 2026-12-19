"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Info, RotateCcw, ShieldCheck, Smartphone, Monitor } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { contact, demo } from "@/lib/i18n/messages/pages";
import { PageIntro } from "@/components/site/PageIntro";
import { ContactForm } from "@/components/site/ContactForm";
import { EASE } from "@/components/landing/motion";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { getDb, initDb, resetDb } from "@/lib/mock/db";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/mock/seed";
import { useSession } from "@/lib/session";

type Tab = "tour" | "account" | "request";
const TOUR_IMAGES = ["/images/field-rows.webp", "/images/farmer-field.webp", "/images/hens-grass.webp", "/images/egg-tray.webp", "/images/grain.webp", "/images/hens-feeder.webp"];

function Tour() {
  const { m, f } = useT(demo);
  const [i, setI] = useState(0);
  const keys = ["s1", "s2", "s3", "s4", "s5", "s6"] as const;
  const step = m.tour.steps[keys[i]];
  return (
    <div className="grid gap-8 md:grid-cols-12 md:items-center">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] md:col-span-7">
        <AnimatePresence mode="popLayout">
          <motion.div key={i} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EASE }} className="absolute inset-0">
            <Image src={TOUR_IMAGES[i]} alt="" fill sizes="(min-width:768px) 55vw, 100vw" className="photo-grade object-cover" />
          </motion.div>
        </AnimatePresence>
        <span className="absolute left-4 top-4 rounded-full bg-surface-lowest/90 px-3 py-1 font-mono text-label-sm">{f(m.tour.progress, { n: i + 1, total: keys.length })}</span>
      </div>
      <div className="md:col-span-5">
        <div className="mb-6 flex gap-1.5" aria-hidden>
          {keys.map((k, j) => (
            <span key={k} className="h-1 flex-1 overflow-hidden rounded-full bg-surface-highest">
              <motion.span className="block h-full bg-terracotta" initial={false} animate={{ width: j <= i ? "100%" : "0%" }} transition={{ duration: 0.4 }} />
            </span>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            <p className="font-mono text-[3rem] leading-none text-terracotta">0{i + 1}</p>
            <h3 className="mt-4 font-serif text-headline-lg">{step.title}</h3>
            <p className="mt-3 text-body-lg text-on-surface-variant">{step.body}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-8 flex gap-3">
          <Button variant="secondary" icon={<ArrowLeft className="size-4" />} disabled={i === 0} onClick={() => setI(i - 1)}>
            {m.tour.prev}
          </Button>
          <Button icon={<ArrowRight className="size-4" />} disabled={i === keys.length - 1} onClick={() => setI(i + 1)}>
            {m.tour.next}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Accounts() {
  const { m, f } = useT(demo);
  const { loginAs } = useSession();
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  const open = async (email: string) => {
    setBusy(email);
    await initDb();
    const user = getDb().users.find((u) => u.email === email);
    if (user) router.push(loginAs(user.id));
  };
  const cards = [
    { email: DEMO_ACCOUNTS.businessOwner, icon: <Monitor className="size-5" />, ...m.account.owner, primary: true },
    { email: DEMO_ACCOUNTS.agencyManager, icon: <Smartphone className="size-5" />, ...m.account.supervisor, primary: true },
    { email: DEMO_ACCOUNTS.admin, icon: <ShieldCheck className="size-5" />, ...m.account.admin, primary: false },
  ];
  return (
    <div>
      <div className="mb-6 flex items-start gap-3 rounded-md bg-primary-container px-4 py-3 text-on-primary-container">
        <Info className="mt-0.5 size-5 shrink-0" />
        <p className="text-body-md">
          {m.account.banner} {m.account.body}
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <li key={c.email} className="flex flex-col rounded-[20px] border border-outline-variant bg-surface-lowest p-6">
            <span className="flex size-11 items-center justify-center rounded-full bg-tertiary-container text-on-tertiary-container">{c.icon}</span>
            <h3 className="mt-5 font-serif text-headline-sm">{c.title}</h3>
            <p className="mt-2 flex-1 text-body-md text-on-surface-variant">{c.body}</p>
            <p className="mt-4 font-mono text-body-sm text-on-surface-variant">{f(m.account.credentials, { email: c.email, password: DEMO_PASSWORD })}</p>
            <Button className="mt-5" variant={c.primary ? "primary" : "secondary"} loading={busy === c.email} onClick={() => open(c.email)}>
              {c.cta}
            </Button>
          </li>
        ))}
      </ul>
      <Button
        variant="ghost"
        className="mt-6"
        icon={<RotateCcw className="size-4" />}
        onClick={async () => {
          await resetDb();
          toast({ kind: "info", title: m.account.resetDone });
        }}
      >
        {m.account.reset}
      </Button>
    </div>
  );
}

export default function DemoPage() {
  const { m } = useT(demo);
  const c = useT(contact).m;
  const [tab, setTab] = useState<Tab>("account");
  return (
    <>
      <PageIntro eyebrow={m.eyebrow} title={m.title} lead={m.lead} />
      <section className="bg-surface pb-24">
        <div className="mx-auto max-w-[1400px] px-5 md:px-10">
          <div role="tablist" className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-outline-variant bg-surface-lowest p-1 md:w-fit">
            {(["tour", "account", "request"] as Tab[]).map((t) => (
              <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={cn("relative h-11 shrink-0 rounded-full px-6 text-label-lg font-semibold", tab === t ? "text-on-primary" : "text-on-surface-variant hover:text-on-surface")}>
                {tab === t && <motion.span layoutId="demo-tab" className="absolute inset-0 rounded-full bg-primary" transition={{ duration: 0.35, ease: EASE }} />}
                <span className="relative">{m.tabs[t]}</span>
              </button>
            ))}
          </div>
          <div className="mt-10">
            {tab === "tour" && <Tour />}
            {tab === "account" && <Accounts />}
            {tab === "request" && (
              <div className="grid gap-10 md:grid-cols-12">
                <div className="md:col-span-4">
                  <h2 className="font-serif text-headline-lg">{m.request.title}</h2>
                  <p className="mt-3 text-body-lg text-on-surface-variant">{m.request.body}</p>
                </div>
                <div className="rounded-[24px] border border-outline-variant bg-surface-lowest p-6 md:col-span-8 md:p-9">
                  <ContactForm kind="demo" labels={{ ...m.request, networkError: c.networkError, invalid: c.invalid }} />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
