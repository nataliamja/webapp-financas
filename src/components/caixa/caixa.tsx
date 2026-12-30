"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { Ellipsis, Minus, PiggyBank, Plus } from "lucide-react";
import { cx } from "@/components/ui";
import { daConta, diaLocal, mesDe, nomeMes, resumir, type FiltroConta, type Lancamento } from "@/lib/caixa";
import { filtrar, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { ComCaixa, DegradesConta, Transferido, ValorGrande, euros, nomeConta, opcoesFiltro } from "./comuns";
import { DicaApagar, Linha } from "./linha";
import { FotoConta } from "./perfil-foto";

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
    <section aria-label={nomeConta(conta)} inert={!atual} className="flex w-full shrink-0 snap-center snap-always flex-col px-4 pt-10 text-center">
      <h1 className="text-lg font-medium">{nomeConta(conta)}</h1>
      <ValorGrande centavos={r.sobrou} className="mt-1 text-[clamp(3rem,16vw,4.25rem)] leading-none" />
      <p className="mt-3 text-[15px]">
        {r.sobrou < 0 ? "Faltando" : "Sobrando"} em {nomeMes(mes, false)}
      </p>
      <p className="mt-3 text-sm text-ink/75 tabular-nums">
        Entrou {euros(r.entrou)} · Gastou {euros(r.gastou)}
      </p>
      <Transferido centavos={r.transferido} className="mt-1 text-sm" />
      {r.guardado > 0 && <p className="mt-1 text-sm text-ink/75 tabular-nums">Guardado {euros(r.guardado)}</p>}
      {/* Espaço das bolinhas, que não deslizam. */}
      <div className="h-22 shrink-0" />
      <nav aria-label="Ações" className="mt-auto grid grid-cols-4">
        {acoes.map((a) => (
          <Link key={a.href} href={a.href} draggable={false} className="group flex flex-col items-center gap-2 text-sm font-medium">
            <span className="vidro-camada vidro-botao grid size-14 place-items-center transition-[filter] group-hover:brightness-125">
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
  const trilho = useRef<HTMLDivElement>(null);
  const indice = opcoesFiltro.indexOf(conta);
  const [bolinhas, setBolinhas] = useState(false);
  const sumir = useRef<number | undefined>(undefined);

  // A conta pode ter mudado em outra tela: alinha sem animar. Se mudou pelo gesto, já está no lugar.
  useLayoutEffect(() => {
    const t = trilho.current;
    if (t && Math.round(t.scrollLeft / t.clientWidth) !== indice) t.scrollTo({ left: indice * t.clientWidth, behavior: "instant" });
  }, [indice]);

  const aoDeslizar = () => {
    const t = trilho.current;
    if (!t?.clientWidth) return; // tela escondida pelo Next
    setBolinhas(true);
    window.clearTimeout(sumir.current);
    sumir.current = window.setTimeout(() => setBolinhas(false), BOLINHAS_MS);
    const nova = opcoesFiltro[Math.round(t.scrollLeft / t.clientWidth)];
    if (nova && nova !== conta) filtrar({ conta: nova });
  };

  const irPara = (i: number) => {
    const t = trilho.current;
    if (!t) return;
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollTo({ left: i * t.clientWidth, behavior: parado ? "instant" : "smooth" });
  };

  return (
    <div className="relative">
      {/* O respiro embaixo é para a sombra dos botões não ser cortada. */}
      <div ref={trilho} onScroll={aoDeslizar} className="deslizar -mx-4 pb-6">
        {opcoesFiltro.map((c) => (
          <Resumo key={c} lancamentos={lancamentos} conta={c} mes={mes} atual={c === conta} />
        ))}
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
      <Link href="/ajustes" aria-label="Ajustes e foto de perfil" className="inline-flex min-h-11 items-center">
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
