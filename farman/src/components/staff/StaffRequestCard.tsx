"use client";

import { StatusPill } from "@/components/ui/StatusPill";
import { useT } from "@/lib/i18n/provider";
import { org } from "@/lib/i18n/messages/organization";
import { formatDate, todayISO } from "@/lib/format";
import type { StaffRequest } from "@/lib/domain/types";

export function StaffRequestStatus({ status }: { status: StaffRequest["status"] }) {
  const { m } = useT(org);
  return <StatusPill tone={status === "pending" ? "pending" : status === "accepted" ? "success" : "error"}>{m.requests.status[status]}</StatusPill>;
}

/** Période lisible : « du … au … », « depuis le … » si elle a commencé, sinon « à partir du … ». */
export function usePeriod() {
  const { m, f } = useT(org);
  return (start?: string, end?: string) => {
    if (!start) return "—";
    if (end) return f(m.staff.fromTo, { from: formatDate(start), to: formatDate(end) });
    return f(start > todayISO() ? m.requests.from : m.staff.since, { date: formatDate(start) });
  };
}
