"use client";

import { useSearchParams } from "next/navigation";
import { Clock, GraduationCap, MapPin } from "lucide-react";
import { useT } from "@/lib/i18n/provider";
import { contact } from "@/lib/i18n/messages/pages";
import { PageIntro } from "@/components/site/PageIntro";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/landing/motion";

export function ContactView() {
  const { m } = useT(contact);
  const params = useSearchParams();
  const sujet = params.get("sujet");
  const defaultSubject = sujet && ["pilot", "organization", "group"].includes(sujet) ? "pilot" : undefined;
  return (
    <>
      <PageIntro eyebrow={m.eyebrow} title={m.title} lead={m.lead} />
      <section className="bg-surface pb-24">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-5 md:grid-cols-12 md:px-10">
          <Reveal className="md:col-span-7">
            <div className="rounded-[24px] border border-outline-variant bg-surface-lowest p-6 md:p-9">
              <ContactForm kind="contact" labels={m} subjects={m.subjects} defaultSubject={defaultSubject} />
            </div>
          </Reveal>
          <Reveal className="md:col-span-4 md:col-start-9" delay={0.1}>
            <h2 className="font-serif text-headline-md">{m.address}</h2>
            <ul className="mt-6 space-y-5 text-body-lg">
              <li className="flex gap-3">
                <GraduationCap className="mt-0.5 size-5 shrink-0 text-terracotta" />
                <span>
                  {m.school}
                  <span className="block text-on-surface-variant">{m.dept}</span>
                  <span className="block text-on-surface-variant">{m.supervisor}</span>
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-terracotta" /> {m.city}
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-5 shrink-0 text-terracotta" /> {m.hours}
              </li>
            </ul>
            <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-[22px] bg-[url('/images/field-workers.webp')] bg-cover bg-center" role="img" aria-label="" />
          </Reveal>
        </div>
      </section>
    </>
  );
}
