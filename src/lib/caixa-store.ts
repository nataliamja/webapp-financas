"use client";

/**
 * Onde o livro caixa fica guardado. Hoje: localStorage deste aparelho.
 * Quando houver banco (Supabase), só este arquivo precisa mudar — as telas usam
 * `useCaixa` e as funções exportadas aqui.
 */
import { useSyncExternalStore } from "react";
import type { FiltroConta, Lancamento } from "./caixa";
import type { Dono, PessoaId } from "./data";

export type DadosCaixa = {
  versao: 1;
  /** Quem usa este aparelho. */
  quem: PessoaId | null;
  ultimaConta: Dono | null;
  /** Em centavos: quanto havia em cada conta antes do primeiro lançamento. */
  saldosIniciais: Record<Dono, number>;
  lancamentos: Lancamento[];
};

const CHAVE = "kiwi:caixa";
const vazio: DadosCaixa = { versao: 1, quem: null, ultimaConta: null, saldosIniciais: { casal: 0, a: 0, b: 0 }, lancamentos: [] };

const donos: unknown[] = ["casal", "a", "b"];
const tipos: unknown[] = ["gasto", "entrada", "poupanca", "transferencia"];

function lancamentoValido(x: unknown): x is Lancamento {
  if (typeof x !== "object" || x === null) return false;
  const l = x as Record<string, unknown>;
  return (
    typeof l.id === "string" &&
    typeof l.data === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(l.data) &&
    tipos.includes(l.tipo) &&
    Number.isSafeInteger(l.centavos) &&
    (l.centavos as number) > 0 &&
    typeof l.categoria === "string" &&
    typeof l.descricao === "string" &&
    donos.includes(l.conta) &&
    (l.tipo === "transferencia" ? donos.includes(l.contaDestino) && l.contaDestino !== l.conta : l.contaDestino === undefined) &&
    (l.pessoa === "a" || l.pessoa === "b") &&
    typeof l.criadoEm === "string" &&
    typeof l.atualizadoEm === "string"
  );
}

/** Lança erro se o texto não for um livro caixa do Kiwi. */
function interpretar(texto: string): DadosCaixa {
  const d = JSON.parse(texto) as Partial<DadosCaixa> | null;
  if (d?.versao !== 1 || !Array.isArray(d.lancamentos) || !d.lancamentos.every(lancamentoValido)) throw new Error("formato inválido");
  const saldo = (c: Dono) => (Number.isSafeInteger(d.saldosIniciais?.[c]) ? d.saldosIniciais![c] : 0);
  return {
    versao: 1,
    quem: d.quem === "a" || d.quem === "b" ? d.quem : null,
    ultimaConta: donos.includes(d.ultimaConta) ? d.ultimaConta! : null,
    saldosIniciais: { casal: saldo("casal"), a: saldo("a"), b: saldo("b") },
    lancamentos: d.lancamentos,
  };
}

/* ───────────────────────── Leitura e gravação ───────────────────────── */

const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
let cache: DadosCaixa | null = null;

function ler(): DadosCaixa {
  if (cache) return cache;
  let texto: string | null = null;
  try {
    texto = localStorage.getItem(CHAVE);
    cache = texto ? interpretar(texto) : vazio;
  } catch {
    // Nunca perder dados ilegíveis: guarda uma cópia antes de recomeçar.
    try {
      if (texto) localStorage.setItem(`${CHAVE}:ilegivel`, texto);
    } catch {}
    cache = vazio;
  }
  return cache;
}

/** Devolve false se o navegador não deixou gravar (sem espaço ou modo privado). */
function gravar(mudar: (d: DadosCaixa) => DadosCaixa): boolean {
  cache = null; // relê: outra aba pode ter gravado
  const novo = mudar(ler());
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {
    return false;
  }
  cache = novo;
  avisar();
  return true;
}

function assinar(f: () => void) {
  const outraAba = (e: StorageEvent) => {
    if (e.key !== CHAVE && e.key !== null) return;
    cache = null;
    f();
  };
  ouvintes.add(f);
  window.addEventListener("storage", outraAba);
  return () => {
    ouvintes.delete(f);
    window.removeEventListener("storage", outraAba);
  };
}

/** null enquanto a página ainda é a versão pré-renderizada no servidor. */
export const useCaixa = () => useSyncExternalStore<DadosCaixa | null>(assinar, ler, () => null);

/* ───────────────────────── Ações ───────────────────────── */

/** `crypto.randomUUID` só existe em HTTPS; assim também funciona testando pelo IP da rede local. */
function novoId() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export type NovoLancamento = Omit<Lancamento, "id" | "criadoEm" | "atualizadoEm">;

/** Cria ou, com `id`, edita. Devolve o id salvo, ou null se o navegador não deixou gravar. */
export function salvarLancamento(l: NovoLancamento, id?: string): string | null {
  const agora = new Date().toISOString();
  const idFinal = id ?? novoId();
  const ok = gravar((d) => {
    const antigo = d.lancamentos.find((x) => x.id === idFinal);
    const novo: Lancamento = { ...l, id: idFinal, criadoEm: antigo?.criadoEm ?? agora, atualizadoEm: agora };
    return {
      ...d,
      ultimaConta: l.conta,
      lancamentos: antigo ? d.lancamentos.map((x) => (x.id === idFinal ? novo : x)) : [...d.lancamentos, novo],
    };
  });
  return ok ? idFinal : null;
}

export const apagarLancamento = (id: string) => gravar((d) => ({ ...d, lancamentos: d.lancamentos.filter((l) => l.id !== id) }));
export const definirQuem = (quem: PessoaId) => gravar((d) => ({ ...d, quem }));
export const definirSaldoInicial = (conta: Dono, centavos: number) =>
  gravar((d) => ({ ...d, saldosIniciais: { ...d.saldosIniciais, [conta]: centavos } }));

export const exportar = () => JSON.stringify(ler(), null, 2);

/** Junta um backup ao que já existe; se o mesmo lançamento está nos dois, vale o editado por último. */
export function importar(texto: string): { ok: true; novos: number } | { ok: false; erro: string } {
  let vindo: DadosCaixa;
  try {
    vindo = interpretar(texto);
  } catch {
    return { ok: false, erro: "Este arquivo não é um backup do Kiwi." };
  }
  let novos = 0;
  const ok = gravar((d) => {
    const m = new Map(d.lancamentos.map((l) => [l.id, l]));
    for (const l of vindo.lancamentos) {
      const atual = m.get(l.id);
      if (!atual) novos++;
      if (!atual || l.atualizadoEm > atual.atualizadoEm) m.set(l.id, l);
    }
    const s = d.saldosIniciais;
    const v = vindo.saldosIniciais;
    return { ...d, saldosIniciais: { casal: s.casal || v.casal, a: s.a || v.a, b: s.b || v.b }, lancamentos: [...m.values()] };
  });
  return ok ? { ok, novos } : { ok, erro: "O navegador não deixou salvar neste aparelho." };
}

/* ───────────────────────── Filtro (mês e conta), só em memória ───────────────────────── */

export type Filtro = { conta: FiltroConta; /** null = mês atual */ mes: string | null };

const filtroInicial: Filtro = { conta: "tudo", mes: null };
let filtro = filtroInicial;
const ouvintesFiltro = new Set<() => void>();

export function filtrar(f: Partial<Filtro>) {
  filtro = { ...filtro, ...f };
  ouvintesFiltro.forEach((x) => x());
}

export const useFiltro = () =>
  useSyncExternalStore(
    (f) => {
      ouvintesFiltro.add(f);
      return () => ouvintesFiltro.delete(f);
    },
    () => filtro,
    () => filtroInicial,
  );

/* ───────────────────────── Aviso de salvo, só em memória ───────────────────────── */

type Aviso = { id: string; texto: string };

let aviso: Aviso | null = null;
let relogio: ReturnType<typeof setTimeout> | undefined;
const ouvintesAviso = new Set<() => void>();

export function avisarSalvo(novo: Aviso | null) {
  clearTimeout(relogio);
  aviso = novo;
  if (novo) relogio = setTimeout(() => avisarSalvo(null), 6000);
  ouvintesAviso.forEach((f) => f());
}

export const useAviso = () =>
  useSyncExternalStore(
    (f) => {
      ouvintesAviso.add(f);
      return () => ouvintesAviso.delete(f);
    },
    () => aviso,
    () => null,
  );
