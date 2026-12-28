"use client";

import Link from "next/link";
import { ArrowLeftRight, Minus, PiggyBank, Plus } from "lucide-react";
import { cx } from "@/components/ui";
import { daConta, diaLocal, mesDe, nomeMes, resumir, type TipoLancamento } from "@/lib/caixa";
import { filtrar, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { ComCaixa, DegradeConta, FiltroContas, Transferido, ValorGrande, euros } from "./comuns";
import { DicaApagar, Linha } from "./linha";

const acoes: { tipo: TipoLancamento; l: string; icone: typeof Plus }[] = [
  { tipo: "gasto", l: "Gasto", icone: Minus },
  { tipo: "entrada", l: "Entrada", icone: Plus },
  { tipo: "poupanca", l: "Guardar", icone: PiggyBank },
  { tipo: "transferencia", l: "Transferir", icone: ArrowLeftRight },
];

const RECENTES = 6;

/** Só o do dia a dia: quanto sobra, anotar, conferir e apagar. As métricas ficam em /metricas. */
function Inicio({ dados }: { dados: DadosCaixa }) {
  const { conta } = useFiltro();
  const mes = mesDe(diaLocal());
  const r = resumir(
    dados.lancamentos.filter((l) => mesDe(l.data) === mes),
    conta,
  );
  // Pela ordem em que foram anotados: o que você acabou de lançar é sempre o primeiro.
  const recentes = dados.lancamentos
    .filter((l) => daConta(l, conta))
    .sort((x, y) => y.criadoEm.localeCompare(x.criadoEm))
    .slice(0, RECENTES);

  return (
    <div className="mx-auto max-w-lg">
      <DegradeConta conta={conta} />
      <FiltroContas valor={conta} onChange={(c) => filtrar({ conta: c })} />

      <div className="pt-14 pb-12 text-center">
        <h1 className="text-base">
          {r.sobrou < 0 ? "Faltando" : "Sobrando"} em {nomeMes(mes, false)}
        </h1>
        <ValorGrande centavos={r.sobrou} className="mt-1 text-[clamp(3rem,16vw,4.25rem)] leading-none" />
        <p className="mt-4 text-[15px] text-ink/80 tabular-nums">
          Entrou {euros(r.entrou)} · Gastou {euros(r.gastou)}
        </p>
        <Transferido centavos={r.transferido} className="mt-1 text-[15px]" />
        {r.guardado > 0 && <p className="mt-1 text-[15px] text-ink/80 tabular-nums">Guardado {euros(r.guardado)}</p>}
      </div>

      <nav aria-label="Anotar" className="grid grid-cols-4">
        {acoes.map((a) => (
          <Link key={a.tipo} href={`/novo?tipo=${a.tipo}`} className="group flex flex-col items-center gap-2 text-sm font-medium">
            <span
              className={cx(
                "grid size-14 place-items-center rounded-full transition-[filter] group-hover:brightness-125",
                a.tipo === "gasto" ? "bg-kiwi text-black" : "bg-white/20",
              )}
            >
              <a.icone size={24} aria-hidden />
            </span>
            {a.l}
          </Link>
        ))}
      </nav>

      <section aria-label="Últimos lançamentos" className="cartao mt-8 overflow-hidden pt-2">
        {recentes.length === 0 ? (
          <p className="px-6 pt-6 pb-8 text-center text-sm text-muted">Nada anotado ainda. Toque em Gasto ou Entrada para começar.</p>
        ) : (
          <>
            <ul>
              {recentes.map((l) => (
                <Linha key={l.id} l={l} conta={conta} comData />
              ))}
            </ul>
            <Link href="/historico" className="flex min-h-13 items-center justify-center font-medium hover:bg-white/[0.04]">
              Ver tudo
            </Link>
          </>
        )}
      </section>
      {recentes.length > 0 && <DicaApagar />}
    </div>
  );
}

export const Caixa = () => <ComCaixa>{(dados) => <Inicio dados={dados} />}</ComCaixa>;
