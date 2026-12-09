import type { Metadata } from "next"
import { ComingSoon } from "@/components/layout/ComingSoon"

/** Mentions légales et données personnelles. */
export const metadata: Metadata = { title: "Mentions légales" }

export default function Page() {
  return <ComingSoon title="Mentions légales" workflows={["—"]} refs={["cahier des charges §4"]} />
}
