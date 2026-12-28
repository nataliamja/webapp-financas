import type { Metadata } from "next";
import { ArrowRight, BellRing, Repeat } from "lucide-react";
import { KiwiLogo } from "@/components/kiwi-logo";
import { Avatar, Badge, Card, PageHeader, Progress, SectionTitle, Table } from "@/components/ui";
import { cartoes, faturas, nomeDono, parcelamentos, transacoes } from "@/lib/data";
import { date, money, money0 } from "@/lib/format";

export const metadata: Metadata = { title: "Cartões" };

const statusCor = { aberta: "#8b7cf6", fechada: "#fbbf24", paga: "#4ade80" } as const;

export default function Cartoes() {
  return (
    <>
      <PageHeader
        eyebrow="Gestão financeira"
        title="Cartões de crédito"
        description="Limites, faturas, parcelas futuras e vencimentos de todos os cartões."
      />

      <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
        {cartoes.map((k) => {
          const abertas = faturas.filter((f) => f.cartaoId === k.id && f.status !== "paga").reduce((s, f) => s + f.total, 0);
          const futuras = parcelamentos
            .filter((p) => p.cartaoId === k.id)
            .reduce((s, p) => s + p.valorParcela * (p.total - p.pagas), 0);
          const disponivel = k.limite - abertas - futuras;
          return (
            <Card key={k.id} className="p-0">
              <div
                className="relative m-3 overflow-hidden rounded-2xl p-5"
                style={{ background: `linear-gradient(135deg, ${k.cor}33, #1a1a23 55%), #15151c` }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted">{k.instituicao}</p>
                    <p className="font-medium">{k.nome}</p>
                  </div>
                  <KiwiLogo size={28} withTile={false} />
                </div>
                <p className="mt-8 font-mono text-sm tracking-widest text-muted">•••• •••• •••• {1000 + k.id.charCodeAt(1) * 37}</p>
                <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <Avatar dono={k.titular} size={18} /> {nomeDono(k.titular)}
                </div>
              </div>
              <div className="space-y-3 px-5 pb-5 text-sm">
                <div>
                  <div className="mb-1.5 flex justify-between">
                    <span className="text-muted">Disponível</span>
                    <span className="tabular-nums">
                      {money0(disponivel)} <span className="text-faint">/ {money0(k.limite)}</span>
                    </span>
                  </div>
                  <Progress value={(disponivel / k.limite) * 100} color={k.cor} />
                </div>
                <dl className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <dt className="text-faint">Fecha</dt>
                    <dd>dia {k.fechamentoDia}</dd>
                  </div>
                  <div>
                    <dt className="text-faint">Vence</dt>
                    <dd>dia {k.vencimentoDia}</dd>
                  </div>
                  <div>
                    <dt className="text-faint">Parcelas futuras</dt>
                    <dd>{money0(futuras)}</dd>
                  </div>
                </dl>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="mt-5">
        <SectionTitle label="Para não contar a mesma despesa duas vezes" title="Compra → fatura → pagamento" />
        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
          {[
            { t: "1. Compra no cartão", d: "Entra como despesa na data da compra, na categoria certa. É aqui que o gasto conta.", c: "#f87171" },
            { t: "2. Fatura", d: "Agrupa as compras do ciclo. Só mostra quanto vai sair da conta — não é um gasto novo.", c: "#fbbf24" },
            { t: "3. Pagamento", d: "Dinheiro sai da conta para o cartão. É uma movimentação, não uma despesa.", c: "#4ade80" },
          ].map((s, i) => (
            <div key={s.t} className="contents">
              {i > 0 && <ArrowRight className="mx-auto hidden text-faint md:block" size={18} />}
              <div className="rounded-xl border border-line p-4">
                <p className="text-sm font-medium" style={{ color: s.c }}>
                  {s.t}
                </p>
                <p className="mt-1 text-xs text-muted">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle label="Abertas, fechadas e pagas" title="Faturas" />
          <Table head={["Cartão", "Referência", "Status", "Vencimento", "Total"]}>
            {faturas.map((f) => {
              const k = cartoes.find((c) => c.id === f.cartaoId)!;
              return (
                <tr key={f.cartaoId + f.referencia}>
                  <td className="px-4 py-3">
                    {k.instituicao} <span className="text-muted">{k.nome}</span>
                  </td>
                  <td className="px-4 py-3 text-muted">{f.referencia}</td>
                  <td className="px-4 py-3">
                    <Badge color={statusCor[f.status]}>{f.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted">{date(f.vencimento)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{money(f.total)}</td>
                </tr>
              );
            })}
          </Table>
        </Card>

        <div className="space-y-5">
          <Card>
            <SectionTitle icon={<BellRing size={12} />} label="Alertas de vencimento" title="Próximos pagamentos" />
            <ul className="space-y-3 text-sm">
              {faturas
                .filter((f) => f.status !== "paga")
                .sort((a, b) => a.vencimento.localeCompare(b.vencimento))
                .map((f) => {
                  const k = cartoes.find((c) => c.id === f.cartaoId)!;
                  return (
                    <li key={f.cartaoId} className="flex items-center justify-between rounded-xl border border-line p-3">
                      <div>
                        <p>{k.instituicao}</p>
                        <p className="text-xs text-muted">vence {date(f.vencimento)}</p>
                      </div>
                      <span className="tabular-nums">{money(f.total)}</span>
                    </li>
                  );
                })}
            </ul>
          </Card>
          <Card>
            <SectionTitle icon={<Repeat size={12} />} label="Identificados automaticamente" title="Gastos recorrentes" />
            <ul className="space-y-2 text-sm">
              {transacoes
                .filter((t) => t.recorrente && t.tipo === "despesa" && t.meio.startsWith("k"))
                .map((t) => (
                  <li key={t.id} className="flex justify-between">
                    <span className="text-muted">{t.descricao}</span>
                    <span className="tabular-nums">{money(t.valor)}/mês</span>
                  </li>
                ))}
            </ul>
          </Card>
        </div>
      </div>

      <Card className="mt-5">
        <SectionTitle label="Compras parceladas" title="Parcelas futuras" />
        <Table head={["Compra", "Cartão", "Quem", "Parcela", "Andamento", "Restante"]}>
          {parcelamentos.map((p) => {
            const k = cartoes.find((c) => c.id === p.cartaoId)!;
            return (
              <tr key={p.id}>
                <td className="px-4 py-3">{p.descricao}</td>
                <td className="px-4 py-3 text-muted">{k.instituicao}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar dono={p.pessoa} size={20} />
                    <span className="text-xs text-muted">{p.escopo}</span>
                  </div>
                </td>
                <td className="px-4 py-3 tabular-nums">{money(p.valorParcela)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Progress value={(p.pagas / p.total) * 100} className="w-28" />
                    <span className="text-xs text-muted">
                      {p.pagas}/{p.total}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{money(p.valorParcela * (p.total - p.pagas))}</td>
              </tr>
            );
          })}
        </Table>
      </Card>
    </>
  );
}
