"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const axis = { stroke: "#63636f", fontSize: 11, tickLine: false, axisLine: false } as const;
const grid = { stroke: "rgba(255,255,255,0.05)", vertical: false } as const;

const eurShort = (v: number) =>
  Math.abs(v) >= 1000 ? `€${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 0 })}k` : `€${v}`;
const eurFull = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

function TooltipBox({
  active,
  payload,
  label,
  format = eurFull,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string }[];
  label?: string;
  format?: (v: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-line-strong bg-card-2/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      {label && <p className="mb-1 text-muted">{label}</p>}
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 tabular-nums">
          <span className="size-2 rounded-full" style={{ background: p.color }} />
          <span className="text-muted">{p.name}</span>
          <span className="ml-auto pl-3 font-medium">{format(Number(p.value))}</span>
        </p>
      ))}
    </div>
  );
}

type Serie = { key: string; name: string; color: string; dashed?: boolean };
type Row = Record<string, string | number>;

/** Área com gradiente — evolução (patrimônio, saldo). */
export function TrendArea({
  data,
  x,
  series,
  height = 240,
  format = "eur",
}: {
  data: Row[];
  x: string;
  series: Serie[];
  height?: number;
  format?: "eur" | "pct" | "num";
}) {
  const fmt = format === "eur" ? eurFull : format === "pct" ? (v: number) => `${v.toFixed(1)}%` : (v: number) => String(v);
  const tick = format === "eur" ? eurShort : fmt;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 6, left: -8, bottom: 0 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid {...grid} />
        <XAxis dataKey={x} {...axis} />
        <YAxis {...axis} tickFormatter={tick} width={52} domain={["auto", "auto"]} />
        <Tooltip content={<TooltipBox format={fmt} />} cursor={{ stroke: "rgba(255,255,255,0.15)" }} />
        {series.map((s) => (
          <Area
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            strokeDasharray={s.dashed ? "4 4" : undefined}
            fill={s.dashed ? "transparent" : `url(#g-${s.key})`}
            dot={false}
            activeDot={{ r: 4, fill: "#08080c", stroke: s.color, strokeWidth: 2 }}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Linhas simples (planejado × realizado, cenários). */
export function Lines({ data, x, series, height = 240, format = "eur" }: { data: Row[]; x: string; series: Serie[]; height?: number; format?: "eur" | "num" }) {
  const fmt = format === "eur" ? eurFull : (v: number) => v.toLocaleString("pt-BR");
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 10, right: 6, left: -8, bottom: 0 }}>
        <CartesianGrid {...grid} />
        <XAxis dataKey={x} {...axis} />
        <YAxis {...axis} tickFormatter={format === "eur" ? eurShort : undefined} width={52} />
        <Tooltip content={<TooltipBox format={fmt} />} cursor={{ stroke: "rgba(255,255,255,0.15)" }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#9a9aa8" }} />
        {series.map((s) => (
          <Line
            key={s.key}
            type="monotone"
            dataKey={s.key}
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            strokeDasharray={s.dashed ? "5 5" : undefined}
            dot={false}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

/** Barras agrupadas ou empilhadas. */
export function Bars({
  data,
  x,
  series,
  height = 240,
  stacked = false,
  horizontal = false,
}: {
  data: Row[];
  x: string;
  series: Serie[];
  height?: number;
  stacked?: boolean;
  horizontal?: boolean;
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout={horizontal ? "vertical" : "horizontal"}
        margin={{ top: 10, right: 6, left: horizontal ? 10 : -8, bottom: 0 }}
        barGap={4}
      >
        <CartesianGrid {...grid} vertical={horizontal} horizontal={!horizontal} />
        {horizontal ? (
          <>
            <XAxis type="number" {...axis} tickFormatter={eurShort} />
            <YAxis type="category" dataKey={x} {...axis} width={96} />
          </>
        ) : (
          <>
            <XAxis dataKey={x} {...axis} />
            <YAxis {...axis} tickFormatter={eurShort} width={52} />
          </>
        )}
        <Tooltip content={<TooltipBox />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#9a9aa8" }} />}
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.name}
            fill={s.color}
            stackId={stacked ? "s" : undefined}
            radius={stacked && i < series.length - 1 ? 0 : horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}
            maxBarSize={28}
            fillOpacity={s.dashed ? 0.35 : 1}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Rosca de composição (patrimônio, despesas por categoria). */
export function Donut({ data, height = 200, colors }: { data: { name: string; value: number }[]; height?: number; colors: string[] }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Tooltip content={<TooltipBox />} />
        <Pie data={data} dataKey="value" nameKey="name" innerRadius="66%" outerRadius="92%" paddingAngle={2} stroke="none">
          {data.map((d, i) => (
            <Cell key={d.name} fill={colors[i % colors.length]} />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
}

/** Radar para perfis (Big Five, comportamento). */
export function ProfileRadar({
  data,
  axisKey,
  series,
  height = 260,
  domain = [0, 100],
}: {
  data: Row[];
  axisKey: string;
  series: Serie[];
  height?: number;
  domain?: [number, number];
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} outerRadius="66%">
        <PolarGrid stroke="rgba(255,255,255,0.08)" />
        <PolarRadiusAxis domain={domain} tick={false} axisLine={false} />
        <PolarAngleAxis dataKey={axisKey} tick={{ fill: "#9a9aa8", fontSize: 10 }} />
        <Tooltip content={<TooltipBox format={(v) => String(v)} />} />
        {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: "#9a9aa8" }} />}
        {series.map((s) => (
          <Radar key={s.key} dataKey={s.key} name={s.name} stroke={s.color} fill={s.color} fillOpacity={0.18} strokeWidth={2} />
        ))}
      </RadarChart>
    </ResponsiveContainer>
  );
}

/** Sparkline sem eixos, para cartões. */
export function Spark({ data, color = "#a8e63a", height = 56 }: { data: number[]; color?: string; height?: number }) {
  const rows = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={rows} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`spark-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <YAxis hide domain={["dataMin", "dataMax"]} />
        <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.75} fill={`url(#spark-${color.slice(1)})`} dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
