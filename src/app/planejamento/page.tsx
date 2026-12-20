import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Hourglass } from "lucide-react";
import { Bars } from "@/components/charts";
import { Badge, Card, Disclaimer, OrigemTag, PageHeader, Progress, SectionTitle, Stat } from "@/components/ui";
import { alocacao, indicadores } from "@/lib/data";
import { money0, pct, signedPct } from "@/lib/format";
import { anosAte, projetar } from "@/lib/projecoes";

export const metadata: Metadata = { title: "Planejamento" };

const objetivos = [
  { nome: "Reserva de emergência", prazo: "curto", alvo: 26300, atual: 13200, data: "set/27", aporte: 700 },
  { nome: "Viagem ao Japão", prazo: "curto", alvo: 6000, atual: 2280, data: "out/27", aporte: 400 },
  { nome: "Troca do carro", prazo: "médio", alvo: 18000, atual: 3500, data: "2029", aporte: 300 },
  { nome: "Entrada de casa maior", prazo: "médio", alvo: 60000, atual: 9000, data: "2031", aporte: 600 },
  { nome: "Independência financeira", prazo: "longo", alvo: 1028000, atual: 60800, data: "2047", aporte: 1500 },
];

const rentabilidade = [
  { ativo: "Fundos indexados", ano: 9.8 },
  { ativo: "Ações", ano: 12.4 },
  { ativo: "Renda fixa", ano: 3.1 },
  { ativo: "Plano de pensões", ano: 6.2 },
  { ativo: "Reserva (conta remunerada)", ano: 2.0 },
];

export default function Planejamento() {
  const totalInv = alocacao.reduce((s, a) => s + a.valor, 0);
  const inflacao = 2.6;
  const base = projetar(60800, 1500, 10, 0.04)[10];
  const cenariosE = [
    { t: "Reduzir restaurantes em € 100/mês e investir a diferença", d: projetar(60800, 1600, 10, 0.04)[10] - base },
    { t: "Aumentar o aporte em € 300/mês após a promoção", d: projetar(60800, 1800, 10, 0.04)[10] - base },
    { t: "Pausar aportes por 12 meses (ex.: licença)", d: projetar(60800, 1500, 10, 0.04)[10] * 0.955 - base },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Planejamento financeiro"
        title="Planos e cenários"
        description="Objetivos de curto, médio e longo prazo, investimentos e simulações do tipo “e se…”."
        actions={
          <Link href="/planejamento/aposentadoria" className="flex items-center gap-2 rounded-xl border border-line-strong px-4 py-2.5 text-sm hover:bg-white/[0.04]">
            <Hourglass size={16} /> Aposentadoria e IF <ArrowUpRight size={14} />
          </Link>
        }
      />

      <Card>
        <SectionTitle label="Curto (até 1 ano) · médio (1–5) · longo (5+)" title="Objetivos financeiros" />
        <ul className="divide-y divide-line">
          {objetivos.map((o) => {
            const falta = o.alvo - o.atual;
            const anos = anosAte(o.atual, o.aporte, o.alvo, o.prazo === "longo" ? 0.04 : 0.01);
            return (
              <li key={o.nome} className="grid items-center gap-3 py-4 md:grid-cols-[1.4fr_2fr_1fr_1fr]">
                <div>
                  <p>{o.nome}</p>
                  <div className="mt-1 flex gap-2">
                    <Badge color={o.prazo === "curto" ? "#4ade80" : o.prazo === "médio" ? "#fbbf24" : "#8b7cf6"}>{o.prazo} prazo</Badge>
                    <span className="text-xs text-faint">meta {o.data}</span>
                  </div>
                </div>
                <div>
                  <Progress value={(o.atual / o.alvo) * 100} />
                  <p className="mt-1.5 text-xs text-muted">
                    {money0(o.atual)} de {money0(o.alvo)} · faltam {money0(falta)}
                  </p>
                </div>
                <p className="text-sm text-muted">{money0(o.aporte)}/mês</p>
                <p className="text-sm">
                  {anos === null ? "—" : `~${anos} ${anos === 1 ? "ano" : "anos"}`}
                  <span className="ml-1 text-xs text-faint">no ritmo atual</span>
                </p>
              </li>
            );
          })}
        </ul>
      </Card>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <SectionTitle label="Diversificação" title="Alocação atual × alvo" />
          <Bars
            data={alocacao.map((a) => ({ classe: a.classe, atual: Math.round((a.valor / totalInv) * 100), alvo: a.alvo }))}
            x="classe"
            series={[
              { key: "atual", name: "Atual (%)", color: "#a8e63a" },
              { key: "alvo", name: "Alvo (%)", color: "#8b7cf6", dashed: true },
            ]}
            height={240}
          />
          <p className="mt-2 text-xs text-faint">Diferenças acima de 5 p.p. indicam que vale rebalancear com os próximos aportes.</p>
        </Card>

        <Card>
          <SectionTitle label="Rentabilidade em 2026" title="Retorno × inflação" right={<OrigemTag origem="real" />} />
          <ul className="space-y-3 text-sm">
            {rentabilidade.map((r) => (
              <li key={r.ativo} className="flex items-center justify-between">
                <span className="text-muted">{r.ativo}</span>
                <span className="flex items-center gap-3 tabular-nums">
                  <span>{signedPct(r.ano)}</span>
                  <span className={`w-24 text-right text-xs ${r.ano - inflacao >= 0 ? "text-up" : "text-down"}`}>
                    real {signedPct(r.ano - inflacao)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-faint">Inflação (IPC Espanha) de referência: {pct(inflacao)} — atualizar na revisão mensal.</p>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_2fr]">
        <div className="grid gap-5">
          <Stat label="Patrimônio investido" value={money0(totalInv)} accent="#a8e63a" />
          <Stat label="Reserva de emergência" value={`${indicadores.mesesReserva.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} meses`} accent="#fbbf24" hint="meta: 6 meses" />
        </div>
        <Card>
          <SectionTitle label="Em 10 anos, cenário intermediário (4% real)" title="Simulação de cenários" right={<OrigemTag origem="estimativa" />} />
          <p className="mb-4 text-sm text-muted">
            Ritmo atual: {money0(1500)}/mês → <span className="text-ink">{money0(base)}</span> investidos daqui a 10 anos.
          </p>
          <ul className="space-y-3">
            {cenariosE.map((c) => (
              <li key={c.t} className="flex items-center justify-between gap-4 rounded-xl border border-line p-3 text-sm">
                <span>{c.t}</span>
                <span className={`shrink-0 tabular-nums ${c.d >= 0 ? "text-up" : "text-down"}`}>
                  {c.d >= 0 ? "+ " : "− "}
                  {money0(Math.abs(c.d))}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Disclaimer>
        Projeções são estimativas com premissas simplificadas (retorno real constante, aportes regulares). Não são recomendação de investimento.
      </Disclaimer>
    </>
  );
}
