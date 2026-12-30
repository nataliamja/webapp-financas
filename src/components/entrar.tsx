"use client";

import { useEffect, useState, type ReactNode, type SubmitEvent } from "react";
import { ligarSync } from "@/lib/caixa-sync";
import { acompanharSessao, encerrarSessao, entrar, useConta, verificarDeNovo, type Conta } from "@/lib/conta-store";
import { KiwiLogo } from "./kiwi-logo";

/** Fica no layout: acompanha o login e mantém o livro caixa sincronizado enquanto alguém está dentro. */
export function Sincronizador() {
  const dentro = useConta().fase === "dentro";
  useEffect(() => acompanharSessao(), []);
  useEffect(() => (dentro ? ligarSync() : undefined), [dentro]);
  return null;
}

const campo =
  "mt-1.5 min-h-12 w-full rounded-2xl border border-line bg-white/[0.07] px-4 text-base text-ink outline-none focus:border-kiwi";
const botao = "min-h-12 w-full rounded-full text-[17px] font-semibold disabled:opacity-50";

function Quadro({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="cartao mx-auto mt-6 max-w-md p-6">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <KiwiLogo size={56} />
        <h1 className="text-2xl font-medium tracking-tight">{titulo}</h1>
      </div>
      {children}
    </div>
  );
}

function Entrar() {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setErro("");
    setEnviando(true);
    setErro((await entrar(String(f.get("email")).trim(), String(f.get("senha")))) ?? "");
    setEnviando(false);
  };

  return (
    <Quadro titulo="Entrar no Kiwi">
      <form onSubmit={enviar} className="space-y-4">
        <label className="block text-sm text-muted">
          E-mail
          <input name="email" type="email" autoComplete="username" required className={campo} />
        </label>
        <label className="block text-sm text-muted">
          Senha
          <input name="senha" type="password" autoComplete="current-password" required className={campo} />
        </label>
        <p role="alert" className="text-center text-sm text-down empty:hidden">
          {erro}
        </p>
        <button disabled={enviando} className={`${botao} bg-kiwi text-black hover:brightness-110`}>
          {enviando ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </Quadro>
  );
}

/** Só mostra o conteúdo para quem entrou; sem banco configurado, mostra direto. */
export function Portao({ children }: { children: (conta: Extract<Conta, { fase: "local" | "dentro" }>) => ReactNode }) {
  const conta = useConta();
  if (conta.fase === "local" || conta.fase === "dentro") return children(conta);
  if (conta.fase === "carregando") return <div className="cartao h-56 animate-pulse" aria-label="Carregando" />;
  if (conta.fase === "fora") return <Entrar />;
  const semAcesso = conta.fase === "sem-acesso";
  return (
    <Quadro titulo={semAcesso ? "Conta ainda sem acesso" : "Sem conexão"}>
      <p className="mb-5 text-center text-sm text-muted">
        {semAcesso
          ? `Você entrou como ${conta.email}, mas esta conta ainda não foi ligada ao Kiwi.`
          : "Não foi possível falar com o banco de dados. Verifique a internet."}
      </p>
      <div className="space-y-3">
        <button onClick={verificarDeNovo} className={`${botao} bg-kiwi text-black hover:brightness-110`}>
          Tentar de novo
        </button>
        <button onClick={() => void encerrarSessao()} className={`${botao} bg-white/[0.09] hover:bg-white/[0.16]`}>
          Sair
        </button>
      </div>
    </Quadro>
  );
}
