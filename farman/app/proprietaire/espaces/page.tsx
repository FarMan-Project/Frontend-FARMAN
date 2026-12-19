import type { Metadata } from "next";
import { Suspense } from "react";
import { SpacesView } from "./SpacesView";

export const metadata: Metadata = { title: "Organisation" };

export default function Page() {
  return (
    <Suspense>
      <SpacesView />
    </Suspense>
  );
}
