import type { ReactNode } from "react";
import { RouteGuard } from "@/components/shell/RouteGuard";
import { RoleShell } from "@/components/shell/AppShells";

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <RouteGuard allow={["any"]}>
      <RoleShell>{children}</RoleShell>
    </RouteGuard>
  );
}
