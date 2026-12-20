import type { Metadata } from "next";
import { ArrowLeftRight } from "lucide-react";
import { Avatar, Badge, Card, PageHeader, SectionTitle, Stat, Table } from "@/components/ui";
import { contas, nomeDono, transacoes } from "@/lib/data";
import { date, money, money0 } from "@/lib/format";

export const metadata: Metadata = { title: "Contas" };

export default function Contas() {
  const total = contas.reduce((s, c) => s + c.saldo, 0);
  const disponivel = contas.filter((c) => c.tipo === "corrente").reduce((s, c) => s + c.saldo, 0);
  const conjunto = contas.filter((c) => c.titular === "casal").reduce((s, c) => s + c.saldo, 0);
  const movimentos = transacoes.filter((t) => t.meio.startsWith("c"));

  return (
    <>
      <PageHeader eyebrow="Gestão financeira" title="Contas bancárias" description="Saldos, dinheiro disponível e movimentações de cada conta." />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Stat label="Saldo total" value={money0(total)} accent="#a8e63a" />
        <Stat label="Disponível no dia a dia" value={money0(disponivel)} accent="#4ade80" hint="contas correntes" />
        <Stat label="Em contas do casal" value={money0(conjunto)} accent="#e9f57a" hint={`${Math.round((conjunto / total) * 100)}% do total`} />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {contas.map((c) => (
          <Card key={c.id}>
            <div className="flex items-center justify-between">
              <Badge>{c.tipo}</Badge>
              <Avatar dono={c.titular} />
            </div>
            <p className="mt-4 text-sm text-muted">
              {c.instituicao} · {c.nome}
            </p>
            <p className="mt-1 text-2xl font-medium tabular-nums">{money(c.saldo)}</p>
            <p className="mt-2 text-xs text-faint">{c.titular === "casal" ? "Conta compartilhada" : `Individual · ${nomeDono(c.titular)}`}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-5">
        <SectionTitle icon={<ArrowLeftRight size={12} />} label="Dezembro" title="Movimentações e transferências" />
        <Table head={["Data", "Descrição", "Conta", "Tipo", "Valor"]}>
          {movimentos.map((t) => {
            const c = contas.find((x) => x.id === t.meio)!;
            const entrada = t.tipo === "receita";
            return (
              <tr key={t.id}>
                <td className="px-4 py-3 text-muted">{date(t.data)}</td>
                <td className="px-4 py-3">{t.descricao}</td>
                <td className="px-4 py-3 text-muted">
                  {c.instituicao} · {c.nome}
                </td>
                <td className="px-4 py-3 text-xs text-muted">{t.tipo.replace("_", " de ")}</td>
                <td className={`px-4 py-3 text-right tabular-nums ${entrada ? "text-up" : ""}`}>
                  {entrada ? "+ " : "− "}
                  {money(t.valor)}
                </td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}
