"use client";

import { Button } from "@/components/ui/Button";
import { SystemScreen } from "@/components/site/SystemScreen";
import { useT } from "@/lib/i18n/provider";
import { system } from "@/lib/i18n/messages/system";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { m } = useT(system);
  return (
    <SystemScreen code={m.error.code} title={m.error.title} body={m.error.body}>
      <Button onClick={reset}>{m.error.retry}</Button>
      <Button href="/" variant="secondary">
        {m.error.home}
      </Button>
    </SystemScreen>
  );
}
