"use client";

import { useState, type ChangeEvent } from "react";
import { Download, LogOut, RefreshCw, Upload } from "lucide-react";
import { contasCaixa, diaLocal, lerCentavos, textoCentavos } from "@/lib/caixa";
import { definirDestaque, definirQuem, definirSaldoInicial, destaques, exportar, importar, type Destaque } from "@/lib/caixa-store";
import { faltaEnviar, sair, sincronizar, useSync } from "@/lib/caixa-sync";
import { useConta } from "@/lib/conta-store";
import { pessoas, type Dono, type PessoaId } from "@/lib/data";
import { removerFoto, salvarFoto, useFotos } from "@/lib/fotos-store";
import { ComCaixa, DegradeConta, Rotulo, Segmentos, nomeConta } from "./comuns";
import { FotoPessoa } from "./perfil-foto";
import { esquecerAvaliacao, enviar as enviarAvaliacao, lerAqui } from "@/lib/questionarios-store";

const nomesDestaque: Record<Destaque, string> = { saldo: "Saldo", entrou: "Entrou", gastou: "Gastou" };

const botao = "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-white/[0.09] text-sm font-medium hover:bg-white/[0.16]";

function MinhaConta({ pessoa, email }: { pessoa: PessoaId; email: string }) {
  const sync = useSync();
  const [msg, setMsg] = useState("");
  const [saindo, setSaindo] = useState(false);

  const encerrar = async () => {
    setSaindo(true);
    setMsg("");
    const respostas = lerAqui(pessoa);
    const guardou = !respostas.atualizadoEm || (await enviarAvaliacao(pessoa, respostas));
    if (guardou && (await sair())) return esquecerAvaliacao(pessoa);
    setSaindo(false);
    setMsg("Ainda há dados que não foram enviados. Conecte à internet e tente de novo, para não perder nada.");
  };

  return (
    <div className="cartao p-5">
      <h2 className="font-semibold">Conta de {pessoas[pessoa].nome}</h2>
      <p className="mt-1 text-sm break-words text-muted">{email}</p>
      <p role="status" className={`mt-3 text-sm ${sync === "erro" ? "text-warn" : "text-muted"}`}>
        {sync === "ok"
          ? "Sincronizado: os dois veem os mesmos lançamentos."
          : sync === "sincronizando"
            ? "Sincronizando…"
            : faltaEnviar()
              ? "Sem conexão com o banco. O que você anotou está salvo aqui e será enviado depois."
              : "Sem conexão com o banco. Pode haver novidades do outro que ainda não aparecem aqui."}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={() => void sincronizar()} disabled={sync === "sincronizando"} className={`${botao} disabled:opacity-50`}>
          <RefreshCw size={16} /> Sincronizar
        </button>
        <button onClick={encerrar} disabled={saindo} className={`${botao} disabled:opacity-50`}>
          <LogOut size={16} /> {saindo ? "Saindo…" : "Sair"}
        </button>
      </div>
      <p role="alert" className="mt-3 text-sm text-down empty:hidden">
        {msg}
      </p>
    </div>
  );
}

function SaldoInicial({ conta, centavos }: { conta: Dono; centavos: number }) {
  const [texto, setTexto] = useState(centavos ? textoCentavos(centavos) : "");
  const [msg, setMsg] = useState("");
  const salvar = () => {
    // Aceita negativo: a conta pode começar no vermelho.
    const t = texto.trim();
    const negativo = /^[-−]/.test(t);
    const c = t === "" ? 0 : lerCentavos(t.replace(/^[-−]/, ""));
    if (c === null) return setMsg("Valor inválido");
    const novo = negativo ? -c : c;
    if (novo === centavos) return setMsg("");
    setMsg(definirSaldoInicial(conta, novo) ? "Salvo" : "Não foi possível salvar");
  };
  return (
    <label className="flex min-h-14 items-center gap-3">
      <span className="flex-1">{nomeConta(conta)}</span>
      <span role="status" className="text-xs text-muted">
        {msg}
      </span>
      <span className="text-muted">€</span>
      <input
        value={texto}
        placeholder="0,00"
        autoComplete="off"
        onChange={(e) => {
          setTexto(e.target.value);
          setMsg("");
        }}
        onBlur={salvar}
        className="min-h-11 w-32 rounded-xl border border-line bg-transparent px-3 text-right text-base tabular-nums outline-none focus:border-kiwi"
      />
    </label>
  );
}

function Backup({ comBanco }: { comBanco: boolean }) {
  const [msg, setMsg] = useState("");

  const baixar = () => {
    const url = URL.createObjectURL(new Blob([exportar()], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `kiwi-caixa-${diaLocal()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  };

  const abrir = async (e: ChangeEvent<HTMLInputElement>) => {
    const campo = e.target;
    const arquivo = campo.files?.[0];
    if (!arquivo) return;
    const r = importar(await arquivo.text());
    campo.value = "";
    setMsg(r.ok ? `Backup importado. Lançamentos novos: ${r.novos}.` : r.erro);
  };

  return (
    <div className="cartao p-5">
      <h2 className="font-semibold">Backup</h2>
      <p className="mt-1 text-sm text-muted">
        {comBanco
          ? "Uma cópia dos lançamentos em arquivo, para guardar por segurança."
          : "Por enquanto os lançamentos ficam só neste aparelho e não aparecem no do outro. Exporte de vez em quando."}{" "}
        Importar junta os dados, sem apagar os daqui.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button onClick={baixar} className={botao}>
          <Download size={16} /> Exportar
        </button>
        <label className={`${botao} focus-within:outline-2 focus-within:outline-kiwi`}>
          <Upload size={16} /> Importar
          <input type="file" accept="application/json,.json" onChange={abrir} className="sr-only" />
        </label>
      </div>
      <p role="status" className="mt-3 text-sm text-muted empty:hidden">
        {msg}
      </p>
    </div>
  );
}

function Fotos({ comBanco }: { comBanco: boolean }) {
  const fotos = useFotos();
  const [erro, setErro] = useState("");

  const escolher = async (p: PessoaId, e: ChangeEvent<HTMLInputElement>) => {
    const campo = e.target;
    const arquivo = campo.files?.[0];
    if (!arquivo) return;
    const ok = await salvarFoto(p, arquivo);
    campo.value = "";
    setErro(ok ? "" : "Não foi possível usar esta imagem. Tente outra foto.");
  };

  return (
    <div className="cartao p-5">
      <h2 className="font-semibold">Fotos de perfil</h2>
      <p className="mt-1 text-sm text-muted">Aparecem no topo da conta de cada um. {comBanco ? "Os dois veem as mesmas fotos." : "Ficam só neste aparelho."}</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {(["a", "b"] as const).map((p) => (
          <div key={p} className="flex flex-col items-center gap-1">
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-3xl p-2 text-sm focus-within:outline-2 focus-within:outline-kiwi">
              <FotoPessoa pessoa={p} size={72} />
              {pessoas[p].nome}
              <span className="text-xs text-muted">{fotos[p] ? "Trocar foto" : "Escolher foto"}</span>
              <input type="file" accept="image/*" aria-label={`Foto de ${pessoas[p].nome}`} onChange={(e) => escolher(p, e)} className="sr-only" />
            </label>
            {fotos[p] && (
              <button onClick={async () => setErro((await removerFoto(p)) ? "" : "Não foi possível remover a foto. Tente de novo.")} aria-label={`Remover foto de ${pessoas[p].nome}`} className="min-h-11 px-3 text-xs text-down">
                Remover
              </button>
            )}
          </div>
        ))}
      </div>
      <p role="status" className="mt-2 text-center text-sm text-down empty:hidden">
        {erro}
      </p>
    </div>
  );
}

export function Ajustes() {
  const conta = useConta();
  const comBanco = conta.fase === "dentro";
  return (
    <ComCaixa>
      {(dados) => (
        <div className="mx-auto max-w-lg space-y-4">
          <DegradeConta conta="tudo" />
          <h1 className="py-2 text-center text-[17px] font-semibold">Ajustes do caixa</h1>
          {conta.fase === "dentro" ? (
            <MinhaConta pessoa={conta.pessoa} email={conta.email} />
          ) : (
            <div className="cartao p-5">
              <h2 className="mb-3 font-semibold">Quem usa este aparelho</h2>
              <Segmentos
                rotulo="Quem usa este aparelho"
                valor={dados.quem}
                opcoes={(["a", "b"] as const).map((v) => ({ v, l: pessoas[v].nome }))}
                onChange={definirQuem}
              />
            </div>
          )}
          <div className="cartao p-5">
            <h2 className="font-semibold">Valor em destaque</h2>
            <p className="mt-1 text-sm text-muted">O número grande no topo de cada conta no Caixa. Os outros dois aparecem embaixo dele. Vale só neste aparelho.</p>
            {contasCaixa.map((c) => (
              <div key={c} className="mt-4">
                <Rotulo>{nomeConta(c)}</Rotulo>
                <Segmentos
                  rotulo={`Valor em destaque: ${nomeConta(c)}`}
                  valor={dados.destaques[c]}
                  opcoes={destaques.map((v) => ({ v, l: nomesDestaque[v] }))}
                  onChange={(d) => definirDestaque(c, d)}
                />
              </div>
            ))}
          </div>
          <Fotos comBanco={comBanco} />
          <div className="cartao p-5">
            <h2 className="font-semibold">Saldo inicial</h2>
            <p className="mt-1 mb-2 text-sm text-muted">Quanto havia em cada conta antes do primeiro lançamento. Não conta como entrada do mês.</p>
            <div className="divide-y divide-line">
              {contasCaixa.map((c) => (
                <SaldoInicial key={`${c}:${dados.saldosIniciais[c]}`} conta={c} centavos={dados.saldosIniciais[c]} />
              ))}
            </div>
          </div>
          <Backup comBanco={comBanco} />
        </div>
      )}
    </ComCaixa>
  );
}
