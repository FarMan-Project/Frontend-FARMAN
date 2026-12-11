"use client";

import { Button } from "@/components/ui/Button";
import { SystemScreen } from "@/components/site/SystemScreen";
import { useT } from "@/lib/i18n/provider";
import { system } from "@/lib/i18n/messages/system";

export default function NotFound() {
  const { m } = useT(system);
  return (
    <SystemScreen code={m.notFound.code} title={m.notFound.title} body={m.notFound.body}>
      <Button href="/">{m.notFound.home}</Button>
      <Button href="/aide" variant="secondary">
        {m.notFound.help}
      </Button>
    </SystemScreen>
  );
}
