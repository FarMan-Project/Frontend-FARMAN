"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n/provider";
import { site } from "@/lib/i18n/messages/site";
import { BrandMark } from "@/components/shell/Brand";
import { LanguageToggle, ThemeToggle } from "@/components/shell/Toggles";

export function Footer() {
  const { m } = useT(site);
  const cols = [
    { title: m.footer.product, links: [{ href: "/fonctionnalites", label: m.nav.features }, { href: "/tarifs", label: m.nav.pricing }, { href: "/demo", label: m.nav.demo }] },
    { title: m.footer.resources, links: [{ href: "/aide", label: m.nav.help }, { href: "/contact", label: m.nav.contact }, { href: "/connexion", label: m.nav.login }] },
    { title: m.footer.project, links: [{ href: "/aide#legal", label: m.footer.legal }, { href: "/aide#credits", label: m.footer.credits }] },
  ];
  return (
    <footer className="border-t border-outline-variant bg-surface-low">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-16 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <BrandMark />
          <p className="mt-4 max-w-sm text-body-lg text-on-surface-variant">{m.footer.tagline}</p>
          <div className="mt-6 flex items-center gap-3">
            <LanguageToggle />
            <ThemeToggle className="border border-outline-variant" />
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title} className="md:col-span-2">
            <p className="mb-4 text-label-sm font-semibold uppercase tracking-[0.16em] text-on-surface-variant">{c.title}</p>
            <ul className="space-y-2.5">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-body-lg text-on-surface transition-colors hover:text-terracotta">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="md:col-span-1" />
      </div>
      <div className="border-t border-outline-variant">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-5 py-6 text-body-sm text-on-surface-variant md:flex-row md:justify-between md:px-10">
          <p>
            © {new Date().getFullYear()} FarMan · {m.footer.rights}
          </p>
          <p>
            {m.footer.enspy} · {m.footer.course} · {m.footer.photos}
          </p>
        </div>
      </div>
    </footer>
  );
}
