import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/ComingSoon"

/** Demande de démonstration ou d'ouverture de ferme. */
export const metadata: Metadata = { title: "Contact" }

export default function Page() {
  return <ComingSoon title="Contact" workflows={["SA-02"]} refs={["auth_02"]} />
}
