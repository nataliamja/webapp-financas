import type { Metadata } from "next";
import { Donut, TrendArea } from "@/components/charts";
import { Avatar, Card, Delta, OrigemTag, PageHeader, SectionTitle, Stat } from "@/components/ui";
import { ativos, historico, indicadores, passivos, patrimonioLiquido, totalAtivos, totalPassivos, type Item } from "@/lib/data";
import { money0, pct } from "@/lib/format";

export const metadata: Metadata = { title: "Patrimônio" };

const cores = ["#a8e63a", "#e9f57a", "#8b7cf6", "#4ade80", "#60a5fa", "#f472b6", "#fbbf24"];

function Grupos({ itens, total, cor }: { itens: Item[]; total: number; cor: string }) {
  const grupos = [...new Set(itens.map((i) => i.grupo))];
  return (
    <div className="space-y-5">
      {grupos.map((g) => {
        const lista = itens.filter((i) => i.grupo === g);
        const soma = lista.reduce((s, i) => s + i.valor, 0);
        return (
          <div key={g}>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-medium">{g}</span>
              <span className="text-muted tabular-nums">
                {money0(soma)} · {pct((soma / total) * 100, 0)}
              </span>
            </div>
            <ul className="space-y-1.5">
              {lista.map((i) => (
                <li key={i.nome} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white/[0.02]">
                  <span className="size-1.5 rounded-full" style={{ background: cor }} />
                  <span className="flex-1 text-muted">{i.nome}</span>
                  <Avatar dono={i.dono} size={18} />
                  <span className="w-24 text-right tabular-nums">{money0(i.valor)}</span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export default function Patrimonio() {
  const porGrupo = [...new Set(ativos.map((a) => a.grupo))].map((g) => ({
    name: g,
    value: ativos.filter((a) => a.grupo === g).reduce((s, a) => s + a.valor, 0),
  }));

  return (
    <>
      <PageHeader
        eyebrow="Gestão financeira"
        title="Patrimônio"
        description="Tudo o que vocês têm menos tudo o que devem. O patrimônio líquido é calculado automaticamente."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Stat label="Ativos" value={money0(totalAtivos)} accent="#4ade80" />
        <Stat label="Passivos" value={money0(totalPassivos)} accent="#f87171" />
        <Stat
          label="Patrimônio líquido"
          value={money0(patrimonioLiquido)}
          accent="#a8e63a"
          delta={<Delta value={indicadores.variacaoPatrimonioAno} />}
          hint="no ano"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle label="Evolução histórica" title="Patrimônio líquido em 2026" right={<OrigemTag origem="real" />} />
          <TrendArea data={historico} x="mes" series={[{ key: "patrimonio", name: "Patrimônio líquido", color: "#a8e63a" }]} height={260} />
        </Card>
        <Card>
          <SectionTitle label="Composição" title="Ativos por tipo" />
          <Donut data={porGrupo} colors={cores} height={200} />
          <ul className="mt-3 space-y-1.5 text-xs">
            {porGrupo.map((g, i) => (
              <li key={g.name} className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: cores[i] }} />
                <span className="flex-1 text-muted">{g.name}</span>
                <span className="tabular-nums">{pct((g.value / totalAtivos) * 100, 0)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle label={money0(totalAtivos)} title="Ativos" />
          <Grupos itens={ativos} total={totalAtivos} cor="#4ade80" />
          <p className="mt-4 text-xs text-faint">Imóvel e carro pelo valor estimado de mercado — atualizar na revisão semestral.</p>
        </Card>
        <Card>
          <SectionTitle label={money0(totalPassivos)} title="Passivos" />
          <Grupos itens={passivos} total={totalPassivos} cor="#f87171" />
        </Card>
      </div>
    </>
  );
}
