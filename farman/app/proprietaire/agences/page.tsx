import type { Metadata } from "next";
import { AgenciesView } from "./AgenciesView";

export const metadata: Metadata = { title: "Agences" };

export default function Page() {
  return <AgenciesView />;
}
