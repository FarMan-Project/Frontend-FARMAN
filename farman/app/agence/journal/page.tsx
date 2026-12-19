import type { Metadata } from "next";
import { Suspense } from "react";
import { JournalView } from "./JournalView";

export const metadata: Metadata = { title: "Journal de saisie" };

export default function Page() {
  return (
    <Suspense>
      <JournalView />
    </Suspense>
  );
}
