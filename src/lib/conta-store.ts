"use client";

/** Quem está logado e qual pessoa do casal é (tabela `membros`). */
import type { Session } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";
import type { PessoaId } from "./data";
import { supabase, temBanco } from "./supabase";

export type Conta =
  | { fase: "carregando" }
  /** Sem Supabase configurado: tudo só neste aparelho. */
  | { fase: "local" }
  | { fase: "fora" }
  | { fase: "erro" }
  | { fase: "sem-acesso"; email: string }
  | { fase: "dentro"; pessoa: PessoaId; email: string };

const CHAVE = "kiwi:acesso";
const carregando: Conta = { fase: "carregando" };
let conta: Conta = temBanco ? carregando : { fase: "local" };
let usuario: string | null = null;
let sessao: Session | null = null;
const ouvintes = new Set<() => void>();

function mudar(c: Conta) {
  conta = c;
  ouvintes.forEach((f) => f());
}

function acessoGuardado(id: string): PessoaId | null {
  try {
    const g = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as { id?: string; pessoa?: string } | null;
    return g?.id === id && (g.pessoa === "a" || g.pessoa === "b") ? g.pessoa : null;
  } catch {
    return null;
  }
}

function guardarAcesso(id: string, pessoa: PessoaId | null) {
  try {
    if (pessoa) localStorage.setItem(CHAVE, JSON.stringify({ id, pessoa }));
    else localStorage.removeItem(CHAVE);
  } catch {}
}

async function resolver() {
  const s = sessao;
  if (!supabase) return;
  if (!s) {
    usuario = null;
    return mudar({ fase: "fora" });
  }
  // O Supabase repete o evento ao voltar para a aba e ao renovar a sessão.
  if (usuario === s.user.id && conta.fase === "dentro") return;
  usuario = s.user.id;
  const email = s.user.email ?? "";
  const { data, error } = await supabase.from("membros").select("pessoa").eq("user_id", s.user.id).maybeSingle();
  if (usuario !== s.user.id) return; // saiu ou trocou de conta enquanto esperava
  // Sem internet, vale o último acesso confirmado neste aparelho.
  const pessoa = error ? acessoGuardado(s.user.id) : ((data?.pessoa ?? null) as PessoaId | null);
  if (!error) guardarAcesso(s.user.id, pessoa);
  if (pessoa) mudar({ fase: "dentro", pessoa, email });
  else mudar(error ? { fase: "erro" } : { fase: "sem-acesso", email });
}

export function verificarDeNovo() {
  mudar(carregando);
  void resolver();
}

/** Acompanha a sessão. Devolve a função que para de acompanhar. */
export function acompanharSessao() {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((_evento, s) => {
    sessao = s;
    // Fora do callback: chamar o Supabase aqui dentro trava o cliente.
    setTimeout(() => void resolver(), 0);
  });
  return () => data.subscription.unsubscribe();
}

export const contaAtual = () => conta;

export const assinarConta = (f: () => void) => {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
};

export const useConta = () => useSyncExternalStore(assinarConta, contaAtual, () => carregando);

/** Devolve a mensagem de erro, ou null se entrou. */
export async function entrar(email: string, senha: string): Promise<string | null> {
  if (!supabase) return "O banco não está configurado.";
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (!error) return null;
  if (error.code === "invalid_credentials") return "E-mail ou senha incorretos.";
  if (error.code === "email_not_confirmed") return "Este e-mail ainda não foi confirmado no Supabase.";
  if (error.status === 429) return "Muitas tentativas. Espere um pouco e tente de novo.";
  return "Não foi possível entrar. Verifique a internet e tente de novo.";
}

export async function encerrarSessao() {
  await supabase?.auth.signOut({ scope: "local" });
}
