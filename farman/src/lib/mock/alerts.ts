import type { Alert, AlertRule, AlertSeverity, DB, Notification } from "@/lib/domain/types";
import { penOccupancy } from "@/lib/domain/rules";
import { findPen, pensOf } from "@/lib/domain/spaces";
import { addDays, todayISO } from "@/lib/format";
import { uid } from "./util";

interface Candidate {
  rule: AlertRule;
  severity: AlertSeverity;
  subjectType: Alert["subjectType"];
  subjectId: string;
  value: string;
  threshold: string;
  occurrenceKey: string;
  title: { fr: string; en: string };
  href: string;
  penId?: string;
}

/** Agency managers currently assigned to a pen (direct or through its line). */
/** Responsables de l'agence d'un enclos, à une date (3.3 : le périmètre est l'agence). */
export function managersOfPen(db: DB, penId: string, date = todayISO()): string[] {
  const pen = findPen(db, penId);
  if (!pen) return [];
  return db.responsibilities
    .filter((r) => r.agencyId === pen.agencyId && r.validFrom <= date && (!r.validTo || r.validTo >= date) && !r.userId.startsWith("pending:"))
    .map((r) => r.userId);
}

export function ownersOf(db: DB, organizationId: string): string[] {
  return db.memberships.filter((m) => m.organizationId === organizationId && m.role === "business_owner" && m.active).map((m) => m.userId);
}

export function pushNotification(db: DB, n: Omit<Notification, "id" | "read" | "at"> & { at?: string }) {
  if (db.notifications.some((x) => x.userId === n.userId && x.dedupeKey === n.dedupeKey)) return;
  db.notifications.push({ ...n, id: uid("ntf"), read: false, at: n.at ?? new Date().toISOString() });
}

/** SY-02 subset: rules evaluated on the organization state. One alert per occurrence and rule. */
export function evaluateAlerts(db: DB, organizationId: string, today = todayISO()) {
  const organization = db.organizations.find((f) => f.id === organizationId);
  if (!organization || organization.status !== "active") return;
  const s = organization.settings;
  const cands: Candidate[] = [];
  const batches = db.batches.filter((b) => b.organizationId === organizationId && b.state !== "closed" && b.state !== "planned");

  for (const pen of pensOf(db, organizationId)) {
    const hosted = batches.filter((b) => b.penId === pen.id);
    if (hosted.length === 0 || pen.state === "sanitary_break") continue;
    const last = db.journal
      .filter((j) => j.penId === pen.id)
      .reduce<string | null>((m, j) => (!m || j.activityDate > m ? j.activityDate : m), null);
    const limit = addDays(today, -s.lateEntryDays);
    if (!last || last < limit) {
      cands.push({
        rule: "late_entry",
        severity: "warning",
        subjectType: "pen",
        subjectId: pen.id,
        penId: pen.id,
        value: last ?? "—",
        threshold: `${s.lateEntryDays} j`,
        occurrenceKey: `late_entry:${pen.id}:${last ?? "none"}`,
        title: { fr: `Saisie en retard · ${pen.name}`, en: `Late entry · ${pen.name}` },
        href: `/proprietaire/espaces`,
      });
    }
    const occ = penOccupancy(pen, db.batches);
    if (occ > pen.capacity) {
      cands.push({
        rule: "over_capacity",
        severity: "critical",
        subjectType: "pen",
        subjectId: pen.id,
        penId: pen.id,
        value: String(occ),
        threshold: String(pen.capacity),
        occurrenceKey: `over_capacity:${pen.id}`,
        title: { fr: `Enclos en surcharge · ${pen.name}`, en: `Pen over capacity · ${pen.name}` },
        href: `/proprietaire/espaces`,
      });
    }
  }

  for (const b of batches) {
    for (const d of [today, addDays(today, -1)]) {
      const dead = db.journal
        .filter((j) => j.batchId === b.id && j.type === "mortality" && j.activityDate === d)
        .reduce((x, j) => x + (j.mortality ?? 0), 0);
      const rate = b.currentCount > 0 ? (dead / b.currentCount) * 100 : 0;
      if (rate > s.mortalityAlertPct) {
        cands.push({
          rule: "mortality",
          severity: "critical",
          subjectType: "batch",
          subjectId: b.id,
          penId: b.penId,
          value: `${rate.toFixed(2)} %`,
          threshold: `${s.mortalityAlertPct} %`,
          occurrenceKey: `mortality:${b.id}:${d}`,
          title: { fr: `Mortalité anormale · ${b.code}`, en: `Abnormal mortality · ${b.code}` },
          href: `/proprietaire/lots/${b.id}`,
        });
      }
    }
  }

  for (const due of db.healthDues.filter((h) => h.organizationId === organizationId && h.status === "expected" && h.dueDate < today)) {
    const b = db.batches.find((x) => x.id === due.batchId);
    if (!b || b.state === "closed") continue;
    cands.push({
      rule: "vaccine_due",
      severity: "critical",
      subjectType: "batch",
      subjectId: b.id,
      penId: b.penId,
      value: due.label,
      threshold: due.dueDate,
      occurrenceKey: `vaccine_due:${due.id}`,
      title: { fr: `Acte sanitaire non enregistré · ${b.code}`, en: `Health act not recorded · ${b.code}` },
      href: `/proprietaire/lots/${b.id}`,
    });
  }

  for (const item of db.items.filter((i) => i.organizationId === organizationId && !i.archived)) {
    const bal = db.balances.find((x) => x.itemId === item.id);
    const q = bal?.quantity ?? 0;
    if (q < item.alertThreshold) {
      cands.push({
        rule: "low_stock",
        severity: q <= 0 ? "critical" : "warning",
        subjectType: "item",
        subjectId: item.id,
        value: `${Math.round(q)} ${item.unit}`,
        threshold: `${item.alertThreshold} ${item.unit}`,
        occurrenceKey: `low_stock:${item.id}`,
        title: { fr: `Stock bas · ${item.name}`, en: `Low stock · ${item.name}` },
        href: `/proprietaire/stocks`,
      });
    }
  }

  const now = new Date().toISOString();
  const keys = new Set(cands.map((c) => c.occurrenceKey));
  for (const a of db.alerts.filter((x) => x.organizationId === organizationId && x.status !== "resolved")) {
    if (!keys.has(a.occurrenceKey)) a.status = "resolved";
  }
  for (const c of cands) {
    const existing = db.alerts.find((a) => a.organizationId === organizationId && a.occurrenceKey === c.occurrenceKey);
    if (existing) {
      existing.value = c.value;
      if (existing.status === "resolved") existing.status = "active";
      continue;
    }
    const alert: Alert = {
      id: uid("alr"),
      organizationId,
      rule: c.rule,
      severity: c.severity,
      subjectType: c.subjectType,
      subjectId: c.subjectId,
      value: c.value,
      threshold: c.threshold,
      at: now,
      status: "active",
      occurrenceKey: c.occurrenceKey,
    };
    db.alerts.push(alert);
    const recipients = new Set<string>(c.severity === "critical" ? ownersOf(db, organizationId) : []);
    if (c.penId) managersOfPen(db, c.penId, today).forEach((u) => recipients.add(u));
    for (const userId of recipients) {
      const isOwner = ownersOf(db, organizationId).includes(userId);
      pushNotification(db, {
        organizationId,
        userId,
        severity: c.severity,
        title: c.title.fr,
        titleEn: c.title.en,
        href: isOwner ? c.href : c.subjectType === "batch" ? `/agence/lots/${c.subjectId}` : "/agence",
        dedupeKey: `alert:${c.occurrenceKey}`,
        alertId: alert.id,
      });
    }
  }
}

export function evaluateAllAlerts(db: DB) {
  db.organizations.forEach((f) => evaluateAlerts(db, f.id));
}
