"use client";

import { StatusPill, type Tone } from "@/components/ui/StatusPill";
import { useT } from "@/lib/i18n/provider";
import { common } from "@/lib/i18n/messages/common";
import type { OrganizationStatus } from "@/lib/domain/types";

const TONE: Record<OrganizationStatus, Tone> = { pending: "pending", active: "success", rejected: "warning", suspended: "error", closed: "neutral" };

export function OrganizationStatusPill({ status }: { status: OrganizationStatus }) {
  const { m } = useT(common);
  return <StatusPill tone={TONE[status]}>{m.organizationStatus[status]}</StatusPill>;
}
