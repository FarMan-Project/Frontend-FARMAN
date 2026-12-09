import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/ComingSoon"

/** Présentation du projet FarMan (ENSPY Yaoundé). */
export const metadata: Metadata = { title: "À propos" }

export default function Page() {
  return <ComingSoon title="À propos" workflows={["—"]} refs={["cahier des charges §1"]} />
}
