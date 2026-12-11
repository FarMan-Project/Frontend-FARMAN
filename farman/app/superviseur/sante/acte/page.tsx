import type { Metadata } from "next";
import { Suspense } from "react";
import { HealthActView } from "./HealthActView";

export const metadata: Metadata = { title: "Acte sanitaire" };

export default function Page() {
  return (
    <Suspense>
      <HealthActView />
    </Suspense>
  );
}
