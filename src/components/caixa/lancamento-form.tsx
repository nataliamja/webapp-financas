"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { ArrowDown, Trash2, X } from "lucide-react";
import { cx } from "@/components/ui";
import { contasCaixa, contaDaCategoria, diaLocal, lerCentavos, mesDe, secoesPorTipo, textoCentavos, type Lancamento, type TipoLancamento } from "@/lib/caixa";
import { apagarLancamento, filtrar, salvarLancamento } from "@/lib/caixa-store";
import { pessoas, type Dono, type PessoaId } from "@/lib/data";
import { BotoesCategoria, ComCaixa, EscolherDia, FundoPreto, Rotulo, Segmentos, botaoVidro, corTipo, nomeConta } from "./comuns";
import { NovoLancamento } from "./novo-lancamento";
import { SEM_SALVAR, useVoltar } from "./voltar";

const tipos: { v: TipoLancamento; l: string }[] = [
  { v: "gasto", l: "Gasto" },
  { v: "entrada", l: "Entrada" },
  { v: "poupanca", l: "Guardar" },
  { v: "transferencia", l: "Transferir" },
];

const opcoesConta = contasCaixa.map((v) => ({ v, l: nomeConta(v) }));

/** Vírgula e ponto são bem mais estreitos que os números. */
const larguraValor = (t: string) => [...t].reduce((s, c) => s + (/[.,]/.test(c) ? 0.45 : 1), 0.15);

/** Editar mostra tudo numa tela só, para corrigir direto o que estiver errado. */
function Editar({ original }: { original: Lancamento }) {
  const voltar = useVoltar();
  const [tipo, setTipo] = useState<TipoLancamento>(original.tipo);
  const [valor, setValor] = useState(textoCentavos(original.centavos));
  const [categoria, setCategoria] = useState(original.categoria);
  const [conta, setConta] = useState<Dono>(original.conta);
  const [destino, setDestino] = useState<Dono | null>(original.contaDestino ?? null);
  const [pessoa, setPessoa] = useState<PessoaId>(original.pessoa);
  const [data, setData] = useState(original.data);
  const [descricao, setDescricao] = useState(original.descricao);
  const [erro, setErro] = useState("");
  const [confirmando, setConfirmando] = useState(false);

  const transf = tipo === "transferencia";
  const guardar = tipo === "poupanca";
  // Na conta individual quem fez é o dono; nas outras situações, dá para escolher.
  const escolheQuem = transf || guardar || conta === "casal";
  const rotuloConta = transf ? "Sai de" : guardar ? "Guardar para" : "Conta";
  // Um lançamento antigo pode ter uma categoria que saiu da lista: ela continua disponível para ele.
  const daLista = secoesPorTipo[tipo];
  const foraDaLista = original.tipo === tipo && !transf && !daLista.some((x) => x.categorias.includes(original.categoria));
  const secoes = foraDaLista ? [...daLista, { titulo: "Categoria anterior", categorias: [original.categoria] }] : daLista;
  const destinos = opcoesConta.filter((o) => o.v !== conta);
  const destinoFinal = destino && destino !== conta ? destino : destinos[0].v;

  const salvar = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const centavos = lerCentavos(valor);
    if (!centavos) return setErro("Digite um valor maior que zero, como 12,50.");
    if (!transf && !categoria) return setErro("Escolha uma categoria.");
    const l = {
      tipo,
      centavos,
      categoria: transf ? "Transferência" : categoria,
      descricao: descricao.trim(),
      conta,
      contaDestino: transf ? destinoFinal : undefined,
      pessoa: conta !== "casal" && !escolheQuem ? conta : pessoa,
      data,
    };
    if (!salvarLancamento(l, original.id)) return setErro(SEM_SALVAR);
    // Volta para o mês do lançamento, na conta que estava aberta.
    const mes = mesDe(data);
    filtrar({ mes: mes === mesDe(diaLocal()) ? null : mes });
    voltar(1);
  };

  const apagar = () => {
    if (!confirmando) return setConfirmando(true);
    if (!apagarLancamento(original.id)) return setErro(SEM_SALVAR);
    voltar(1);
  };

  return (
    <form onSubmit={salvar} noValidate className="mx-auto max-w-lg">
      <FundoPreto />
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-[17px] font-semibold">Editar lançamento</h1>
        <button type="button" onClick={() => voltar(1)} className={botaoVidro} aria-label="Fechar">
          <X size={20} />
        </button>
      </div>

      <Segmentos
        vidro
        rotulo="Tipo"
        valor={tipo}
        opcoes={tipos}
        onChange={(t) => {
          setTipo(t);
          setCategoria(t === original.tipo ? original.categoria : "");
          setErro("");
        }}
      />

      <label className="my-9 flex items-baseline justify-center gap-1">
        <span className="sr-only">Valor em euros</span>
        <input
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="done"
          placeholder="0,00"
          value={valor}
          onChange={(e) => {
            setValor(e.target.value);
            setErro("");
          }}
          className={cx("max-w-[80%] bg-transparent text-center font-arredondada text-6xl font-semibold tracking-tight tabular-nums outline-none placeholder:text-ink/40", corTipo[tipo])}
          style={{ width: `${larguraValor(valor || "0,00")}ch`, caretColor: "white" }}
        />
        <span className={cx("text-3xl font-semibold opacity-70", valor ? corTipo[tipo] : "text-ink")}>€</span>
      </label>

      <div className="space-y-5">
        <div>
          <Rotulo>{rotuloConta}</Rotulo>
          <Segmentos vidro rotulo={rotuloConta} valor={conta} opcoes={opcoesConta} onChange={setConta} />
          {transf && (
            <>
              <ArrowDown size={18} className="mx-auto my-2 text-muted" aria-hidden />
              <Rotulo>Vai para</Rotulo>
              <Segmentos vidro rotulo="Vai para" valor={destinoFinal} opcoes={destinos} onChange={setDestino} />
            </>
          )}
        </div>

        {escolheQuem && (
          <div>
            <Rotulo>Quem fez</Rotulo>
            <Segmentos vidro rotulo="Quem fez" valor={pessoa} opcoes={(["a", "b"] as const).map((v) => ({ v, l: pessoas[v].nome }))} onChange={setPessoa} />
          </div>
        )}

        <div>
          <Rotulo>Quando</Rotulo>
          <EscolherDia data={data} onChange={setData} />
        </div>

        <BotoesCategoria
          secoes={secoes}
          escolhida={categoria}
          onEscolher={(c) => {
            setCategoria(c);
            // Trocar de categoria já marca a conta dela, mas aqui ainda dá para mudar.
            if (c !== categoria) setConta(contaDaCategoria(tipo, c, pessoa) ?? conta);
            setErro("");
          }}
        />

        <label className="block">
          <Rotulo>Nota</Rotulo>
          <input
            value={descricao}
            maxLength={80}
            autoComplete="off"
            enterKeyHint="done"
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Opcional"
            className="min-h-12 w-full rounded-full border border-transparent bg-white/[0.07] px-4 text-base outline-none placeholder:text-faint focus:border-kiwi"
          />
        </label>

        <button
          type="button"
          onClick={apagar}
          className={cx(
            "flex min-h-12 w-full items-center justify-center gap-2 rounded-full border text-sm text-down",
            confirmando ? "border-down bg-down/10" : "border-line",
          )}
        >
          <Trash2 size={16} /> {confirmando ? "Toque de novo para apagar" : "Apagar lançamento"}
        </button>
      </div>

      <div className="sticky bottom-0 -mx-4 mt-5 bg-linear-to-t from-black from-70% to-transparent px-4 pt-8 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        {erro && (
          <p role="alert" className="mb-2 text-center text-sm text-down">
            {erro}
          </p>
        )}
        <button type="submit" className="min-h-13 w-full rounded-full bg-kiwi text-[17px] font-semibold text-black hover:brightness-110">
          Salvar
        </button>
      </div>
    </form>
  );
}

/** /novo?tipo=gasto cria; /novo?id=… edita. */
export function LancamentoForm() {
  const params = useSearchParams();
  const id = params.get("id");
  const tipo = tipos.find((t) => t.v === params.get("tipo"))?.v ?? "gasto";
  // O Next mantém a tela montada ao navegar; a chave faz cada visita começar limpa.
  const { bfcacheId } = useRouter();
  return (
    <ComCaixa>
      {(dados) => {
        const original = id ? dados.lancamentos.find((l) => l.id === id) : undefined;
        return original ? (
          <Editar key={`${bfcacheId}:${original.id}`} original={original} />
        ) : (
          <NovoLancamento key={`${bfcacheId}:${tipo}`} quem={dados.quem} tipo={tipo} />
        );
      }}
    </ComCaixa>
  );
}
