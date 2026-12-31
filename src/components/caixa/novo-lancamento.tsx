"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowDown, ChevronLeft, Delete, Plus, X } from "lucide-react";
import { cx } from "@/components/ui";
import {
  ASSINATURAS,
  OUTRA_ASSINATURA,
  contasCaixa,
  contaDaCategoria,
  diaLocal,
  lerCentavos,
  mesDe,
  secoesAssinaturas,
  secoesPorTipo,
  type TipoLancamento,
} from "@/lib/caixa";
import { avisarSalvo, filtrar, salvarLancamento, useFiltro } from "@/lib/caixa-store";
import type { Dono, PessoaId } from "@/lib/data";
import { BotoesCategoria, DiaDoValor, FundoPreto, Rotulo, Segmentos, ValorGrande, botaoOpcao, botaoVidro, euros, corTipo, nomeConta } from "./comuns";
import { nomeDia } from "./linha";
import { FotoConta } from "./perfil-foto";
import { SEM_SALVAR, useVoltar } from "./voltar";

const titulos: Record<TipoLancamento, string> = {
  gasto: "Novo gasto",
  entrada: "Nova entrada",
  poupanca: "Guardar dinheiro",
  transferencia: "Transferir",
};

const perguntas: Record<TipoLancamento, string> = {
  gasto: "Com o que foi?",
  entrada: "De onde veio?",
  poupanca: "Para quê?",
  transferencia: "",
};

const TECLAS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ",", "0", "apagar"];

/** Aplica uma tecla ao valor: uma vírgula, até 2 casas decimais e 7 dígitos inteiros. */
function digitar(valor: string, tecla: string) {
  if (tecla === "apagar") return valor.slice(0, -1);
  const [inteiro, decimal] = valor.split(",");
  if (tecla === ",") return decimal === undefined ? `${inteiro || "0"},` : valor;
  if (decimal !== undefined) return decimal.length < 2 ? valor + tecla : valor;
  if (inteiro === "0") return tecla;
  return inteiro.length < 7 ? valor + tecla : valor;
}

const comPontos = (valor: string) => valor.replace(/^\d+/, (n) => n.replace(/\B(?=(\d{3})+$)/g, "."));

const opcoesConta = contasCaixa.map((v) => ({ v, l: nomeConta(v) }));

/** Passo 1: quanto e que dia; a conta vem da categoria (`contaDaCategoria`) ou, se ela não decide, é a que está aberta no Caixa. Passo 2: tocar na categoria já salva; Assinaturas abre o passo 3, com qual delas, e guardar dinheiro também, com para quem (sai sempre da Casa). Transferência só tem o passo 1, e nele escolhe as contas. */
export function NovoLancamento({ quem, tipo }: { quem: PessoaId; tipo: TipoLancamento }) {
  const voltar = useVoltar();
  const router = useRouter();
  const filtro = useFiltro();
  const [passo, setPasso] = useState<1 | 2 | 3>(1);
  const [valor, setValor] = useState("");
  const [conta, setConta] = useState<Dono>(filtro.contaUnica);
  const [destino, setDestino] = useState<Dono | null>(null);
  const [data, setData] = useState(() => diaLocal());
  /** Ao guardar: a categoria tocada no passo 2, enquanto o passo 3 pergunta para quem. */
  const [guardarEm, setGuardarEm] = useState("");
  const [nota, setNota] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const salvo = useRef(false);

  const transf = tipo === "transferencia";
  const guardar = tipo === "poupanca";
  const centavos = lerCentavos(valor) ?? 0;
  const destinos = opcoesConta.filter((o) => o.v !== conta);
  const destinoFinal = destino && destino !== conta ? destino : destinos[0].v;

  const salvar = (categoria: string, { assinatura, para }: { assinatura?: string; para?: Dono } = {}) => {
    if (salvo.current) return; // toque duplo
    const contaFinal = para ?? contaDaCategoria(tipo, categoria, quem) ?? conta;
    const l = {
      tipo,
      centavos,
      categoria,
      descricao: [assinatura, nota?.trim()].filter(Boolean).join(" · "),
      conta: contaFinal,
      contaDestino: transf ? destinoFinal : undefined,
      // Na conta individual quem lança é o dono; na da casa, ao guardar e em transferências, quem usa o aparelho.
      pessoa: !transf && !guardar && contaFinal !== "casal" ? contaFinal : quem,
      data,
    };
    const id = salvarLancamento(l);
    if (!id) return setErro(SEM_SALVAR);
    salvo.current = true;
    const mes = mesDe(data);
    // Continua na conta que estava aberta, mesmo que o lançamento seja de outra; o aviso diz onde ele ficou.
    filtrar({ mes: mes === mesDe(diaLocal()) ? null : mes });
    const onde = transf ? `${nomeConta(conta)} → ${nomeConta(destinoFinal)}` : guardar ? `${categoria} para ${nomeConta(contaFinal)}` : `${assinatura ?? categoria} em ${nomeConta(contaFinal)}`;
    avisarSalvo({ id, texto: `${euros(centavos)} · ${onde}` });
    voltar(passo);
  };

  const avancar = (n: 2 | 3) => {
    // Uma entrada no histórico, para o gesto de voltar do celular ir ao passo anterior.
    window.history.pushState({ kiwiPasso: n }, "");
    setPasso(n);
    window.scrollTo(0, 0);
  };

  const continuar = () => {
    if (!centavos) return;
    if (transf) return salvar("Transferência");
    avancar(2);
  };

  const escolher = (opcao: string) => {
    if (guardar) {
      setGuardarEm(opcao);
      avancar(3);
    } else if (passo === 3) salvar(ASSINATURAS, { assinatura: opcao === OUTRA_ASSINATURA ? undefined : opcao });
    else if (opcao === ASSINATURAS) avancar(3);
    else salvar(opcao);
  };

  const aoTeclar = useEffectEvent((e: KeyboardEvent) => {
    const alvo = e.target as HTMLElement;
    if (passo !== 1 || e.metaKey || e.ctrlKey || e.altKey || alvo.tagName === "INPUT") return;
    if (/^\d$/.test(e.key)) setValor((v) => digitar(v, e.key));
    else if (e.key === "," || e.key === ".") setValor((v) => digitar(v, ","));
    else if (e.key === "Backspace") setValor((v) => digitar(v, "apagar"));
    else if (e.key === "Enter" && (alvo.tagName !== "BUTTON" || alvo.closest("[data-teclado]"))) {
      e.preventDefault(); // com o foco numa tecla, Enter continua em vez de repetir o número
      continuar();
    }
  });

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => aoTeclar(e);
    const historico = (e: PopStateEvent) => setPasso((e.state as { kiwiPasso?: 2 | 3 } | null)?.kiwiPasso ?? 1);
    window.addEventListener("keydown", tecla);
    window.addEventListener("popstate", historico);
    return () => {
      window.removeEventListener("keydown", tecla);
      window.removeEventListener("popstate", historico);
    };
  }, []);

  const alerta = erro && (
    <p role="alert" className="mb-2 text-center text-sm text-down">
      {erro}
    </p>
  );

  if (passo !== 1)
    return (
      <div className="mx-auto max-w-lg pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <FundoPreto />
        <button onClick={() => router.back()} className={botaoVidro} aria-label={passo === 3 ? "Voltar para as categorias" : "Voltar para o valor"}>
          <ChevronLeft size={20} />
        </button>
        <div className="pt-1 pb-6 text-center">
          <ValorGrande centavos={centavos} className={cx("text-5xl leading-none", corTipo[tipo])} />
          <p className="mt-3 flex items-center justify-center gap-2 text-[15px]">
            {guardar && passo === 3 && `${guardarEm} · `}
            {/* Só na entrada a conta aberta importa; no gasto, quem decide é a categoria. */}
            {tipo === "entrada" && (
              <>
                <FotoConta conta={conta} size={22} />
                {nomeConta(conta)} ·{" "}
              </>
            )}
            {nomeDia(data)}
          </p>
          {nota === null ? (
            <button onClick={() => setNota("")} className="mx-auto mt-2 flex min-h-11 items-center gap-1.5 px-3 text-sm text-ink/75 hover:text-ink">
              <Plus size={15} /> Adicionar nota
            </button>
          ) : (
            <input
              autoFocus
              aria-label="Nota"
              value={nota}
              maxLength={80}
              autoComplete="off"
              enterKeyHint="done"
              placeholder="Escreva e depois toque numa opção"
              onChange={(e) => setNota(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className="mt-3 min-h-12 w-full rounded-full bg-white/[0.09] px-4 text-center text-base outline-none placeholder:text-muted focus:outline-2 focus:outline-kiwi"
            />
          )}
        </div>
        <h1 className="mb-4 text-xl font-semibold">{passo === 2 ? perguntas[tipo] : guardar ? "Para quem?" : "Qual assinatura?"}</h1>
        {alerta}
        <div className="space-y-5">
          {guardar && passo === 3 ? (
            <div role="group" aria-label="Para quem" className="grid grid-cols-3 gap-2">
              {contasCaixa.map((c) => (
                <button key={c} type="button" onClick={() => salvar(guardarEm, { para: c })} className={cx(botaoOpcao, "border-transparent bg-white/[0.07] text-ink/85")}>
                  <FotoConta conta={c} size={44} />
                  {nomeConta(c)}
                </button>
              ))}
            </div>
          ) : (
            <BotoesCategoria secoes={passo === 3 ? secoesAssinaturas : secoesPorTipo[tipo]} onEscolher={escolher} />
          )}
        </div>
      </div>
    );

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-1.25rem-env(safe-area-inset-top))] max-w-lg flex-col pb-[calc(1rem+env(safe-area-inset-bottom))] lg:min-h-[44rem]">
      <FundoPreto />
      <div className="flex items-center justify-between">
        <h1 className="text-[17px] font-semibold">{titulos[tipo]}</h1>
        <button onClick={() => voltar(1)} className={botaoVidro} aria-label="Fechar">
          <X size={20} />
        </button>
      </div>

      <div className="grid flex-1 place-items-center py-4">
        <div className="text-center">
          <p role="status" aria-label="Valor" className="font-arredondada text-6xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
            <span className={cx(valor ? corTipo[tipo] : "text-ink/40")}>{comPontos(valor) || "0"}</span>
            <span aria-hidden className="mx-0.5 inline-block h-[0.8em] w-0.5 animate-pulse bg-white align-[-0.05em]" />
            <span className={cx("text-3xl", valor ? corTipo[tipo] : "text-ink", "opacity-70")}> €</span>
          </p>
          <DiaDoValor data={data} onChange={setData} />
        </div>
      </div>

      {transf && (
        <div className="space-y-2.5">
          <Rotulo>Sai de</Rotulo>
          <Segmentos vidro rotulo="Sai de" valor={conta} opcoes={opcoesConta} onChange={setConta} />
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <ArrowDown size={15} aria-hidden /> Vai para
          </p>
          <Segmentos vidro rotulo="Vai para" valor={destinoFinal} opcoes={destinos} onChange={setDestino} />
        </div>
      )}

      <div role="group" aria-label="Teclado" data-teclado className="mt-3 grid grid-cols-3">
        {TECLAS.map((t) => (
          <button
            key={t}
            onClick={() => setValor((v) => digitar(v, t))}
            aria-label={t === "apagar" ? "Apagar dígito" : t === "," ? "Vírgula" : t}
            className="grid h-[clamp(2.75rem,7.5dvh,4rem)] touch-manipulation place-items-center rounded-2xl text-[1.75rem] font-medium select-none active:bg-white/15"
          >
            {t === "apagar" ? <Delete size={26} strokeWidth={1.7} aria-hidden /> : t}
          </button>
        ))}
      </div>

      {alerta}
      <button
        onClick={continuar}
        disabled={!centavos}
        className="mt-2 min-h-13 w-full rounded-full bg-white text-[17px] font-semibold text-black transition-opacity disabled:opacity-35"
      >
        {transf ? "Transferir" : "Continuar"}
      </button>
    </div>
  );
}
