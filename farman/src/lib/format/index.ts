import type { Lang } from "@/lib/domain/types";

const locale = (lang: Lang) => (lang === "fr" ? "fr-FR" : "en-GB");

export function formatNumber(n: number, lang: Lang, digits = 0): string {
  return new Intl.NumberFormat(locale(lang), { maximumFractionDigits: digits, minimumFractionDigits: digits }).format(n);
}

/** `1 060 000 FCFA` (narrow no-break spaces in French). */
export function formatMoney(n: number, lang: Lang): string {
  return `${formatNumber(Math.round(n), lang)}\u202fFCFA`;
}

/** DD/MM/YYYY for both languages (local convention in Cameroon). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function formatDateTime(iso: string): string {
  return `${formatDate(new Date(iso).toISOString())} ${formatTime(iso)}`;
}

/** Age as `S18` (weeks) or `J12` (days, first two weeks). */
export function formatAge(days: number, lang: Lang): string {
  if (days < 14) return lang === "fr" ? `J${days}` : `D${days}`;
  return lang === "fr" ? `S${Math.floor(days / 7)}` : `W${Math.floor(days / 7)}`;
}

export function todayISO(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T12:00:00");
  d.setDate(d.getDate() + days);
  return todayISO(d);
}

export function relativeDay(iso: string, lang: Lang, today = todayISO()): string {
  const diff = Math.round((Date.parse(today) - Date.parse(iso.slice(0, 10))) / 86400000);
  if (diff === 0) return lang === "fr" ? "Aujourd’hui" : "Today";
  if (diff === 1) return lang === "fr" ? "Hier" : "Yesterday";
  return formatDate(iso);
}
