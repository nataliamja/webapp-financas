import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Bars } from "@/components/charts";
import { TransacoesTable } from "@/components/transacoes-table";
import { Card, OrigemTag, PageHeader, SectionTitle, Stat } from "@/components/ui";
import { categoriasDespesa, historico, transacoes } from "@/lib/data";
import { money0 } from "@/lib/format";

export const metadata: Metadata = { title: "Receitas e despesas" };

const previsao = [
  { mes: "Jan/27", receitas: 6100, despesas: 4350 },
  { mes: "Fev/27", receitas: 6100, despesas: 4100 },
  { mes: "Mar/27", receitas: 6200, despesas: 4250 },
];

export default function Transacoes() {
  const desp = transacoes.filter((t) => t.tipo === "despesa");
  const compart = desp.filter((t) => t.escopo === "compartilhado").reduce((s, t) => s + t.valor, 0);
  const indiv = desp.filter((t) => t.escopo === "individual").reduce((s, t) => s + t.valor, 0);
  const recorr = desp.filter((t) => t.recorrente).reduce((s, t) => s + t.valor, 0);

  return (
    <>
      <PageHeader
        eyebrow="Gestão financeira"
        title="Receitas e despesas"
        description="Quem gastou, em quê, e se foi um gasto individual ou do casal."
        actions={
          <button className="flex items-center gap-2 rounded-xl bg-kiwi px-4 py-2.5 text-sm font-medium text-black hover:brightness-110">
            <Plus size={16} /> Novo lançamento
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Despesas compartilhadas · dez" value={money0(compart)} accent="#e9f57a" hint="lançadas até hoje" />
        <Stat label="Despesas individuais · dez" value={money0(indiv)} accent="#8b7cf6" hint="lançadas até hoje" />
        <Stat label="Despesas recorrentes" value={money0(recorr)} accent="#9a9aa8" hint="hipoteca, assinaturas, academia" />
        <Stat label="Receitas · dez" value={money0(historico[11].receitas)} accent="#4ade80" hint="inclui paga extra" />
      </div>

      <Card className="mt-5">
        <SectionTitle label="Dezembro de 2026" title="Lançamentos" right={<OrigemTag origem="real" />} />
        <TransacoesTable data={transacoes} />
      </Card>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle label="Próximos 3 meses" title="Previsão de receitas e despesas" right={<OrigemTag origem="estimativa" />} />
          <Bars
            data={previsao}
            x="mes"
            series={[
              { key: "receitas", name: "Receitas previstas", color: "#4ade80" },
              { key: "despesas", name: "Despesas previstas", color: "#f87171" },
            ]}
            height={220}
          />
          <p className="mt-2 text-xs text-faint">Base: recorrentes cadastradas + parcelas futuras + média dos últimos 6 meses por categoria.</p>
        </Card>
        <Card>
          <SectionTitle label="Organização" title="Categorias de despesa" />
          <div className="flex flex-wrap gap-2">
            {categoriasDespesa.map((c) => (
              <span key={c} className="rounded-lg border border-line px-3 py-1.5 text-sm text-muted">
                {c}
              </span>
            ))}
            <button className="rounded-lg border border-dashed border-line-strong px-3 py-1.5 text-sm text-muted hover:text-ink">
              + Categoria personalizada
            </button>
          </div>
          <p className="mt-4 text-xs text-faint">
            Cada lançamento guarda quem pagou e se o gasto é individual ou compartilhado — dá para ver o custo do casal e o de cada um
            separadamente.
          </p>
        </Card>
      </div>
    </>
  );
}
