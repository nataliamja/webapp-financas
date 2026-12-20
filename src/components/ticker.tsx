import { indicadores } from "@/lib/data";
import { money0, pct } from "@/lib/format";

/** Faixa de indicadores no topo, como o "ticker" da referência. */
export function Ticker() {
  const items = [
    { label: "Patrimônio líquido", value: money0(indicadores.patrimonioLiquido), dot: "#a8e63a" },
    { label: "Saldo de dezembro", value: money0(indicadores.saldoMes), dot: "#4ade80" },
    { label: "Taxa de poupança", value: pct(indicadores.taxaPoupanca), dot: "#e9f57a" },
    { label: "Reserva", value: `${indicadores.mesesReserva.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} meses`, dot: "#fbbf24" },
    { label: "Endividamento", value: pct(indicadores.endividamento), dot: "#f87171" },
    { label: "Custo de vida médio", value: money0(indicadores.custoVidaMedio), dot: "#8b7cf6" },
  ];
  return (
    <div className="flex overflow-x-auto border-b border-line text-sm whitespace-nowrap">
      {items.map((i) => (
        <div key={i.label} className="flex items-center gap-3 border-r border-line px-6 py-3.5 last:border-r-0">
          <span className="size-2 rounded-full" style={{ background: i.dot }} />
          <span className="text-muted">{i.label}</span>
          <span className="font-medium tabular-nums">{i.value}</span>
        </div>
      ))}
    </div>
  );
}
