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
/** Sem movimento por este tempo, com o dedo fora da tela, a troca de conta terminou. */
const PAROU_MS = 120;
/** Se parou entre duas contas, quanto esperar o encaixe do navegador antes de completar o movimento. */
const ENCAIXE_MS = 350;

function Resumo({ lancamentos, conta, mes, atual }: { lancamentos: Lancamento[]; conta: FiltroConta; mes: string; atual: boolean }) {
  const r = resumir(lancamentos, conta);
  return (
    <section aria-label={nomeConta(conta)} aria-hidden={!atual} className="flex w-full shrink-0 snap-center snap-always flex-col px-4 pt-10 text-center">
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

/**
 * Topo que desliza para o lado: cada parada é uma conta, com saldo e botões, e as bolinhas aparecem por um instante na troca.
 * No celular, mexer no que está sob o dedo interrompe o gesto. Por isso, durante o movimento só muda o que está fora do
 * trilho (`onPassar`), e a conta é trocada de fato quando ele para.
 */
function Contas({
  lancamentos,
  conta,
  vista,
  mes,
  onPassar,
}: {
  lancamentos: Lancamento[];
  conta: FiltroConta;
  /** A conta mais visível agora; difere de `conta` só durante o movimento. */
  vista: FiltroConta;
  mes: string;
  onPassar: (c: FiltroConta | null) => void;
}) {
  const trilho = useRef<HTMLDivElement>(null);
  const indice = opcoesFiltro.indexOf(conta);
  const [bolinhas, setBolinhas] = useState(false);
  const sumir = useRef<number | undefined>(undefined);
  const parar = useRef<number | undefined>(undefined);
  const tocando = useRef(false);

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
    if (nova && nova !== vista) onPassar(nova);
    esperarParar();
  };

  const esperarParar = () => {
    window.clearTimeout(parar.current);
    parar.current = window.setTimeout(() => assentar(false), PAROU_MS);
  };

  const assentar = (esperou: boolean) => {
    const t = trilho.current;
    if (!t?.clientWidth || tocando.current) return;
    const i = Math.round(t.scrollLeft / t.clientWidth);
    if (Math.abs(t.scrollLeft - i * t.clientWidth) > 2) {
      if (esperou) irPara(i);
      else parar.current = window.setTimeout(() => assentar(true), ENCAIXE_MS);
      return;
    }
    filtrar({ conta: opcoesFiltro[i] });
    onPassar(null);
  };

  const aoTocar = (dedo: boolean) => {
    tocando.current = dedo;
    if (dedo) window.clearTimeout(parar.current);
    else esperarParar();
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
      <div
        ref={trilho}
        onScroll={aoDeslizar}
        onTouchStart={() => aoTocar(true)}
        onTouchEnd={(e) => aoTocar(e.touches.length > 0)}
        onTouchCancel={() => aoTocar(false)}
        className="deslizar -mx-4 pb-6"
      >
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
            aria-pressed={c === vista}
            className={cx("grid h-11 w-5 place-items-center group-hover:pointer-events-auto", !bolinhas && "pointer-events-none")}
          >
            <span className={cx("size-1.5 rounded-full transition-colors", c === vista ? "bg-white" : "bg-white/30")} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Só o do dia a dia: quanto sobra, anotar, conferir e apagar. As métricas ficam em /metricas. */
function Inicio({ dados }: { dados: DadosCaixa }) {
  const { conta } = useFiltro();
  // Enquanto desliza, o fundo e a foto já acompanham; a lista troca quando para.
  const [passando, setPassando] = useState<FiltroConta | null>(null);
  const vista = passando ?? conta;
  const mes = mesDe(diaLocal());
  const doMes = dados.lancamentos.filter((l) => mesDe(l.data) === mes);
  // Pela ordem em que foram anotados: o que você acabou de lançar é sempre o primeiro.
  const recentes = dados.lancamentos
    .filter((l) => daConta(l, conta))
    .sort((x, y) => y.criadoEm.localeCompare(x.criadoEm))
    .slice(0, RECENTES);

  return (
    <div className="mx-auto max-w-lg">
      <DegradesConta conta={vista} />
      <Link href="/ajustes" aria-label="Ajustes e foto de perfil" className="inline-flex min-h-11 items-center">
        <FotoConta conta={vista} size={44} />
      </Link>
      <Contas lancamentos={doMes} conta={conta} vista={vista} mes={mes} onPassar={setPassando} />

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
