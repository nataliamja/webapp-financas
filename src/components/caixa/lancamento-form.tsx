"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { ArrowDown, Plus, Trash2, X } from "lucide-react";
import { cx } from "@/components/ui";
import { categoriasPorTipo, contasCaixa, daConta, diaLocal, lerCentavos, mesDe, textoCentavos, type Lancamento, type TipoLancamento } from "@/lib/caixa";
import { apagarLancamento, filtrar, salvarLancamento, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { pessoas, type Dono, type PessoaId } from "@/lib/data";
import { ComCaixa, BolinhaCategoria, Rotulo, Segmentos, Degrade, nomeConta, tonsTipo } from "./comuns";

const tipos: { v: TipoLancamento; l: string }[] = [
  { v: "gasto", l: "Gasto" },
  { v: "entrada", l: "Entrada" },
  { v: "poupanca", l: "Guardar" },
  { v: "transferencia", l: "Transferir" },
];

const ajuda: Partial<Record<TipoLancamento, string>> = {
  gasto: "Comprou no cartão? Anote a compra aqui. O pagamento da fatura não entra, para não contar duas vezes.",
  poupanca: "Dinheiro que vai para poupança ou investimento. Não conta como gasto.",
  transferencia: "Dinheiro passando entre as contas de vocês. Não conta como gasto nem entrada.",
};

const opcoesConta = contasCaixa.map((v) => ({ v, l: nomeConta(v) }));
const semSalvar = "O navegador não deixou salvar neste aparelho. Verifique o espaço livre ou se está em modo privado.";

/** Vírgula e ponto são bem mais estreitos que os números. */
const larguraValor = (t: string) => [...t].reduce((s, c) => s + (/[.,]/.test(c) ? 0.45 : 1), 0.15);

function Form({ dados, quem, editando, tipoInicial }: { dados: DadosCaixa; quem: PessoaId; editando?: Lancamento; tipoInicial: TipoLancamento }) {
  const router = useRouter();
  const filtro = useFiltro();
  const [tipo, setTipo] = useState<TipoLancamento>(editando?.tipo ?? tipoInicial);
  const [valor, setValor] = useState(editando ? textoCentavos(editando.centavos) : "");
  const [categoria, setCategoria] = useState(editando?.categoria ?? "");
  const [conta, setConta] = useState<Dono>(editando?.conta ?? (filtro.conta === "tudo" ? (dados.ultimaConta ?? quem) : filtro.conta));
  const [destino, setDestino] = useState<Dono | null>(editando?.contaDestino ?? null);
  const [pessoa, setPessoa] = useState<PessoaId>(editando?.pessoa ?? quem);
  const [data, setData] = useState(() => editando?.data ?? diaLocal());
  const [descricao, setDescricao] = useState(editando?.descricao ?? "");
  const [comNota, setComNota] = useState(!!editando?.descricao);
  const [erro, setErro] = useState("");
  const [confirmando, setConfirmando] = useState(false);

  // Volta para a tela de onde veio (Caixa ou Histórico); pelo atalho do ícone não há tela anterior.
  const sair = () => (window.history.length > 1 ? router.back() : router.push("/"));

  const transf = tipo === "transferencia";
  // Um lançamento antigo pode ter uma categoria que saiu da lista: ela continua disponível para ele.
  const daLista = categoriasPorTipo[tipo];
  const categorias =
    editando?.tipo === tipo && !daLista.includes(editando.categoria) ? [...daLista, editando.categoria] : daLista;
  const destinos = opcoesConta.filter((o) => o.v !== conta);
  const destinoFinal = destino && destino !== conta ? destino : destinos[0].v;
  const hoje = diaLocal();
  const ontem = diaLocal(-1);

  const salvar = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const centavos = lerCentavos(valor);
    if (!centavos) return setErro("Digite um valor maior que zero, como 12,50.");
    if (!transf && !categoria) return setErro("Escolha uma categoria.");
    if (!data) return setErro("Escolha a data.");
    const l = {
      tipo,
      centavos,
      categoria: transf ? "Transferência" : categoria,
      descricao: descricao.trim(),
      conta,
      contaDestino: transf ? destinoFinal : undefined,
      // Na conta individual quem lança é o dono; nas transferências e na geral pode ser qualquer um.
      pessoa: !transf && conta !== "casal" ? conta : pessoa,
      data,
    };
    if (!salvarLancamento(l, editando?.id)) return setErro(semSalvar);
    // Volta para um mês e uma conta onde o lançamento aparece.
    const mes = mesDe(data);
    filtrar({
      mes: mes === mesDe(hoje) ? null : mes,
      conta: daConta({ ...l, id: "", criadoEm: "", atualizadoEm: "" }, filtro.conta) ? filtro.conta : "tudo",
    });
    sair();
  };

  const apagar = () => {
    if (!confirmando) return setConfirmando(true);
    if (!apagarLancamento(editando!.id)) return setErro(semSalvar);
    sair();
  };

  return (
    <form onSubmit={salvar} noValidate className="mx-auto max-w-lg">
      <Degrade tons={tonsTipo[tipo]} />
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-[17px] font-semibold">{editando ? "Editar lançamento" : "Novo lançamento"}</h1>
        <button type="button" onClick={() => sair()} className="grid size-11 place-items-center rounded-full bg-white/[0.09] hover:bg-white/[0.16]" aria-label="Fechar">
          <X size={20} />
        </button>
      </div>

      <Segmentos
        rotulo="Tipo"
        valor={tipo}
        opcoes={tipos}
        onChange={(t) => {
          setTipo(t);
          setCategoria("");
          setErro("");
        }}
      />

      <label className="my-9 flex items-baseline justify-center gap-1">
        <span className="sr-only">Valor em euros</span>
        <input
          autoFocus={!editando}
          inputMode="decimal"
          autoComplete="off"
          enterKeyHint="done"
          placeholder="0,00"
          value={valor}
          onChange={(e) => {
            setValor(e.target.value);
            setErro("");
          }}
          className="max-w-[80%] bg-transparent text-center text-6xl font-semibold tracking-tight tabular-nums outline-none placeholder:text-ink/40"
          style={{ width: `${larguraValor(valor || "0,00")}ch`, caretColor: "var(--color-kiwi)" }}
        />
        <span className="text-3xl font-semibold text-ink/70">€</span>
      </label>

      <div className="space-y-5">
        {!transf && (
          <div>
            <Rotulo>{tipo === "gasto" ? "Com o quê?" : "Categoria"}</Rotulo>
            <div role="group" aria-label="Categoria" className={cx("grid gap-2", tipo === "gasto" ? "grid-cols-4" : "grid-cols-2")}>
              {categorias.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={categoria === c}
                  onClick={() => {
                    setCategoria(c);
                    setErro("");
                  }}
                  className={cx(
                    "flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-3xl border px-1 text-center text-xs leading-tight transition-colors",
                    categoria === c ? "border-kiwi bg-kiwi/15 text-ink" : "border-transparent bg-white/[0.07] text-ink/75",
                  )}
                >
                  <BolinhaCategoria categoria={c} size={44} />
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <Rotulo>{transf ? "Sai de" : "Conta"}</Rotulo>
          <Segmentos rotulo={transf ? "Sai de" : "Conta"} valor={conta} opcoes={opcoesConta} onChange={setConta} />
          {transf && (
            <>
              <ArrowDown size={18} className="mx-auto my-2 text-muted" aria-hidden />
              <Rotulo>Vai para</Rotulo>
              <Segmentos rotulo="Vai para" valor={destinoFinal} opcoes={destinos} onChange={setDestino} />
            </>
          )}
        </div>

        {(transf || conta === "casal") && (
          <div>
            <Rotulo>Quem fez</Rotulo>
            <Segmentos rotulo="Quem fez" valor={pessoa} opcoes={(["a", "b"] as const).map((v) => ({ v, l: pessoas[v].nome }))} onChange={setPessoa} />
          </div>
        )}

        <div>
          <Rotulo>Quando</Rotulo>
          <div className="flex gap-2">
            {[
              { v: hoje, l: "Hoje" },
              { v: ontem, l: "Ontem" },
            ].map((o) => (
              <button
                key={o.v}
                type="button"
                aria-pressed={data === o.v}
                onClick={() => setData(o.v)}
                className={cx("min-h-12 rounded-full border px-4 text-sm", data === o.v ? "border-kiwi bg-kiwi/15" : "border-transparent bg-white/[0.07] text-ink/75")}
              >
                {o.l}
              </button>
            ))}
            <input
              type="date"
              aria-label="Outra data"
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="min-h-12 min-w-0 flex-1 rounded-full border border-transparent bg-white/[0.07] px-4 text-base outline-none focus:border-kiwi"
            />
          </div>
        </div>

        {comNota ? (
          <label className="block">
            <Rotulo>Nota</Rotulo>
            <input
              autoFocus={!editando}
              value={descricao}
              maxLength={80}
              autoComplete="off"
              enterKeyHint="done"
              onChange={(e) => setDescricao(e.target.value)}
              placeholder={tipo === "gasto" ? "Ex.: presente da minha mãe" : ""}
              className="min-h-12 w-full rounded-full border border-transparent bg-white/[0.07] px-4 text-base outline-none placeholder:text-faint focus:border-kiwi"
            />
          </label>
        ) : (
          <button type="button" onClick={() => setComNota(true)} className="flex min-h-11 items-center gap-2 text-sm text-ink/75 hover:text-ink">
            <Plus size={16} /> Adicionar nota
          </button>
        )}

        {ajuda[tipo] && <p className="text-xs leading-relaxed text-muted">{ajuda[tipo]}</p>}

        {editando && (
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
        )}
      </div>

      <div className="sticky bottom-0 -mx-4 mt-5 bg-linear-to-t from-bg from-70% to-transparent px-4 pt-8 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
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

export function LancamentoForm() {
  const params = useSearchParams();
  const id = params.get("id");
  const tipoInicial = tipos.find((t) => t.v === params.get("tipo"))?.v ?? "gasto";
  // O Next mantém a tela montada ao navegar; a chave faz cada visita começar limpa.
  const { bfcacheId } = useRouter();
  return (
    <ComCaixa>
      {(dados) => {
        const editando = id ? dados.lancamentos.find((l) => l.id === id) : undefined;
        return <Form key={`${bfcacheId}:${editando?.id ?? "novo"}`} dados={dados} quem={dados.quem} editando={editando} tipoInicial={tipoInicial} />;
      }}
    </ComCaixa>
  );
}
