import type { ReactNode } from "react";
import { RouteGuard } from "@/components/shell/RouteGuard";
import { AdminShell } from "@/components/shell/AppShells";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RouteGuard allow={["superadmin"]}>
      <AdminShell>{children}</AdminShell>
    </RouteGuard>
  );
}
