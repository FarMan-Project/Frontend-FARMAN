import { useState } from 'react';
import { AppShell } from '@/components/AppShell';
import { DashboardPage } from '@/pages/DashboardPage';
import { OperationsPage } from '@/pages/OperationsPage';
import type { PageKey, Role } from '@/lib/farManData';

function App() {
  const [page, setPage] = useState<PageKey>('dashboard');
  const [role, setRole] = useState<Role>('Propriétaire');
  return <AppShell page={page} setPage={setPage} role={role} setRole={setRole}>{page === 'dashboard' ? <DashboardPage onNavigate={setPage} /> : <OperationsPage page={page} onNavigate={setPage} />}</AppShell>;
}

export default App;
