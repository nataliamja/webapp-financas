import type { Metadata } from "next";
import { Bars, Donut, TrendArea } from "@/components/charts";
import { Card, OrigemTag, PageHeader, Progress, SectionTitle, Stat } from "@/components/ui";
import { fontesReceita, historico, indicadores, orcamento, patrimonioAnual } from "@/lib/data";
import { money0, pct } from "@/lib/format";

export const metadata: Metadata = { title: "Indicadores financeiros" };

const cores = ["#a8e63a", "#8b7cf6", "#e9f57a", "#4ade80", "#f472b6", "#fbbf24", "#60a5fa", "#f87171", "#9a9aa8"];

export default function Financas() {
  const totalReceitaAno = historico.reduce((s, h) => s + h.receitas, 0);
  const totalDespesaAno = historico.reduce((s, h) => s + h.despesas, 0);

  return (
    <>
      <PageHeader
        eyebrow="Gestão financeira"
        title="Indicadores financeiros"
        description="Os números que mostram a saúde do dinheiro da família, mês a mês e no ano."
      />

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Receita familiar · 2026" value={money0(totalReceitaAno)} accent="#4ade80" hint={<>{money0(totalReceitaAno / 12)}/mês</>} />
        <Stat label="Despesas totais · 2026" value={money0(totalDespesaAno)} accent="#f87171" hint={<>{money0(totalDespesaAno / 12)}/mês</>} />
        <Stat label="Saldo do ano" value={money0(totalReceitaAno - totalDespesaAno)} accent="#a8e63a" hint={<>taxa de poupança {pct(indicadores.taxaPoupancaAno)}</>} />
        <Stat label="Custo de vida médio" value={money0(indicadores.custoVidaMedio)} accent="#8b7cf6" hint="por mês, últimos 12 meses" />
        <Stat
          label="Reserva de emergência"
          value={money0(indicadores.reservaEmergencia)}
          hint={<>{indicadores.mesesReserva.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} de {indicadores.metaMesesReserva} meses</>}
        />
        <Stat label="Endividamento" value={pct(indicadores.endividamento)} hint="dívidas ÷ ativos" />
        <Stat label="Comprometimento da renda" value={pct(indicadores.comprometimentoRenda)} hint="parcelas ÷ renda" />
        <Stat label="Taxa de investimento · dez" value={pct(indicadores.taxaInvestimento)} hint="aportes ÷ receita" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <SectionTitle label="Evolução mensal" title="Receitas × despesas" right={<OrigemTag origem="real" />} />
          <Bars
            data={historico}
            x="mes"
            series={[
              { key: "receitas", name: "Receitas", color: "#4ade80" },
              { key: "despesas", name: "Despesas", color: "#f87171" },
            ]}
            height={260}
          />
        </Card>
        <Card>
          <SectionTitle label="Evolução mensal" title="Taxa de poupança" right={<OrigemTag origem="real" />} />
          <TrendArea data={historico} x="mes" series={[{ key: "taxaPoupanca", name: "Taxa de poupança", color: "#e9f57a" }]} format="pct" height={260} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card>
          <SectionTitle label="Dezembro" title="Despesas por categoria" />
          <Donut data={orcamento.map((o) => ({ name: o.categoria, value: o.realizado }))} colors={cores} height={190} />
          <ul className="mt-3 space-y-1.5 text-xs">
            {orcamento.map((o, i) => (
              <li key={o.categoria} className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: cores[i] }} />
                <span className="flex-1 text-muted">{o.categoria}</span>
                <span className="tabular-nums">{money0(o.realizado)}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <SectionTitle label="Dezembro" title="Orçamento por categoria" />
          <ul className="space-y-4">
            {orcamento.map((o) => {
              const uso = (o.realizado / o.planejado) * 100;
              return (
                <li key={o.categoria}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span>{o.categoria}</span>
                    <span className={uso > 100 ? "text-down" : "text-muted"}>
                      {money0(o.realizado)} / {money0(o.planejado)}
                    </span>
                  </div>
                  <Progress value={uso} color={uso > 100 ? "#f87171" : uso > 90 ? "#fbbf24" : "#a8e63a"} />
                </li>
              );
            })}
          </ul>
        </Card>

        <div className="space-y-5">
          <Card>
            <SectionTitle label="2026" title="Fontes de receita" />
            <ul className="space-y-3 text-sm">
              {fontesReceita.map((f) => (
                <li key={f.fonte}>
                  <div className="mb-1 flex justify-between">
                    <span className="text-muted">{f.fonte}</span>
                    <span className="tabular-nums">{money0(f.valor)}</span>
                  </div>
                  <Progress value={(f.valor / fontesReceita[0].valor) * 100} color="#4ade80" />
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <SectionTitle label="Evolução anual" title="Patrimônio líquido" />
            <Bars data={patrimonioAnual} x="ano" series={[{ key: "valor", name: "Patrimônio", color: "#a8e63a" }]} height={170} />
          </Card>
        </div>
      </div>
    </>
  );
}
