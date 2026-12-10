"use client";

import { useCallback, useState } from "react";
import type { Command } from "@/lib/mock/commands";
import type { CommitResult } from "@/lib/domain/types";
import { call, OfflineError, submit } from "@/lib/sync/engine";
import { useSession } from "@/lib/session";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/lib/i18n/provider";
import { common, errorText } from "@/lib/i18n/messages/common";

/**
 * Runs a command against the simulated API and reports the outcome honestly:
 * online-only commands fail fast offline; field facts are queued as "pending".
 */
export function useCommand() {
  const { ctx } = useSession();
  const toast = useToast();
  const { m } = useT(common);
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async (command: Command, opts: { success?: string; queued?: string; silent?: boolean; operationId?: string; dependsOn?: string[] } = {}): Promise<{ ok: boolean; queued: boolean; result?: CommitResult; error?: string }> => {
      setBusy(true);
      try {
        const out = await submit(ctx, command, { operationId: opts.operationId, dependsOn: opts.dependsOn });
        if (out.queued) {
          if (!opts.silent) toast({ kind: "pending", title: opts.queued ?? m.sync.status.pending, body: m.sync.offline });
          return { ok: true, queued: true };
        }
        const r = out.result!;
        if (r.status === "confirmed") {
          if (opts.success && !opts.silent) toast({ kind: "success", title: opts.success, body: r.anomaly ? errorText(m.errors, r.anomaly) : undefined });
          return { ok: true, queued: false, result: r };
        }
        const msg = errorText(m.errors, r.message);
        if (!opts.silent) toast({ kind: "error", title: msg });
        return { ok: false, queued: false, result: r, error: r.message };
      } catch (e) {
        const msg = e instanceof OfflineError ? m.errors.offline : m.errors.generic;
        if (!opts.silent) toast({ kind: "error", title: msg });
        return { ok: false, queued: false, error: e instanceof OfflineError ? "offline" : "generic" };
      } finally {
        setBusy(false);
      }
    },
    [ctx, toast, m],
  );

  return { run, busy };
}

export { call };
