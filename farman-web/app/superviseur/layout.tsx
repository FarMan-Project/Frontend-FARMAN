import { RoleGuard } from "@/components/layout/RoleGuard"
import { SupervisorShell } from "@/components/layout/SupervisorShell"

export default function SupervisorLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="supervisor">
      <SupervisorShell>{children}</SupervisorShell>
    </RoleGuard>
  )
}
