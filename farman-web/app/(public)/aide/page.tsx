import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/ComingSoon"

/** Aide : guides par rôle et questions fréquentes. */
export const metadata: Metadata = { title: "Aide et FAQ" }

export default function Page() {
  return <ComingSoon title="Aide et FAQ" workflows={["SY-01"]} refs={["help_center"]} />
}
