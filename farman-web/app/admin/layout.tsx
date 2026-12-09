import { AdminShell } from "@/components/layout/AdminShell"
import { RoleGuard } from "@/components/layout/RoleGuard"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="superadmin">
      <AdminShell>{children}</AdminShell>
    </RoleGuard>
  )
}
