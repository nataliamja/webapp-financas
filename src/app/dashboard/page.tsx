import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Info, Target } from "lucide-react";
import { Bars, Spark, TrendArea } from "@/components/charts";
import { Avatar, Badge, Card, Delta, OrigemTag, PageHeader, Progress, Ring, SectionTitle, Stat } from "@/components/ui";
import {
  alertas,
  dimensoes,
  evolucaoDimensoes,
  historico,
  indicadores,
  metas,
  nomeDono,
  passivos,
  pessoas,
  saudeFinanceira,
  totalPassivos,
} from "@/lib/data";
import { money0, pct } from "@/lib/format";

const nivelIcon = {
  atencao: <AlertTriangle size={16} className="text-warn" />,
  info: <Info size={16} className="text-violet" />,
  ok: <CheckCircle2 size={16} className="text-up" />,
};

export default function Dashboard() {
  const ant = historico[historico.length - 2];
  const ult = historico[historico.length - 1];
  const varDespesa = ((ult.despesas - ult.despesasPlanejadas) / ult.despesasPlanejadas) * 100;

  return (
    <>
      <PageHeader
        eyebrow="Última atualização: hoje, 20 dez"
        title="Visão do casal"
        description="Onde vocês estão, como estão evoluindo e o que precisa de atenção."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted">Saúde financeira familiar</p>
              <p className="mt-1 text-xs text-faint">Índice do Kiwi, 0 a 100</p>
            </div>
            <OrigemTag origem="estimativa" />
          </div>
          <div className="mt-4 flex items-center gap-6">
            <Ring
              value={saudeFinanceira.nota}
              size={132}
              label={
                <div>
                  <p className="text-3xl font-medium">{saudeFinanceira.nota}</p>
                  <p className="text-xs text-muted">boa</p>
                </div>
              }
            />
            <ul className="flex-1 space-y-2.5">
              {saudeFinanceira.componentes.map((c) => (
                <li key={c.nome}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted">{c.nome}</span>
                    <span className="tabular-nums">{c.nota}</span>
                  </div>
                  <Progress value={c.nota} color={c.nota >= 75 ? "#a8e63a" : c.nota >= 65 ? "#e9f57a" : "#fbbf24"} />
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <Card>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm text-muted">Patrimônio líquido</p>
              <p className="mt-2 text-4xl font-medium tracking-tight tabular-nums">{money0(indicadores.patrimonioLiquido)}</p>
              <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                <Delta value={indicadores.variacaoPatrimonioAno} /> em 2026
              </div>
            </div>
            <Link href="/financas/patrimonio" className="flex items-center gap-1 text-sm text-muted hover:text-ink">
              Detalhes <ArrowUpRight size={14} />
            </Link>
          </div>
          <TrendArea data={historico} x="mes" series={[{ key: "patrimonio", name: "Patrimônio líquido", color: "#a8e63a" }]} height={190} />
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat
          label="Receitas · dez"
          value={money0(ult.receitas)}
          accent="#4ade80"
          delta={<Delta value={((ult.receitas - ant.receitas) / ant.receitas) * 100} />}
          hint="vs nov"
        />
        <Stat
          label="Despesas · dez"
          value={money0(ult.despesas)}
          accent="#f87171"
          delta={<Delta value={varDespesa} invert />}
          hint="vs planejado"
        />
        <Stat
          label="Taxa de poupança"
          value={pct(indicadores.taxaPoupanca)}
          accent="#e9f57a"
          hint={<>média do ano {pct(indicadores.taxaPoupancaAno)}</>}
        />
        <Stat
          label="Taxa de investimento"
          value={pct(indicadores.taxaInvestimento)}
          accent="#8b7cf6"
          hint={<>{money0(ult.investido)} investidos</>}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle label="Planejado × realizado" title="Despesas mês a mês" right={<OrigemTag origem="real" />} />
          <Bars
            data={historico}
            x="mes"
            series={[
              { key: "despesasPlanejadas", name: "Planejado", color: "#8b7cf6", dashed: true },
              { key: "despesas", name: "Realizado", color: "#a8e63a" },
            ]}
            height={250}
          />
        </Card>

        <Card>
          <SectionTitle label="O que precisa de atenção" title="Alertas" />
          <ul className="space-y-3">
            {alertas.map((a) => (
              <li key={a.titulo} className="flex gap-3 rounded-xl border border-line bg-white/[0.015] p-3">
                <span className="mt-0.5">{nivelIcon[a.nivel]}</span>
                <div>
                  <p className="text-sm">{a.titulo}</p>
                  <p className="mt-0.5 text-xs text-muted">{a.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <SectionTitle
            label="Individuais e compartilhadas"
            title="Progresso das metas"
            right={
              <Link href="/evolucao" className="flex items-center gap-1 text-sm text-muted hover:text-ink">
                Ver todas <ArrowUpRight size={14} />
              </Link>
            }
          />
          <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {metas.slice(0, 6).map((m) => {
              const d = dimensoes.find((x) => x.id === m.dimensao)!;
              return (
                <li key={m.id}>
                  <div className="mb-2 flex items-center gap-2">
                    <Avatar dono={m.dono} />
                    <p className="flex-1 truncate text-sm">{m.titulo}</p>
                    <span className="text-sm tabular-nums">{m.progresso}%</span>
                  </div>
                  <Progress value={m.progresso} color={d.cor} />
                  <p className="mt-1.5 text-xs text-faint">
                    {d.curto} · {nomeDono(m.dono)} · consistência {m.consistencia}%
                  </p>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card>
          <SectionTitle label="Dívidas e compromissos" title={money0(totalPassivos)} />
          <ul className="space-y-3 text-sm">
            {passivos.map((p) => (
              <li key={p.nome} className="flex justify-between">
                <span className="text-muted">{p.nome}</span>
                <span className="tabular-nums">{money0(p.valor)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Comprometimento da renda</span>
              <span>{pct(indicadores.comprometimentoRenda)}</span>
            </div>
            <Progress value={indicadores.comprometimentoRenda} className="mt-2" color="#fbbf24" />
            <p className="mt-2 text-xs text-faint">Parcelas mensais de dívidas ÷ renda mensal regular</p>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {(["a", "b"] as const).map((id) => {
          const ev = evolucaoDimensoes[id];
          const atual = ev[ev.length - 1];
          const inicio = ev[0];
          return (
            <Card key={id}>
              <SectionTitle
                icon={<Target size={12} />}
                label="Evolução pessoal · satisfação de 0 a 10"
                title={pessoas[id].nome}
                right={
                  <Link href={`/perfis/${id}`} className="text-sm text-muted hover:text-ink">
                    Perfil
                  </Link>
                }
              />
              <div className="grid grid-cols-2 gap-4">
                {dimensoes.map((d) => (
                  <div key={d.id} className="rounded-xl border border-line p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted">{d.curto}</p>
                      <Badge color={d.cor}>
                        {atual[d.id] - inicio[d.id] >= 0 ? "+" : ""}
                        {atual[d.id] - inicio[d.id]} no ano
                      </Badge>
                    </div>
                    <p className="mt-1 text-xl font-medium">{atual[d.id]}</p>
                    <Spark data={ev.map((e) => e[d.id])} color={d.cor} height={36} />
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
