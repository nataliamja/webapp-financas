import type { Metadata } from "next";
import { Sparkles, ThumbsUp, Eye } from "lucide-react";
import { Bars } from "@/components/charts";
import { Avatar, Card, Disclaimer, OrigemTag, PageHeader, SectionTitle } from "@/components/ui";
import { insights, nomeDono } from "@/lib/data";

export const metadata: Metadata = { title: "Análise comportamental" };

const porHorario = [
  { faixa: "6–12h", valor: 180 },
  { faixa: "12–18h", valor: 410 },
  { faixa: "18–22h", valor: 520 },
  { faixa: "22–1h", valor: 690 },
];

const porDia = [
  { dia: "Seg", valor: 42 },
  { dia: "Ter", valor: 38 },
  { dia: "Qua", valor: 55 },
  { dia: "Qui", valor: 61 },
  { dia: "Sex", valor: 148 },
  { dia: "Sáb", valor: 172 },
  { dia: "Dom", valor: 96 },
];

const padroes = [
  { nome: "Compras por impulso", sinal: "moderado", quem: "b" as const },
  { nome: "Dificuldade de poupar", sinal: "baixo", quem: "casal" as const },
  { nome: "Procrastinação em decisões", sinal: "moderado", quem: "a" as const },
  { nome: "Falta de consistência", sinal: "baixo", quem: "casal" as const },
  { nome: "Excesso em uma categoria", sinal: "moderado", quem: "casal" as const },
  { nome: "Dificuldade de planejamento", sinal: "baixo", quem: "casal" as const },
];

export default function Analise() {
  const favorece = insights.filter((i) => i.efeito === "favorece");
  const atencao = insights.filter((i) => i.efeito === "atencao");

  return (
    <>
      <PageHeader
        eyebrow="Beta"
        title="Análise comportamental"
        description="Conexões entre comportamentos, decisões e resultados — observações a partir dos dados de vocês, sem julgamentos."
      />

      <Card>
        <SectionTitle label="Sinais nos últimos 90 dias" title="Padrões observados" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {padroes.map((p) => (
            <div key={p.nome} className="flex items-center justify-between rounded-xl border border-line p-3">
              <div className="flex items-center gap-2.5">
                <Avatar dono={p.quem} size={20} />
                <span className="text-sm">{p.nome}</span>
              </div>
              <span className={`text-xs ${p.sinal === "moderado" ? "text-warn" : "text-up"}`}>sinal {p.sinal}</span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle label="Compras pessoais · nov–dez" title="Gasto por horário" right={<OrigemTag origem="real" />} />
          <Bars data={porHorario} x="faixa" series={[{ key: "valor", name: "Gasto", color: "#8b7cf6" }]} height={220} />
        </Card>
        <Card>
          <SectionTitle label="Restaurantes · média semanal" title="Gasto por dia da semana" right={<OrigemTag origem="real" />} />
          <Bars data={porDia} x="dia" series={[{ key: "valor", name: "Gasto", color: "#e9f57a" }]} height={220} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-medium">
            <ThumbsUp size={16} className="text-up" /> O que está ajudando
          </h2>
          <div className="space-y-4">
            {favorece.map((i) => (
              <Insight key={i.id} i={i} />
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-4 flex items-center gap-2 text-lg font-medium">
            <Eye size={16} className="text-warn" /> Pontos de atenção e ideias
          </h2>
          <div className="space-y-4">
            {atencao.map((i) => (
              <Insight key={i.id} i={i} />
            ))}
          </div>
        </section>
      </div>

      <Disclaimer>
        <Sparkles size={12} className="mr-1 inline text-violet" />
        Cada observação indica de onde veio: <strong className="text-ink">dado real</strong> (calculado do que vocês registraram),{" "}
        <strong className="text-ink">estimativa</strong> (cálculo com premissas) ou <strong className="text-ink">sugestão</strong> (ideia para
        testar). Correlação não é causa — use como ponto de partida para conversar, não como veredito.
      </Disclaimer>
    </>
  );
}

function Insight({ i }: { i: (typeof insights)[number] }) {
  return (
    <Card>
      <div className="flex items-start gap-3">
        <Avatar dono={i.pessoa} size={24} />
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium">{i.titulo}</p>
            <OrigemTag origem={i.origem} />
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{i.texto}</p>
          <p className="mt-2 text-xs text-faint">
            {nomeDono(i.pessoa)} · base: {i.base}
          </p>
        </div>
      </div>
    </Card>
  );
}
