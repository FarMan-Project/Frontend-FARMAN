import type { Metadata } from "next";
import { Suspense } from "react";
import { StaffView } from "./StaffView";

export const metadata: Metadata = { title: "Personnel" };

export default function Page() {
  return (
    <Suspense>
      <StaffView />
    </Suspense>
  );
}
