import { useState } from 'react';
import { Bell, ChevronDown, CircleHelp, ClipboardPenLine, Command, LayoutDashboard, Leaf, Menu, Package, Settings2, ShieldCheck, ShoppingCart, Sprout, Warehouse, X } from 'lucide-react';
import type { PageKey, Role } from '@/lib/farManData';

const navGroups = [
  { label: 'Pilotage', items: [{ key: 'dashboard', label: 'Vue d’ensemble', icon: LayoutDashboard }, { key: 'journal', label: 'Journal du jour', icon: ClipboardPenLine }] },
  { label: 'Élevage', items: [{ key: 'organisation', label: 'Organisation', icon: Sprout }, { key: 'lots', label: 'Lots & cycles', icon: Leaf }] },
  { label: 'Flux', items: [{ key: 'stocks', label: 'Stocks d’entrée', icon: Warehouse }, { key: 'ventes', label: 'Sorties & ventes', icon: ShoppingCart }] },
  { label: 'Prévention', items: [{ key: 'sante', label: 'Santé & alertes', icon: ShieldCheck }, { key: 'pertes', label: 'Pertes & incidents', icon: CircleHelp }] },
] as const;

export function AppShell({ page, setPage, role, setRole, children }: { page: PageKey; setPage: (page: PageKey) => void; role: Role; setRole: (role: Role) => void; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#f5f7f6] text-slate-800">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col bg-navy-950 px-5 py-6 text-white transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between px-2">
          <button onClick={() => setPage('dashboard')} className="group flex items-center gap-3 text-left">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-950/20 transition group-hover:rotate-6"><Command size={22} strokeWidth={2.5} /></span>
            <span><span className="block font-display text-[22px] leading-none tracking-wide">FAR-MAN</span><span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">Farm operations</span></span>
          </button>
          <button onClick={() => setOpen(false)} className="rounded-xl p-2 text-slate-400 hover:bg-white/10 lg:hidden" title="Fermer le menu"><X size={18} /></button>
        </div>
        <div className="mt-9 rounded-2xl border border-white/10 bg-white/[0.06] p-3"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Ferme active</p><button className="mt-2 flex w-full items-center justify-between text-left"><span><span className="block text-sm font-semibold">Ferme Nkolbisson</span><span className="mt-0.5 block text-xs text-slate-400">Yaoundé · XAF</span></span><ChevronDown size={15} className="text-slate-400" /></button></div>
        <nav className="mt-8 flex-1 space-y-7 overflow-y-auto">
          {navGroups.map((group) => <div key={group.label}><p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{group.label}</p><div className="space-y-1">{group.items.map((item) => { const Icon = item.icon; const active = page === item.key; return <button key={item.key} onClick={() => { setPage(item.key); setOpen(false); }} className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${active ? 'bg-white text-navy-950 shadow-lg shadow-black/10' : 'text-slate-400 hover:bg-white/[0.08] hover:text-white'}`}><Icon size={18} strokeWidth={active ? 2.5 : 2} /><span className={active ? 'font-semibold' : ''}>{item.label}</span>{active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-orange-500" />}</button>; })}</div></div>)}
        </nav>
        <div className="border-t border-white/10 pt-4"><button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-400 transition hover:bg-white/[0.08] hover:text-white"><Settings2 size={18} /><span>Paramètres</span></button><div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/[0.06] p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-orange-400 text-sm font-bold text-navy-950">AN</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">Alain N.</p><p className="text-xs text-slate-500">Propriétaire</p></div><ChevronDown size={15} className="text-slate-500" /></div></div>
      </aside>
      {open && <button className="fixed inset-0 z-30 bg-navy-950/50 lg:hidden" onClick={() => setOpen(false)} aria-label="Fermer le menu" />}
      <div className="lg:pl-[268px]"><header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-[#f5f7f6]/90 px-5 backdrop-blur-xl sm:px-8"><div className="flex items-center gap-3"><button onClick={() => setOpen(true)} className="rounded-xl p-2 text-slate-600 hover:bg-white lg:hidden" title="Ouvrir le menu"><Menu size={21} /></button><div className="hidden items-center gap-2 text-sm text-slate-400 md:flex"><span>Ferme Nkolbisson</span><span>/</span><span className="font-semibold text-slate-700">{page === 'dashboard' ? 'Vue d’ensemble' : navGroups.flatMap((group) => group.items).find((item) => item.key === page)?.label}</span></div></div><div className="flex items-center gap-2 sm:gap-4"><button onClick={() => setRole(role === 'Propriétaire' ? 'Superviseur' : 'Propriétaire')} className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-teal-200 sm:flex"><span className={`h-2 w-2 rounded-full ${role === 'Propriétaire' ? 'bg-orange-500' : 'bg-teal-600'}`} />{role}<ChevronDown size={14} className="text-slate-400" /></button><div className="hidden h-5 w-px bg-slate-200 sm:block" /><button className="relative rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-navy-950" title="Notifications"><Bell size={19} /><span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-[#f5f7f6] bg-orange-500" /></button><div className="grid h-9 w-9 place-items-center rounded-full bg-orange-100 text-xs font-bold text-orange-800">AN</div></div></header><main className="mx-auto max-w-[1600px] px-5 py-7 sm:px-8 lg:px-10">{children}</main></div>
    </div>
  );
}
