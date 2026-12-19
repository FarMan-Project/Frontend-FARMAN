import type { ReactNode } from "react";
import { RouteGuard } from "@/components/shell/RouteGuard";
import { AgencyShell } from "@/components/shell/AppShells";

export default function AgencyLayout({ children }: { children: ReactNode }) {
  return (
    <RouteGuard allow={["agency_manager"]}>
      <AgencyShell>{children}</AgencyShell>
    </RouteGuard>
  );
}
