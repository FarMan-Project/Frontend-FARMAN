import type { ReactNode } from 'react';
import { ArrowUpRight, ChevronRight, CircleAlert, CircleCheck, Info, TrendingDown, TrendingUp } from 'lucide-react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[24px] border border-slate-200/80 bg-white shadow-card ${className}`}>{children}</section>;
}

export function SectionTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">{eyebrow}</p>}
        <h2 className="font-display text-2xl text-navy-950 sm:text-[28px]">{title}</h2>
        {description && <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'success' | 'warning' | 'critical' | 'info' | 'neutral' }) {
  const styles = {
    success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
    warning: 'bg-amber-50 text-amber-700 ring-amber-600/15',
    critical: 'bg-rose-50 text-rose-700 ring-rose-600/15',
    info: 'bg-sky-50 text-sky-700 ring-sky-600/15',
    neutral: 'bg-slate-100 text-slate-600 ring-slate-500/10',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${styles[tone]}`}>{children}</span>;
}

export function MetricCard({ label, value, detail, trend, icon, tone = 'teal' }: { label: string; value: string; detail: string; trend: string; icon: ReactNode; tone?: 'teal' | 'orange' | 'blue' | 'gold' }) {
  const colors = { teal: 'bg-teal-50 text-teal-700', orange: 'bg-orange-50 text-orange-700', blue: 'bg-sky-50 text-sky-700', gold: 'bg-amber-50 text-amber-700' };
  const positive = !trend.startsWith('-');
  return (
    <Card className="group relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-slate-50 transition duration-300 group-hover:scale-125" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</p>
          <p className="mt-3 font-display text-[30px] leading-none text-navy-950">{value}</p>
          <p className="mt-2 text-xs text-slate-500">{detail}</p>
        </div>
        <div className={`rounded-2xl p-3 ${colors[tone]}`}>{icon}</div>
      </div>
      <div className="relative mt-4 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs">
        <span className={`inline-flex items-center gap-1 font-bold ${positive ? 'text-emerald-600' : 'text-rose-600'}`}>
          {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}{trend}
        </span>
        <span className="text-slate-400">vs période précédente</span>
      </div>
    </Card>
  );
}

export function AlertIcon({ tone }: { tone: 'critical' | 'warning' | 'info' }) {
  if (tone === 'critical') return <CircleAlert className="text-rose-600" size={18} />;
  if (tone === 'warning') return <CircleAlert className="text-amber-600" size={18} />;
  return <Info className="text-sky-600" size={18} />;
}

export function ProgressBar({ value, color = 'bg-teal-600' }: { value: number; color?: string }) {
  return <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${color} transition-all duration-700`} style={{ width: `${Math.min(value, 100)}%` }} /></div>;
}

export function LinkButton({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return <button onClick={onClick} className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 transition hover:text-teal-900">{children}<ArrowUpRight size={14} /></button>;
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center"><CircleCheck className="mb-3 text-teal-600" size={24} /><p className="font-semibold text-navy-950">{title}</p><p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p></div>;
}

export function MiniLineChart({ values, color = '#2f7770', height = 80 }: { values: number[]; color?: string; height?: number }) {
  const max = Math.max(...values); const min = Math.min(...values); const range = max - min || 1;
  const points = values.map((value, index) => `${(index / (values.length - 1)) * 100},${height - 10 - ((value - min) / range) * (height - 22)}`).join(' ');
  return <svg viewBox={`0 0 100 ${height}`} className="h-full w-full overflow-visible" preserveAspectRatio="none"><polyline fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points={points} /><polyline fill="none" stroke={`${color}35`} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" points={points} /></svg>;
}

export function Donut({ value, label, color = '#2f7770' }: { value: number; label: string; color?: string }) {
  const circumference = 2 * Math.PI * 39; const dash = (value / 100) * circumference;
  return <div className="relative h-32 w-32"><svg viewBox="0 0 100 100" className="h-full w-full -rotate-90"><circle cx="50" cy="50" r="39" fill="none" stroke="#eef2f4" strokeWidth="10" /><circle cx="50" cy="50" r="39" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" strokeDasharray={`${dash} ${circumference}`} /></svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="font-display text-2xl text-navy-950">{value}%</span><span className="text-[10px] text-slate-400">{label}</span></div></div>;
}

export function TableArrow() { return <ChevronRight size={16} className="text-slate-300" />; }
