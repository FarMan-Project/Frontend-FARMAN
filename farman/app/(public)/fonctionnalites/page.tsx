import type { Metadata } from "next";
import { Suspense } from "react";
import { FeaturesView } from "./FeaturesView";

export const metadata: Metadata = { title: "Fonctionnalités" };

export default function FeaturesPage() {
  return (
    <Suspense>
      <FeaturesView />
    </Suspense>
  );
}
