"use client";

import type { ReactNode } from "react";
import { AlertOctagon, Inbox, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { useT } from "@/lib/i18n/provider";
import { common } from "@/lib/i18n/messages/common";
import { Button } from "./Button";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded", className)} aria-hidden />;
}

export function PageSkeleton() {
  const { m } = useT(common);
  return (
    <div className="space-y-6" role="status" aria-label={m.states.loading}>
      <Skeleton className="h-9 w-64" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-72" />
    </div>
  );
}

export function EmptyState({ title, body, action, icon }: { title: string; body?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-outline-variant bg-surface-low px-6 py-12 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-surface-high text-on-surface-variant">{icon ?? <Inbox className="size-6" />}</div>
      <h3 className="font-serif text-headline-sm">{title}</h3>
      {body && <p className="max-w-md text-body-md text-on-surface-variant">{body}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ onRetry, body }: { onRetry?: () => void; body?: string }) {
  const { m } = useT(common);
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-md border border-error/30 bg-error-container/40 px-6 py-10 text-center">
      <AlertOctagon className="size-8 text-error" />
      <h3 className="font-serif text-headline-sm">{m.states.errorTitle}</h3>
      <p className="max-w-md text-body-md text-on-surface-variant">{body ?? m.states.errorBody}</p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {m.actions.retry}
        </Button>
      )}
    </div>
  );
}

/** Refusal without detail about the resource. */
export function DeniedState({ homeHref = "/" }: { homeHref?: string }) {
  const { m } = useT(common);
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-surface-high">
        <Lock className="size-6 text-on-surface-variant" />
      </div>
      <p className="font-mono text-label-md text-on-surface-variant">403</p>
      <h1 className="font-serif text-headline-lg">{m.states.deniedTitle}</h1>
      <p className="text-body-lg text-on-surface-variant">{m.states.deniedBody}</p>
      <Button href={homeHref} variant="secondary">
        {m.actions.back}
      </Button>
    </div>
  );
}
