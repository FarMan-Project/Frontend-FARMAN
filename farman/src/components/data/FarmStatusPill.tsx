"use client";

import { StatusPill } from "@/components/ui/StatusPill";
import { useT } from "@/lib/i18n/provider";
import { common } from "@/lib/i18n/messages/common";

export function OrganizationStatusPill({ status }: { status: "active" | "suspended" | "pending_owner" }) {
  const { m } = useT(common);
  return <StatusPill tone={status === "active" ? "success" : status === "suspended" ? "error" : "warning"}>{m.organizationStatus[status]}</StatusPill>;
}
