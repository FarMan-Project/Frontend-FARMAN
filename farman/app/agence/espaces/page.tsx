"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { SpaceTree } from "@/components/spaces/SpaceTree";
import { useT } from "@/lib/i18n/provider";
import { org } from "@/lib/i18n/messages/organization";

export default function AgencySpacesPage() {
  const t = useT(org).m.tree;
  return (
    <div>
      <PageHeader title={t.title} description={t.leadManager} />
      <SpaceTree lotHref="/agence/lots" />
    </div>
  );
}
