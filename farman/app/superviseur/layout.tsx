import type { ReactNode } from "react";
import { RouteGuard } from "@/components/shell/RouteGuard";
import { SupervisorShell } from "@/components/shell/AppShells";

export default function SupervisorLayout({ children }: { children: ReactNode }) {
  return (
    <RouteGuard allow={["supervisor"]}>
      <SupervisorShell>{children}</SupervisorShell>
    </RouteGuard>
  );
}
