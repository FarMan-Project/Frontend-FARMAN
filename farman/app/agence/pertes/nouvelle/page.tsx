import type { Metadata } from "next";
import { Suspense } from "react";
import { LossView } from "./LossView";

export const metadata: Metadata = { title: "Déclarer une perte" };

export default function Page() {
  return (
    <Suspense>
      <LossView />
    </Suspense>
  );
}
