"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Ellipsis, Minus, PiggyBank, Plus } from "lucide-react";
import { cx } from "@/components/ui";
import { daConta, diaLocal, mesDe, nomeMes, resumir, type FiltroConta, type Lancamento } from "@/lib/caixa";
import { filtrar, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { ComCaixa, DegradesConta, Transferido, ValorGrande, euros, nomeConta, opcoesFiltro } from "./comuns";
import { useDeslizar } from "./deslizar";
import { DicaApagar, Linha } from "./linha";
import { FotoConta } from "./perfil-foto";
import { Numero } from "./numero";

const acoes = [
  // Provisório: abre os Ajustes até decidirmos o que entra em "Mais" (talvez as configurações da conta).
  { href: "/ajustes", l: "Mais", icone: Ellipsis },
  { href: "/novo?tipo=poupanca", l: "Guardar", icone: PiggyBank },
  { href: "/novo?tipo=entrada", l: "Entrada", icone: Plus },
  { href: "/novo?tipo=gasto", l: "Gasto", icone: Minus },
];

const RECENTES = 3;
/** Quanto tempo as bolinhas ficam na tela depois que o topo para de deslizar. */
const BOLINHAS_MS = 1200;

function Resumo({ lancamentos, conta, mes, atual }: { lancamentos: Lancamento[]; conta: FiltroConta; mes: string; atual: boolean }) {
  const r = resumir(lancamentos, conta);
  return (
    <section aria-label={nomeConta(conta)} aria-hidden={!atual} className="flex w-full shrink-0 flex-col px-4 pt-10 text-center">
      <h1 className="text-lg font-medium">{nomeConta(conta)}</h1>
      <ValorGrande centavos={r.sobrou} className="mt-1 text-[clamp(3rem,16vw,4.25rem)] leading-none" />
      <p className="mt-3 text-[15px]">
        {r.sobrou < 0 ? "Faltando" : "Sobrando"} em {nomeMes(mes, false)}
      </p>
      <p className="mt-3 text-sm text-ink/75 tabular-nums">
        Entrou <Numero valor={r.entrou} formato={euros} /> · Gastou <Numero valor={r.gastou} formato={euros} />
      </p>
      <Transferido centavos={r.transferido} className="mt-1 text-sm" />
      {r.guardado > 0 && <p className="mt-1 text-sm text-ink/75 tabular-nums">Guardado <Numero valor={r.guardado} formato={euros} /></p>}
      {/* Espaço das bolinhas, que não deslizam. */}
      <div className="h-22 shrink-0" />
      <nav aria-label="Ações" className="mt-auto grid grid-cols-4">
        {acoes.map((a) => (
          <Link key={a.href} href={a.href} draggable={false} tabIndex={atual ? undefined : -1} className="group flex flex-col items-center gap-2 text-sm font-medium">
            <span className="vidro-camada vidro-botao grid size-14 backdrop-filter-none place-items-center transition-[filter] group-hover:brightness-125">
              <a.icone size={24} aria-hidden />
            </span>
            {a.l}
          </Link>
        ))}
      </nav>
    </section>
  );
}

/** Topo que desliza para o lado: cada parada é uma conta, com saldo e botões, e as bolinhas aparecem por um instante na troca. */
function Contas({ lancamentos, conta, mes }: { lancamentos: Lancamento[]; conta: FiltroConta; mes: string }) {
  const [bolinhas, setBolinhas] = useState(false);
  const sumir = useRef<number | undefined>(undefined);
  const { area, trilho, irPara, gestos } = useDeslizar({
    indice: opcoesFiltro.indexOf(conta),
    total: opcoesFiltro.length,
    onTrocar: (i) => {
      if (opcoesFiltro[i] !== conta) filtrar({ conta: opcoesFiltro[i] });
    },
    onMover: () => {
      setBolinhas(true);
      window.clearTimeout(sumir.current);
      sumir.current = window.setTimeout(() => setBolinhas(false), BOLINHAS_MS);
    },
  });

  return (
    <div className="relative">
      {/* O navegador cuida só da rolagem para baixo; para o lado é com `useDeslizar`. */}
      <div ref={area} {...gestos} className="-mx-4 touch-pan-y overflow-x-clip pb-6">
        <div ref={trilho} className="flex will-change-transform">
          {opcoesFiltro.map((c) => (
            <Resumo key={c} lancamentos={lancamentos} conta={c} mes={mes} atual={c === conta} />
          ))}
        </div>
      </div>
      {/* Escondidas, ainda aparecem com o mouse por cima ou pelo teclado, onde não dá para deslizar. */}
      <div
        role="group"
        aria-label="Conta"
        className={cx(
          "group absolute inset-x-0 bottom-32 mx-auto flex w-fit transition-opacity duration-300 hover:opacity-100 has-focus-visible:opacity-100",
          !bolinhas && "opacity-0",
        )}
      >
        {opcoesFiltro.map((c, i) => (
          <button
            key={c}
            onClick={() => irPara(i)}
            aria-label={nomeConta(c)}
            aria-pressed={c === conta}
            className={cx("grid h-11 w-5 place-items-center group-hover:pointer-events-auto", !bolinhas && "pointer-events-none")}
          >
            <span className={cx("size-1.5 rounded-full transition-colors", c === conta ? "bg-white" : "bg-white/30")} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Só o do dia a dia: quanto sobra, anotar, conferir e apagar. As métricas ficam em /metricas. */
function Inicio({ dados }: { dados: DadosCaixa }) {
  const { conta } = useFiltro();
  const mes = mesDe(diaLocal());
  const doMes = dados.lancamentos.filter((l) => mesDe(l.data) === mes);
  // Pela ordem em que foram anotados: o que você acabou de lançar é sempre o primeiro.
  const recentes = dados.lancamentos
    .filter((l) => daConta(l, conta))
    .sort((x, y) => y.criadoEm.localeCompare(x.criadoEm))
    .slice(0, RECENTES);

  return (
    <div className="mx-auto max-w-lg">
      <DegradesConta conta={conta} />
      <Link href="/ajustes" aria-label="Ajustes e foto de perfil" className="flex h-11 w-fit items-center">
        <FotoConta conta={conta} size={44} />
      </Link>
      <Contas lancamentos={doMes} conta={conta} mes={mes} />

      <section aria-label="Últimos lançamentos" className="vidro-camada mt-2 overflow-hidden pt-2">
        {recentes.length === 0 ? (
          <p className="px-6 pt-6 pb-8 text-center text-sm text-muted">Nada anotado ainda. Toque em Gasto ou Entrada para começar.</p>
        ) : (
          <>
            <ul>
              {recentes.map((l) => (
                <Linha key={l.id} l={l} conta={conta} comData />
              ))}
            </ul>
            <Link href="/historico" onClick={() => filtrar({ mes: null })} className="flex min-h-13 items-center justify-center font-medium hover:bg-white/[0.04]">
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
