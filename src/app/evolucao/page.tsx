import type { Metadata } from "next";
import { Plus, Trophy } from "lucide-react";
import { MetaCard } from "@/components/meta-card";
import { Avatar, Card, PageHeader, SectionTitle, Stat } from "@/components/ui";
import { conquistas, dimensoes, metas, pessoas } from "@/lib/data";
import { date } from "@/lib/format";

export const metadata: Metadata = { title: "Evolução" };

const LIMITE = 2;

export default function Evolucao() {
  const media = (k: "progresso" | "consistencia") => Math.round(metas.reduce((s, m) => s + m[k], 0) / metas.length);
  const habitos = metas.flatMap((m) => m.habitos);
  const feitos = habitos.reduce((s, h) => s + h.semana.filter(Boolean).length, 0);

  return (
    <>
      <PageHeader
        eyebrow="Life planning"
        title="Evolução"
        description="Metas SMART organizadas em OKRs, com intenções de implementação e hábitos semanais. No máximo duas metas principais por dimensão, para cada um."
        actions={
          <button className="flex items-center gap-2 rounded-xl bg-kiwi px-4 py-2.5 text-sm font-medium text-black hover:brightness-110">
            <Plus size={16} /> Nova meta
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat label="Metas ativas" value={String(metas.length)} accent="#a8e63a" hint={`${metas.filter((m) => m.dono === "casal").length} do casal`} />
        <Stat label="Resultado médio" value={`${media("progresso")}%`} accent="#8b7cf6" hint="o quanto já alcançaram" />
        <Stat label="Consistência média" value={`${media("consistencia")}%`} accent="#e9f57a" hint="o quanto estão fazendo" />
        <Stat label="Hábitos nesta semana" value={`${feitos} feitos`} accent="#4ade80" hint={`${habitos.length} hábitos acompanhados`} />
      </div>

      {dimensoes.map((d) => {
        const lista = metas.filter((m) => m.dimensao === d.id);
        const contagem = (["a", "b", "casal"] as const).map((dono) => ({ dono, n: lista.filter((m) => m.dono === dono).length }));
        return (
          <section key={d.id} className="mt-10">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-xs text-muted">
                  <span className="size-2 rounded-full" style={{ background: d.cor }} />
                  {d.desc}
                </p>
                <h2 className="mt-1 text-xl font-medium">{d.nome}</h2>
              </div>
              <div className="flex gap-3 text-xs text-muted">
                {contagem.map((c) => (
                  <span key={c.dono} className="flex items-center gap-1.5">
                    <Avatar dono={c.dono} size={18} />
                    {c.n}/{LIMITE}
                  </span>
                ))}
              </div>
            </div>
            {lista.length ? (
              <div className="grid gap-5 lg:grid-cols-2">
                {lista.map((m) => (
                  <MetaCard key={m.id} meta={m} />
                ))}
              </div>
            ) : (
              <div className="card p-6 text-sm text-muted">Nenhuma meta nesta dimensão ainda.</div>
            )}
          </section>
        );
      })}

      <Card className="mt-10">
        <SectionTitle icon={<Trophy size={12} />} label="Registro de conquistas" title="Histórico de evolução" />
        <ol className="relative space-y-5 border-l border-line pl-6">
          {conquistas.map((c) => (
            <li key={c.texto} className="relative">
              <span className="absolute top-1.5 -left-[29px] size-2.5 rounded-full bg-kiwi" />
              <p className="text-sm">{c.texto}</p>
              <p className="mt-0.5 text-xs text-muted">
                {date(c.data)} · {c.dono === "casal" ? "Casal" : pessoas[c.dono].nome}
              </p>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
