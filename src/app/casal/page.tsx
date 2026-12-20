import type { Metadata } from "next";
import { Puzzle, Sprout } from "lucide-react";
import { Bars, ProfileRadar, TrendArea } from "@/components/charts";
import { Avatar, Card, OrigemTag, PageHeader, Progress, SectionTitle } from "@/components/ui";
import { dimensoes, evolucaoDimensoes, gastoPorPessoa, metas, perfis, pessoas } from "@/lib/data";

export const metadata: Metadata = { title: "Casal" };

const juntar = <T extends { nome?: string; traco?: string; valor: number }>(a: T[], b: T[]) =>
  a.map((x, i) => ({ eixo: x.traco ?? x.nome ?? "", a: x.valor, b: b[i].valor }));

const alinhamento = [
  { prioridade: "Segurança financeira (reserva)", importancia: 9, comportamento: 7 },
  { prioridade: "Viagens e experiências", importancia: 8, comportamento: 6 },
  { prioridade: "Saúde", importancia: 9, comportamento: 5 },
  { prioridade: "Crescimento na carreira", importancia: 7, comportamento: 7 },
];

const complementaridades = [
  { t: "Planejamento + iniciativa", d: "A organiza o orçamento com detalhe; B destrava decisões que ficam paradas. Juntos, planos saem do papel mais rápido." },
  { t: "Risco equilibrado", d: "Tolerâncias diferentes ao risco ajudam a chegar a uma carteira moderada, que nenhum dos dois escolheria sozinho." },
  { t: "Hábitos com gatilho", d: "Os dois mantêm melhor hábitos com dia e hora marcados — vale usar isso nas metas compartilhadas." },
];

export default function Casal() {
  const evol = evolucaoDimensoes.a.map((x, i) => {
    const y = evolucaoDimensoes.b[i];
    const media = (o: typeof x) => (o.pessoal + o.saude + o.relacoes + o.carreira) / 4;
    return { tri: x.tri, a: media(x), b: media(y), casal: (media(x) + media(y)) / 2 };
  });
  const compartilhadas = metas.filter((m) => m.dono === "casal");

  return (
    <>
      <PageHeader
        eyebrow="Comparativo do casal"
        title="Juntos, cada um do seu jeito"
        description="Diferenças e complementaridades para crescer junto — não é uma competição."
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle label="Média das 4 dimensões, 0 a 10" title="Evolução individual e conjunta" right={<OrigemTag origem="real" />} />
          <TrendArea
            data={evol}
            x="tri"
            format="num"
            series={[
              { key: "casal", name: "Casal", color: "#e9f57a" },
              { key: "a", name: pessoas.a.nome, color: pessoas.a.cor, dashed: true },
              { key: "b", name: pessoas.b.nome, color: pessoas.b.cor, dashed: true },
            ]}
            height={250}
          />
        </Card>
        <Card>
          <SectionTitle label="Metas compartilhadas" title="O que estão construindo juntos" />
          <ul className="space-y-5">
            {compartilhadas.map((m) => (
              <li key={m.id}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span>{m.titulo}</span>
                  <span className="tabular-nums">{m.progresso}%</span>
                </div>
                <Progress value={m.progresso} />
                <p className="mt-1 text-xs text-faint">consistência {m.consistencia}%</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 mb-3 text-xs text-faint">Metas individuais — resultado médio</p>
          {(["a", "b"] as const).map((id) => {
            const lista = metas.filter((m) => m.dono === id);
            const media = Math.round(lista.reduce((s, m) => s + m.progresso, 0) / lista.length);
            return (
              <div key={id} className="mb-3 flex items-center gap-3">
                <Avatar dono={id} />
                <Progress value={media} color={pessoas[id].cor} />
                <span className="w-10 text-right text-sm tabular-nums">{media}%</span>
              </div>
            );
          })}
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle label="Big Five" title="Perfis comportamentais" />
          <ProfileRadar
            data={juntar(perfis.a.bigFive, perfis.b.bigFive)}
            axisKey="eixo"
            series={[
              { key: "a", name: pessoas.a.nome, color: pessoas.a.cor },
              { key: "b", name: pessoas.b.nome, color: pessoas.b.cor },
            ]}
            height={280}
          />
        </Card>
        <Card>
          <SectionTitle label="Hábitos e crenças" title="Relação com dinheiro" />
          <ProfileRadar
            data={juntar(perfis.a.dinheiro, perfis.b.dinheiro)}
            axisKey="eixo"
            series={[
              { key: "a", name: pessoas.a.nome, color: pessoas.a.cor },
              { key: "b", name: pessoas.b.nome, color: pessoas.b.cor },
            ]}
            height={280}
          />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle label="Dezembro · gastos individuais e a parte de cada um nos compartilhados" title="Onde cada um gasta" />
          <Bars
            data={gastoPorPessoa}
            x="categoria"
            series={[
              { key: "a", name: pessoas.a.nome, color: pessoas.a.cor },
              { key: "b", name: pessoas.b.nome, color: pessoas.b.cor },
            ]}
            height={260}
          />
        </Card>
        <Card>
          <SectionTitle icon={<Puzzle size={12} />} label="Complementaridades" title="Como as diferenças ajudam" />
          <ul className="space-y-4">
            {complementaridades.map((c) => (
              <li key={c.t}>
                <p className="text-sm">{c.t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{c.d}</p>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-5">
        <SectionTitle
          icon={<Sprout size={12} />}
          label="Importância declarada × comportamento registrado (0 a 10)"
          title="Alinhamento entre prioridades e comportamentos"
          right={<OrigemTag origem="estimativa" />}
        />
        <div className="grid gap-x-10 gap-y-5 md:grid-cols-2">
          {alinhamento.map((a) => {
            const gap = a.importancia - a.comportamento;
            return (
              <div key={a.prioridade}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{a.prioridade}</span>
                  <span className={gap >= 3 ? "text-warn" : "text-muted"}>{gap >= 3 ? "oportunidade" : "alinhado"}</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="w-24">Importância</span>
                    <Progress value={a.importancia * 10} color="#8b7cf6" />
                    <span className="w-4">{a.importancia}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted">
                    <span className="w-24">Comportamento</span>
                    <Progress value={a.comportamento * 10} color="#a8e63a" />
                    <span className="w-4">{a.comportamento}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-5 text-xs text-faint">
          “Comportamento” combina tempo e dinheiro registrados em cada área ({dimensoes.map((d) => d.curto).join(", ")}). É uma aproximação
          para conversa, não uma nota.
        </p>
      </Card>
    </>
  );
}
