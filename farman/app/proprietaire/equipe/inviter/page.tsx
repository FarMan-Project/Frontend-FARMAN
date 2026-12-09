import type { Metadata } from "next";
import { Suspense } from "react";
import { InviteView } from "./InviteView";

export const metadata: Metadata = { title: "Inviter et affecter" };

export default function Page() {
  return (
    <Suspense>
      <InviteView />
    </Suspense>
  );
}
