import type { ReactNode } from "react";
import type { Dono, Origem } from "@/lib/data";
import { corDono, nomeDono, pessoas } from "@/lib/data";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("card p-5", className)}>{children}</div>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-3 flex items-center gap-2 text-sm text-muted">
            <span className="size-2 rounded-full bg-kiwi shadow-[0_0_12px] shadow-kiwi" />
            {eyebrow}
          </p>
        )}
        <h1 className="text-4xl font-medium tracking-tight text-balance">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
      </div>
      {actions}
    </header>
  );
}

export function SectionTitle({ icon, label, title, right }: { icon?: ReactNode; label?: string; title: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3">
      <div>
        {label && (
          <p className="mb-1 flex items-center gap-1.5 text-xs text-muted">
            {icon}
            {label}
          </p>
        )}
        <h2 className="text-lg font-medium">{title}</h2>
      </div>
      {right}
    </div>
  );
}

export function Delta({ value, suffix = "%", invert = false }: { value: number; suffix?: string; invert?: boolean }) {
  const good = invert ? value < 0 : value >= 0;
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
        good ? "bg-up/10 text-up" : "bg-down/10 text-down",
      )}
    >
      {value > 0 ? "+ " : value < 0 ? "− " : ""}
      {Math.abs(value).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}
      {suffix}
    </span>
  );
}

export function Stat({
  label,
  value,
  hint,
  delta,
  accent,
}: {
  label: string;
  value: string;
  hint?: ReactNode;
  delta?: ReactNode;
  accent?: string;
}) {
  return (
    <Card className="overflow-hidden">
      {accent && <span className="absolute top-6 left-0 h-7 w-0.5 rounded-r" style={{ background: accent }} />}
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 text-[1.75rem] leading-none font-medium tracking-tight tabular-nums">{value}</p>
      {(delta || hint) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
          {delta}
          {hint}
        </div>
      )}
    </Card>
  );
}

export function Progress({ value, color = "var(--color-kiwi)", className }: { value: number; color?: string; className?: string }) {
  return (
    <div className={cx("h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]", className)}>
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }} />
    </div>
  );
}

export function Badge({ children, className, color }: { children: ReactNode; className?: string; color?: string }) {
  return (
    <span
      className={cx("inline-flex items-center gap-1 rounded-md border border-line px-1.5 py-0.5 text-[11px] font-medium", className)}
      style={color ? { color, borderColor: `${color}40`, background: `${color}14` } : undefined}
    >
      {children}
    </span>
  );
}

export function Avatar({ dono, size = 22 }: { dono: Dono; size?: number }) {
  const label = dono === "casal" ? `${pessoas.a.iniciais}+${pessoas.b.iniciais}` : pessoas[dono].iniciais;
  return (
    <span
      title={nomeDono(dono)}
      className="inline-grid shrink-0 place-items-center rounded-full text-[10px] font-semibold text-black"
      style={{ width: size, height: size, background: corDono(dono) }}
    >
      {label}
    </span>
  );
}

const origemInfo: Record<Origem, { label: string; color: string; title: string }> = {
  real: { label: "Dado real", color: "#4ade80", title: "Calculado a partir do que vocês registraram" },
  estimativa: { label: "Estimativa", color: "#fbbf24", title: "Projeção ou cálculo com premissas — pode não se confirmar" },
  sugestao: { label: "Sugestão", color: "#8b7cf6", title: "Ideia para testar; não é uma recomendação definitiva" },
};

/** Etiqueta que separa dados reais, estimativas e sugestões (requisito da plataforma). */
export function OrigemTag({ origem }: { origem: Origem }) {
  const o = origemInfo[origem];
  return (
    <span title={o.title}>
      <Badge color={o.color}>{o.label}</Badge>
    </span>
  );
}

export function Ring({ value, size = 120, stroke = 10, label, color }: { value: number; size?: number; stroke?: number; label?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgb(255 255 255 / 0.07)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color ?? "url(#ring-grad)"}
          strokeWidth={stroke}
          // Sem isto, a ponta redonda deixaria um ponto aceso no 0%.
          strokeLinecap={value > 0 ? "round" : "butt"}
          fill="none"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(100, Math.max(0, value)) / 100)}
        />
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e9f57a" />
            <stop offset="100%" stopColor="#a8e63a" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{label}</div>
    </div>
  );
}

export function Table({ head, children }: { head: ReactNode[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-line bg-white/[0.02] text-left text-xs text-muted">
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 font-normal">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
    </div>
  );
}

export function Tabs({ items, active }: { items: string[]; active: string }) {
  return (
    <div className="inline-flex rounded-xl border border-line bg-white/[0.02] p-1 text-sm">
      {items.map((i) => (
        <span key={i} className={cx("rounded-lg px-3 py-1.5", i === active ? "bg-violet/20 text-ink" : "text-muted")}>
          {i}
        </span>
      ))}
    </div>
  );
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return <p className="mt-4 rounded-xl border border-line bg-white/[0.02] px-4 py-3 text-xs leading-relaxed text-muted">{children}</p>;
}
