import type { Metadata } from "next";
import { Suspense } from "react";
import { NewSaleView } from "./NewSaleView";

export const metadata: Metadata = { title: "Nouvelle vente" };

export default function Page() {
  return (
    <Suspense>
      <NewSaleView />
    </Suspense>
  );
}
