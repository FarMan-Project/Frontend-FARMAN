"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";
import { formatDate } from "@/lib/format";
import { useLang } from "@/lib/i18n/provider";

const axis = { stroke: "var(--c-outline-variant)", tick: { fill: "var(--c-on-surface-variant)", fontSize: 12, fontFamily: "var(--font-spline-mono)" } };

function TooltipBox({ active, payload, label, unit }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string; unit?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded border border-outline-variant bg-surface-lowest px-3 py-2 text-body-sm shadow-overlay">
      <p className="mb-1 font-mono text-on-surface-variant">{label && /^\d{4}-/.test(label) ? formatDate(label) : label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 font-semibold">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          {p.name}: <span className="font-mono">{p.value === null ? "N/A" : Math.round(p.value * 10) / 10}</span> {unit}
        </p>
      ))}
    </div>
  );
}

/** Y ticks: locale grouping ("1 400"), and the axis sizes itself so labels are never cut. */
function useYTick() {
  const { lang } = useLang();
  const nf = new Intl.NumberFormat(lang === "en" ? "en-GB" : "fr-FR", { maximumFractionDigits: 1 });
  return (v: number) => nf.format(v);
}

const shortDate = (v: string) => (/^\d{4}-/.test(v) ? `${v.slice(8, 10)}/${v.slice(5, 7)}` : v);

export function TrendArea({ data, dataKey, name, unit, color = "var(--c-terracotta)", height = 220, reference }: { data: Record<string, string | number | null>[]; dataKey: string; name: string; unit?: string; color?: string; height?: number; reference?: number }) {
  const id = `g-${dataKey}`;
  const yTick = useYTick();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.28} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--c-outline-variant)" strokeDasharray="3 4" />
        <XAxis dataKey="date" tickFormatter={shortDate} {...axis} tickLine={false} minTickGap={24} />
        <YAxis {...axis} tickLine={false} axisLine={false} width="auto" tickFormatter={yTick} />
        <Tooltip content={<TooltipBox unit={unit} />} />
        {reference !== undefined && <ReferenceLine y={reference} stroke="var(--c-outline)" strokeDasharray="4 4" />}
        <Area type="monotone" dataKey={dataKey} name={name} stroke={color} strokeWidth={2.25} fill={`url(#${id})`} connectNulls={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function TrendLines({ data, series, unit, height = 220 }: { data: Record<string, string | number | null>[]; series: { key: string; name: string; color: string; dashed?: boolean }[]; unit?: string; height?: number }) {
  const yTick = useYTick();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--c-outline-variant)" strokeDasharray="3 4" />
        <XAxis dataKey="date" tickFormatter={shortDate} {...axis} tickLine={false} minTickGap={24} />
        <YAxis {...axis} tickLine={false} axisLine={false} width="auto" tickFormatter={yTick} />
        <Tooltip content={<TooltipBox unit={unit} />} />
        {series.map((s) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.25} strokeDasharray={s.dashed ? "5 5" : undefined} dot={{ r: 3, strokeWidth: 0, fill: s.color }} connectNulls isAnimationActive={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function Bars({ data, dataKey, name, unit, color = "var(--c-navy)", height = 200, xKey = "date" }: { data: Record<string, string | number | null>[]; dataKey: string; name: string; unit?: string; color?: string; height?: number; xKey?: string }) {
  const yTick = useYTick();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="var(--c-outline-variant)" strokeDasharray="3 4" />
        <XAxis dataKey={xKey} tickFormatter={shortDate} {...axis} tickLine={false} minTickGap={16} />
        <YAxis {...axis} tickLine={false} axisLine={false} width="auto" tickFormatter={yTick} allowDecimals={false} />
        <Tooltip content={<TooltipBox unit={unit} />} cursor={{ fill: "var(--c-surface-high)" }} />
        <Bar dataKey={dataKey} name={name} fill={color} radius={[4, 4, 0, 0]} maxBarSize={22} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Capacity bar with explicit numbers (color never alone). */
export function OccupancyBar({ value, capacity, label }: { value: number; capacity: number; label?: string }) {
  const pct = capacity > 0 ? Math.min(100, (value / capacity) * 100) : 0;
  const over = value > capacity;
  const tone = over ? "bg-error" : pct > 90 ? "bg-warning" : "bg-secondary";
  return (
    <div>
      <div className="mb-1 flex justify-between text-body-sm">
        <span className="text-on-surface-variant">{label}</span>
        <span className="font-mono tabular">
          {value.toLocaleString("fr-FR")} / {capacity.toLocaleString("fr-FR")} · {Math.round((value / Math.max(1, capacity)) * 100)} %
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-surface-highest" role="meter" aria-valuenow={value} aria-valuemin={0} aria-valuemax={capacity} aria-label={label}>
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
