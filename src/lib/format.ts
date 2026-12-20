const eur = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "EUR" });
const eur0 = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const compact = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });

export const money = (v: number) => eur.format(v);
export const money0 = (v: number) => eur0.format(v);
export const moneyCompact = (v: number) => `€ ${compact.format(v)}`;
export const pct = (v: number, digits = 1) =>
  `${v.toLocaleString("pt-BR", { maximumFractionDigits: digits, minimumFractionDigits: digits })}%`;
export const signedPct = (v: number, digits = 1) => `${v > 0 ? "+" : ""}${pct(v, digits)}`;

export const date = (iso: string) =>
  new Date(iso + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
