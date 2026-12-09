import { OwnerShell } from "@/components/layout/OwnerShell"
import { RoleGuard } from "@/components/layout/RoleGuard"

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard role="owner">
      <OwnerShell>{children}</OwnerShell>
    </RoleGuard>
  )
}
