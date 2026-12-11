import type { Metadata } from "next";
import { Suspense } from "react";
import { OrganisationView } from "./OrganisationView";

export const metadata: Metadata = { title: "Organisation" };

export default function Page() {
  return (
    <Suspense>
      <OrganisationView />
    </Suspense>
  );
}
