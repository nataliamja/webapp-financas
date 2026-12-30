"use client";

/** Respostas do onboarding: cópia neste aparelho e, com login, no Supabase (cada um só acessa as próprias). */
import type { PessoaId } from "./data";
import { supabase } from "./supabase";

export type Respostas = Record<string, number | string | string[]>;
export type Avaliacao = { respostas: Respostas; etapa: number; /** ISO; vazio nas respostas de antes do login. */ atualizadoEm: string };

const chave = (p: PessoaId) => `kiwi:onboarding:${p}`;

export function lerAqui(p: PessoaId): Avaliacao {
  try {
    const d = JSON.parse(localStorage.getItem(chave(p)) ?? "null") as Partial<Avaliacao> | null;
    return { respostas: d?.respostas ?? {}, etapa: d?.etapa ?? 0, atualizadoEm: d?.atualizadoEm ?? "" };
  } catch {
    return { respostas: {}, etapa: 0, atualizadoEm: "" };
  }
}

export function gravarAqui(p: PessoaId, a: Avaliacao) {
  try {
    localStorage.setItem(chave(p), JSON.stringify(a));
    return true;
  } catch {
    return false;
  }
}

export const esquecerAvaliacao = (p: PessoaId) => localStorage.removeItem(chave(p));

export async function enviar(pessoa: PessoaId, a: Avaliacao): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from("questionarios")
    .upsert({ pessoa, respostas: a.respostas, etapa: a.etapa, atualizado_em: a.atualizadoEm || new Date().toISOString() });
  return !error;
}

/** Fica com a versão mais recente entre o aparelho e o banco. `ok` é false se não deu para falar com o banco. */
export async function abrir(pessoa: PessoaId): Promise<{ avaliacao: Avaliacao; ok: boolean }> {
  const aqui = lerAqui(pessoa);
  if (!supabase) return { avaliacao: aqui, ok: false };
  const { data, error } = await supabase.from("questionarios").select("respostas, etapa, atualizado_em").eq("pessoa", pessoa).maybeSingle();
  if (error) return { avaliacao: aqui, ok: false };
  if (data) {
    const la: Avaliacao = { respostas: data.respostas as Respostas, etapa: data.etapa, atualizadoEm: new Date(data.atualizado_em).toISOString() };
    if (la.atualizadoEm >= aqui.atualizadoEm) {
      gravarAqui(pessoa, la);
      return { avaliacao: la, ok: true };
    }
  }
  const temAlgo = Object.keys(aqui.respostas).length > 0 || aqui.atualizadoEm !== "";
  return { avaliacao: aqui, ok: temAlgo ? await enviar(pessoa, aqui) : true };
}
