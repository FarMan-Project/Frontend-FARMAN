import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardView } from "./DashboardView";

export const metadata: Metadata = { title: "Tableau de bord" };

export default function Page() {
  return (
    <Suspense>
      <DashboardView />
    </Suspense>
  );
}
