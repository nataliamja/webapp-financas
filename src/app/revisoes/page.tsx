import type { Metadata } from "next";
import { CalendarClock, FileText } from "lucide-react";
import { Badge, Card, Delta, PageHeader, SectionTitle, Table } from "@/components/ui";
import { ciclos, comparativoPeriodos } from "@/lib/data";
import { date, money0, pct } from "@/lib/format";

export const metadata: Metadata = { title: "Revisões" };

const HOJE = "2026-12-20";
const diasAte = (iso: string) => Math.round((new Date(iso).getTime() - new Date(HOJE).getTime()) / 86400000);

const destaques = {
  conquistas: ["Patrimônio líquido +24,5% no ano", "Reserva passou de 3 meses", "5 metas concluídas (3 em 2025)"],
  mudancas: ["Aporte automático no dia do salário desde março", "Nova categoria: Viagens com orçamento próprio"],
  desvios: ["Restaurantes acima do orçamento em 7 dos 12 meses", "Saúde (dimensão) de B abaixo de 6 no ano todo"],
  oportunidades: ["Rebalancear a carteira com os próximos aportes", "Revisar assinaturas pouco usadas (~€ 276/ano)"],
};

export default function Revisoes() {
  return (
    <>
      <PageHeader
        eyebrow="Sistema de acompanhamento"
        title="Revisões"
        description="Quatro ciclos para manter o plano vivo: semanal, mensal, semestral e anual."
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {ciclos.map((c) => {
          const d = diasAte(c.proxima);
          return (
            <Card key={c.id}>
              <div className="flex items-center justify-between">
                <p className="text-lg font-medium">{c.nome}</p>
                <Badge color={d <= 1 ? "#fbbf24" : "#a8e63a"}>{d <= 0 ? "hoje" : `em ${d} dias`}</Badge>
              </div>
              <p className="mt-1 text-sm text-muted">{c.foco}</p>
              <ul className="mt-4 space-y-2 text-sm">
                {c.perguntas.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-muted" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex justify-between border-t border-line pt-3 text-xs text-muted">
                <span className="flex items-center gap-1">
                  <CalendarClock size={12} /> {c.duracao}
                </span>
                <span>última: {date(c.ultima)}</span>
              </div>
              <button className="mt-4 w-full rounded-xl border border-line-strong py-2 text-sm hover:bg-white/[0.04]">Começar revisão</button>
            </Card>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle icon={<FileText size={12} />} label="Relatório automático" title="2026 × 2025" />
          <Table head={["Indicador", "2025", "2026", "Variação"]}>
            {comparativoPeriodos.map((r) => {
              const f = (v: number) => (r.formato === "money" ? money0(v) : r.formato === "pct" ? pct(v) : String(v));
              const varPct = r.formato === "pct" ? r.atual - r.anterior : ((r.atual - r.anterior) / r.anterior) * 100;
              const ruimSeSobe = r.indicador.startsWith("Despesa");
              return (
                <tr key={r.indicador}>
                  <td className="px-4 py-3">{r.indicador}</td>
                  <td className="px-4 py-3 text-muted tabular-nums">{f(r.anterior)}</td>
                  <td className="px-4 py-3 tabular-nums">{f(r.atual)}</td>
                  <td className="px-4 py-3">
                    <Delta value={varPct} suffix={r.formato === "pct" ? " p.p." : "%"} invert={ruimSeSobe} />
                  </td>
                </tr>
              );
            })}
          </Table>
        </Card>
        <Card>
          <SectionTitle label="Para a revisão anual" title="Destaques do período" />
          {(
            [
              ["Conquistas", destaques.conquistas, "#4ade80"],
              ["Mudanças", destaques.mudancas, "#8b7cf6"],
              ["Desvios", destaques.desvios, "#f87171"],
              ["Oportunidades", destaques.oportunidades, "#e9f57a"],
            ] as const
          ).map(([t, itens, cor]) => (
            <div key={t} className="mb-4 last:mb-0">
              <p className="mb-1.5 text-xs" style={{ color: cor }}>
                {t}
              </p>
              <ul className="space-y-1 text-sm text-muted">
                {itens.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}
