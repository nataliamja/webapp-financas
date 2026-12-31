"use client";

/**
 * Onde o livro caixa fica guardado. As telas usam `useCaixa` e as funções exportadas aqui.
 * Tudo é gravado primeiro no localStorage (rápido e funciona sem internet); com login, a `fila`
 * diz o que falta enviar e `caixa-sync.ts` troca os dados com o Supabase.
 */
import { useSyncExternalStore } from "react";
import { comNomeAtual, type FiltroConta, type Lancamento } from "./caixa";
import { useConta } from "./conta-store";
import type { Dono, PessoaId } from "./data";

/** Os números do mês que podem ficar grandes no topo do Caixa. */
/** "saldo" é o dinheiro disponível na conta agora (`emCaixa`), somando os meses anteriores; os outros são do mês. */
export const destaques = ["saldo", "entrou", "gastou"] as const;
export type Destaque = (typeof destaques)[number];

export type DadosCaixa = {
  versao: 1;
  /** Quem usa este aparelho. */
  quem: PessoaId | null;
  ultimaConta: Dono | null;
  /** O número grande de cada conta. Escolha deste aparelho: não vai para o banco. */
  destaques: Record<Dono, Destaque>;
  /** Em centavos: quanto havia em cada conta antes do primeiro lançamento. */
  saldosIniciais: Record<Dono, number>;
  lancamentos: Lancamento[];
  /** O que falta enviar ao banco; null = este aparelho nunca sincronizou. */
  fila: Fila | null;
};

/** Ids a enviar e a apagar, e contas cujo saldo inicial mudou. */
export type Fila = { enviar: string[]; apagar: string[]; saldos: Dono[] };

const CHAVE = "kiwi:caixa";
const vazio: DadosCaixa = { versao: 1, quem: null, ultimaConta: null, destaques: { casal: "saldo", a: "saldo", b: "saldo" }, saldosIniciais: { casal: 0, a: 0, b: 0 }, lancamentos: [], fila: null };

const donos: unknown[] = ["casal", "a", "b"];
const tipos: unknown[] = ["gasto", "entrada", "poupanca", "transferencia"];

export function lancamentoValido(x: unknown): x is Lancamento {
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

function filaValida(f: unknown): Fila | null {
  if (typeof f !== "object" || f === null) return null;
  const { enviar, apagar, saldos } = f as Record<string, unknown>;
  const textos = (x: unknown): x is string[] => Array.isArray(x) && x.every((i) => typeof i === "string");
  if (!textos(enviar) || !textos(apagar) || !textos(saldos)) return null;
  return { enviar, apagar, saldos: saldos.filter((c) => donos.includes(c)) as Dono[] };
}

/** Lança erro se o texto não for um livro caixa do Kiwi. */
function interpretar(texto: string): DadosCaixa {
  const d = JSON.parse(texto) as Partial<DadosCaixa> | null;
  if (d?.versao !== 1 || !Array.isArray(d.lancamentos) || !d.lancamentos.every(lancamentoValido)) throw new Error("formato inválido");
  const saldo = (c: Dono) => (Number.isSafeInteger(d.saldosIniciais?.[c]) ? d.saldosIniciais![c] : 0);
  const destaque = (c: Dono) => destaques.find((x) => x === d.destaques?.[c]) ?? "saldo";
  return {
    versao: 1,
    quem: d.quem === "a" || d.quem === "b" ? d.quem : null,
    ultimaConta: donos.includes(d.ultimaConta) ? d.ultimaConta! : null,
    destaques: { casal: destaque("casal"), a: destaque("a"), b: destaque("b") },
    saldosIniciais: { casal: saldo("casal"), a: saldo("a"), b: saldo("b") },
    lancamentos: d.lancamentos.map(comNomeAtual),
    fila: filaValida(d.fila),
  };
}

/* ───────────────────────── Leitura e gravação ───────────────────────── */

const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());
let cache: DadosCaixa | null = null;

export function ler(): DadosCaixa {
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
export function gravar(mudar: (d: DadosCaixa) => DadosCaixa): boolean {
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

/** Apaga a cópia deste aparelho (ao sair da conta). */
export function esquecerCaixa() {
  try {
    localStorage.removeItem(CHAVE);
  } catch {}
  cache = null;
  avisar();
  mudarFiltro(filtroInicial); // a próxima pessoa a entrar começa na conta dela
}

/* ───────────────────────── Fila de envio ───────────────────────── */

const mais = <T,>(lista: T[], novos: T[]) => [...new Set([...lista, ...novos])];
const menos = <T,>(lista: T[], fora: T[]) => lista.filter((x) => !fora.includes(x));

/** Antes da primeira sincronização não há fila: nela, tudo o que está no aparelho é enviado. */
function enfileirar(fila: Fila | null, m: Partial<Fila>): Fila | null {
  if (!fila) return null;
  const { enviar = [], apagar = [], saldos = [] } = m;
  return { enviar: menos(mais(fila.enviar, enviar), apagar), apagar: menos(mais(fila.apagar, apagar), enviar), saldos: mais(fila.saldos, saldos) };
}

let aoMudar = () => {};
/** `caixa-sync.ts` registra aqui o envio, chamado depois de cada mudança feita na tela. */
export function quandoMudar(f: () => void) {
  aoMudar = f;
}

function agir(mudar: (d: DadosCaixa) => DadosCaixa) {
  const ok = gravar(mudar);
  if (ok) aoMudar();
  return ok;
}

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
  const ok = agir((d) => {
    const antigo = d.lancamentos.find((x) => x.id === idFinal);
    // Sempre depois da versão anterior, mesmo se o relógio do outro aparelho estiver adiantado.
    const atualizadoEm = antigo && antigo.atualizadoEm >= agora ? new Date(Date.parse(antigo.atualizadoEm) + 1).toISOString() : agora;
    const novo: Lancamento = { ...l, id: idFinal, criadoEm: antigo?.criadoEm ?? agora, atualizadoEm };
    return {
      ...d,
      ultimaConta: l.conta,
      lancamentos: antigo ? d.lancamentos.map((x) => (x.id === idFinal ? novo : x)) : [...d.lancamentos, novo],
      fila: enfileirar(d.fila, { enviar: [idFinal] }),
    };
  });
  return ok ? idFinal : null;
}

export const apagarLancamento = (id: string) =>
  agir((d) => ({ ...d, lancamentos: d.lancamentos.filter((l) => l.id !== id), fila: enfileirar(d.fila, { apagar: [id] }) }));
export const definirQuem = (quem: PessoaId) => gravar((d) => ({ ...d, quem }));
export const definirDestaque = (conta: Dono, destaque: Destaque) => gravar((d) => ({ ...d, destaques: { ...d.destaques, [conta]: destaque } }));
export const definirSaldoInicial = (conta: Dono, centavos: number) =>
  agir((d) => ({ ...d, saldosIniciais: { ...d.saldosIniciais, [conta]: centavos }, fila: enfileirar(d.fila, { saldos: [conta] }) }));

export const exportar = () => JSON.stringify({ ...ler(), fila: undefined }, null, 2);

/** Junta um backup ao que já existe; se o mesmo lançamento está nos dois, vale o editado por último. */
export function importar(texto: string): { ok: true; novos: number } | { ok: false; erro: string } {
  let vindo: DadosCaixa;
  try {
    vindo = interpretar(texto);
  } catch {
    return { ok: false, erro: "Este arquivo não é um backup do Kiwi." };
  }
  let novos = 0;
  const ok = agir((d) => {
    const mudaram: string[] = [];
    const m = new Map(d.lancamentos.map((l) => [l.id, l]));
    for (const l of vindo.lancamentos) {
      const atual = m.get(l.id);
      if (!atual) novos++;
      if (!atual || l.atualizadoEm > atual.atualizadoEm) {
        m.set(l.id, l);
        mudaram.push(l.id);
      }
    }
    const s = d.saldosIniciais;
    const v = vindo.saldosIniciais;
    const saldosIniciais = { casal: s.casal || v.casal, a: s.a || v.a, b: s.b || v.b };
    const saldos = (["casal", "a", "b"] as const).filter((c) => saldosIniciais[c] !== s[c]);
    return { ...d, saldosIniciais, lancamentos: [...m.values()], fila: enfileirar(d.fila, { enviar: mudaram, saldos }) };
  });
  return ok ? { ok, novos } : { ok, erro: "O navegador não deixou salvar neste aparelho." };
}

/* ───────────────────────── Filtro (mês e conta), só em memória ───────────────────────── */

export type Filtro = {
  /** Para as métricas, que também somam tudo. */
  conta: FiltroConta;
  /** Para as telas do dia a dia, sem "Tudo": a última conta escolhida. */
  contaUnica: Dono;
  /** null = mês atual */
  mes: string | null;
};

/** `conta: null` = ninguém escolheu ainda: vale a da pessoa que está usando. `tudo` não apaga a conta escolhida antes. */
type Escolha = { conta: Dono | null; tudo: boolean; mes: string | null };

const filtroInicial: Escolha = { conta: null, tudo: false, mes: null };
let filtro = filtroInicial;
const ouvintesFiltro = new Set<() => void>();

function mudarFiltro(novo: Escolha) {
  filtro = novo;
  ouvintesFiltro.forEach((x) => x());
}

export function filtrar({ conta, mes = filtro.mes }: { conta?: FiltroConta; mes?: string | null }) {
  if (conta === undefined) mudarFiltro({ ...filtro, mes });
  else if (conta === "tudo") mudarFiltro({ ...filtro, tudo: true, mes });
  else mudarFiltro({ conta, tudo: false, mes });
}

const assinarFiltro = (f: () => void) => {
  ouvintesFiltro.add(f);
  return () => {
    ouvintesFiltro.delete(f);
  };
};

export function useFiltro(): Filtro {
  const f = useSyncExternalStore(
    assinarFiltro,
    () => filtro,
    () => filtroInicial,
  );
  const acesso = useConta();
  const quem = useCaixa()?.quem;
  const contaUnica = f.conta ?? (acesso.fase === "dentro" ? acesso.pessoa : quem) ?? "casal";
  return { mes: f.mes, conta: f.tudo ? "tudo" : contaUnica, contaUnica };
}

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
