import { CheckCircle2, Eye } from "lucide-react";
import { Lines, ProfileRadar } from "@/components/charts";
import { MetaCard } from "@/components/meta-card";
import { Avatar, Badge, Card, Disclaimer, OrigemTag, PageHeader, Progress, SectionTitle, Stat } from "@/components/ui";
import { dimensoes, evolucaoDimensoes, metas, perfis, pessoas, type PessoaId } from "@/lib/data";
import { money0, pct } from "@/lib/format";

function Barras({ itens, cor }: { itens: { nome: string; valor: number }[]; cor: string }) {
  return (
    <ul className="space-y-3">
      {itens.map((i) => (
        <li key={i.nome}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-muted">{i.nome}</span>
            <span className="tabular-nums">{i.valor}</span>
          </div>
          <Progress value={i.valor} color={cor} />
        </li>
      ))}
    </ul>
  );
}

export function Perfil({ pessoa }: { pessoa: PessoaId }) {
  const p = pessoas[pessoa];
  const perfil = perfis[pessoa];
  const minhas = metas.filter((m) => m.dono === pessoa);

  return (
    <>
      <PageHeader
        eyebrow="Perfil individual"
        title={p.nome}
        description={perfil.resumo}
        actions={
          <div className="flex items-center gap-3">
            <Avatar dono={pessoa} size={44} />
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Renda líquida mensal" value={money0(perfil.rendaMes)} accent={p.cor} />
        <Stat label="Gastos individuais · média" value={money0(perfil.gastosMes)} accent="#f87171" hint="inclui a parte nos gastos do casal" />
        <Stat label="Perfil de risco" value={perfil.risco.rotulo} accent="#8b7cf6" />
        <Stat label="Metas ativas" value={String(minhas.length)} accent="#e9f57a" hint="individuais" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card>
          <SectionTitle label="Personalidade · modelo Big Five" title="Traços de personalidade" right={<Badge color="#4ade80">Validado</Badge>} />
          <ProfileRadar data={perfil.bigFive} axisKey="traco" series={[{ key: "valor", name: p.nome, color: p.cor }]} height={250} />
          <p className="text-xs text-faint">Percentil aproximado (0–100) a partir de um inventário curto. Descreve tendências, não rótulos.</p>
        </Card>
        <Card>
          <SectionTitle label="Hábitos, disciplina, motivação e decisões" title="Perfil comportamental" right={<Badge color="#fbbf24">Questionário próprio</Badge>} />
          <Barras itens={perfil.comportamento} cor={p.cor} />
        </Card>
        <Card>
          <SectionTitle label="Relação com dinheiro e consumo" title="Perfil financeiro" right={<Badge color="#fbbf24">Questionário próprio</Badge>} />
          <Barras itens={perfil.dinheiro} cor="#e9f57a" />
          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
            <div>
              <p className="text-xs text-muted">Tolerância ao risco</p>
              <p>{pct(perfil.risco.tolerancia, 0)}</p>
            </div>
            <div>
              <p className="text-xs text-muted">Capacidade de assumir risco</p>
              <p>{pct(perfil.risco.capacidade, 0)}</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle label="Satisfação de 0 a 10, por trimestre" title="Evolução nas quatro dimensões" right={<OrigemTag origem="real" />} />
          <Lines
            data={evolucaoDimensoes[pessoa]}
            x="tri"
            format="num"
            series={dimensoes.map((d) => ({ key: d.id, name: d.curto, color: d.cor }))}
            height={250}
          />
        </Card>
        <Card>
          <SectionTitle label="Da avaliação inicial" title="Objetivos e observações" />
          <p className="mb-2 text-xs text-faint">Objetivos pessoais</p>
          <div className="mb-5 flex flex-wrap gap-2">
            {perfil.objetivos.map((o) => (
              <span key={o} className="rounded-lg border border-line px-2.5 py-1 text-sm">
                {o}
              </span>
            ))}
          </div>
          <p className="mb-2 text-xs text-faint">Pontos fortes</p>
          <ul className="mb-5 space-y-1.5 text-sm">
            {perfil.pontosFortes.map((x) => (
              <li key={x} className="flex gap-2">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-kiwi" /> {x}
              </li>
            ))}
          </ul>
          <p className="mb-2 text-xs text-faint">Pontos de atenção</p>
          <ul className="space-y-1.5 text-sm">
            {perfil.atencao.map((x) => (
              <li key={x} className="flex gap-2">
                <Eye size={15} className="mt-0.5 shrink-0 text-warn" /> {x}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <h2 className="mt-10 mb-4 text-xl font-medium">Metas de {p.nome}</h2>
      <div className="grid gap-5 lg:grid-cols-2">
        {minhas.map((m) => (
          <MetaCard key={m.id} meta={m} />
        ))}
      </div>

      <Disclaimer>
        As avaliações são autodeclaradas e servem para autoconhecimento e conversa entre vocês — não são diagnóstico psicológico. O Big Five
        usa um inventário curto reconhecido na literatura; os demais blocos são questionários próprios do Kiwi, ainda não validados.
      </Disclaimer>
    </>
  );
}
