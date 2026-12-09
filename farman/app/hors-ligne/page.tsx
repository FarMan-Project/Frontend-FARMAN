"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SystemScreen } from "@/components/site/SystemScreen";
import { useT } from "@/lib/i18n/provider";
import { system } from "@/lib/i18n/messages/system";

export default function OfflinePage() {
  const { m, f } = useT(system);
  const o = m.offline;
  const [pending, setPending] = useState<number | null>(null);
  useEffect(() => {
    // Count queued operations across this device's partitions without needing a session.
    void import("idb-keyval").then(async ({ entries }) => {
      const all = await entries<string, { ops?: { status: string }[] }>();
      const n = all.filter(([k]) => String(k).startsWith("farman:queue:")).reduce((s, [, v]) => s + (v?.ops?.filter((x) => x.status === "pending").length ?? 0), 0);
      setPending(n);
    });
  }, []);
  return (
    <SystemScreen title={o.title} body={o.body}>
      <p className="w-full rounded-md bg-tertiary-container px-4 py-3 font-semibold text-on-tertiary-container">{pending ? f(o.pending, { n: pending }) : o.none}</p>
      <Button href="/superviseur">{o.day}</Button>
      <Button href="/superviseur/synchronisation" variant="secondary">
        {o.queue}
      </Button>
      <Button variant="ghost" icon={<RefreshCw className="size-4" />} onClick={() => window.location.reload()}>
        {o.retry}
      </Button>
    </SystemScreen>
  );
}
