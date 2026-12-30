import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Sem as variáveis de ambiente, o app funciona sem login e guarda tudo só no aparelho. */
export const temBanco = Boolean(url && chave);

/** Só no navegador: a sessão fica no aparelho e quem protege os dados são as regras (RLS) do banco. */
export const supabase = typeof window !== "undefined" && url && chave ? createClient(url, chave) : null;
