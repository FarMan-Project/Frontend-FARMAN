import type { ReactNode } from "react";
import { RouteGuard } from "@/components/shell/RouteGuard";
import { OwnerShell } from "@/components/shell/AppShells";

export default function OwnerLayout({ children }: { children: ReactNode }) {
  return (
    <RouteGuard allow={["business_owner"]}>
      <OwnerShell>{children}</OwnerShell>
    </RouteGuard>
  );
}
