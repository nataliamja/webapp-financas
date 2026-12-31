/**
 * Livro caixa: tipos e contas (sem React e sem armazenamento).
 * Valores sempre em CENTAVOS inteiros, para as somas nunca errarem por arredondamento.
 */
import type { Dono, PessoaId } from "./data";

/**
 * `gasto` e `entrada` formam o resultado do mês.
 * `poupanca` (dinheiro guardado) e `transferencia` (entre as contas do casal) só movem
 * dinheiro: nunca contam como gasto nem como renda.
 */
export type TipoLancamento = "gasto" | "entrada" | "poupanca" | "transferencia";

export type Lancamento = {
  id: string;
  /** Dia do lançamento, AAAA-MM-DD. */
  data: string;
  tipo: TipoLancamento;
  centavos: number;
  categoria: string;
  descricao: string;
  /** De qual conta é: "casal" (conta geral, compartilhado) ou individual de alguém. */
  conta: Dono;
  /** Só em transferências: conta que recebe. */
  contaDestino?: Dono;
  /** Quem fez o lançamento. */
  pessoa: PessoaId;
  criadoEm: string;
  atualizadoEm: string;
};

export type FiltroConta = Dono | "tudo";

export const contasCaixa: Dono[] = ["casal", "a", "b"];

export type SecaoCategorias = { titulo: string; categorias: readonly string[] };

/** Opções de cada tipo, por seção. Ícone e cor de cada uma em components/caixa/comuns.tsx. */
export const secoesPorTipo: Record<TipoLancamento, readonly SecaoCategorias[]> = {
  gasto: [
    { titulo: "Casa", categorias: ["Aluguel", "Comida", "Gasolina", "Água", "Luz", "Calefação", "Internet", "Condomínio", "Seguro apto", "Assinaturas"] },
    { titulo: "Extras", categorias: ["Restaurante", "Lazer", "Chino", "Compras extras", "Saúde", "Outros"] },
  ],
  entrada: [{ titulo: "Categoria", categorias: ["Salário", "Renda extra", "Reembolso", "Outros"] }],
  poupanca: [{ titulo: "Categoria", categorias: ["Reserva de emergência", "Investimentos", "Viagens", "Outros"] }],
  transferencia: [],
};

/** Esta categoria tem um passo a mais, para dizer qual. */
export const ASSINATURAS = "Assinaturas";
export const OUTRA_ASSINATURA = "Outra";

/** O nome escolhido vai na descrição; a categoria continua sendo Assinaturas, para somar junto nas métricas. */
export const secoesAssinaturas: readonly SecaoCategorias[] = [
  { titulo: ASSINATURAS, categorias: ["Spotify", "Amazon", "Iberia", "Revolut Pro", OUTRA_ASSINATURA] },
];

export type MetaGasto = { centavos: number; por: "mes" | "ano" };

/**
 * Metas de gasto das categorias recorrentes, na ordem da lista em Métricas.
 * `por: "ano"` é para conta que não vem todo mês: compara com o gasto do ano e fica fora do plano do mês.
 */
export const metasGasto: Readonly<Record<string, MetaGasto>> = {
  Aluguel: { centavos: 95000, por: "mes" },
  Comida: { centavos: 45000, por: "mes" },
  Gasolina: { centavos: 15000, por: "mes" },
  // Vem uma conta por semestre.
  Água: { centavos: 10000, por: "ano" },
  Luz: { centavos: 6000, por: "mes" },
  Calefação: { centavos: 8000, por: "mes" },
  Internet: { centavos: 3200, por: "mes" },
  Condomínio: { centavos: 7569, por: "mes" },
  "Seguro apto": { centavos: 7023, por: "mes" },
  Assinaturas: { centavos: 2000, por: "mes" },
};

/* ───────────────────────── Datas ───────────────────────── */

const dois = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;

/** Dia no fuso do aparelho, com deslocamento em dias. Só chamar no navegador. */
export function diaLocal(deslocamento = 0) {
  const d = new Date();
  d.setDate(d.getDate() + deslocamento);
  return iso(d);
}

export const mesDe = (data: string) => data.slice(0, 7);

export function somarMes(mes: string, n: number) {
  const [a, m] = mes.split("-").map(Number);
  return iso(new Date(a, m - 1 + n, 1)).slice(0, 7);
}

export function nomeMes(mes: string, comAno = true) {
  const [a, m] = mes.split("-").map(Number);
  const nome = new Date(a, m - 1, 1).toLocaleDateString("pt-BR", { month: "long" });
  return comAno ? `${nome} de ${a}` : nome;
}

/* ───────────────────────── Valores ───────────────────────── */

/** Lê "12,50", "12.50", "1.234,56" ou "1.500" e devolve centavos; null se não for um valor válido. */
export function lerCentavos(texto: string): number | null {
  let t = texto.replace(/[\s€]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  if (!/^(\d{1,9}(\.\d{0,2})?|\.\d{1,2})$/.test(t)) return null;
  return Math.round(Number(t) * 100);
}

export const textoCentavos = (c: number) => (c / 100).toFixed(2).replace(".", ",");

/* ───────────────────────── Contas do mês ───────────────────────── */

export const daConta = (l: Lancamento, conta: FiltroConta) => conta === "tudo" || l.conta === conta || l.contaDestino === conta;

/** Mais recente primeiro; no mesmo dia, o último lançado primeiro. */
export const ordenar = (ls: Lancamento[]) =>
  [...ls].sort((x, y) => y.data.localeCompare(x.data) || y.criadoEm.localeCompare(x.criadoEm));

export type Resumo = { entrou: number; gastou: number; guardado: number; transferido: number; sobrou: number };

/**
 * sobrou = entrou − gastou (± transferências, quando se olha uma conta só).
 * Guardar dinheiro não diminui o que sobrou: é parte do que sobrou.
 */
export function resumir(ls: Lancamento[], conta: FiltroConta): Resumo {
  const r = { entrou: 0, gastou: 0, guardado: 0, transferido: 0 };
  for (const l of ls) {
    if (l.tipo === "transferencia") {
      if (conta === "tudo") continue;
      if (l.contaDestino === conta) r.transferido += l.centavos;
      if (l.conta === conta) r.transferido -= l.centavos;
      continue;
    }
    if (!daConta(l, conta)) continue;
    if (l.tipo === "entrada") r.entrou += l.centavos;
    else if (l.tipo === "gasto") r.gastou += l.centavos;
    else r.guardado += l.centavos;
  }
  return { ...r, sobrou: r.entrou - r.gastou + r.transferido };
}

/** Dinheiro disponível no fim do mês: saldo inicial + tudo que sobrou − tudo que foi guardado. */
export function emCaixa(ls: Lancamento[], conta: FiltroConta, saldos: Record<Dono, number>, mes: string) {
  const r = resumir(ls.filter((l) => mesDe(l.data) <= mes), conta);
  const inicial = conta === "tudo" ? contasCaixa.reduce((s, c) => s + saldos[c], 0) : saldos[conta];
  return inicial + r.sobrou - r.guardado;
}

export function gastosPorCategoria(ls: Lancamento[], conta: FiltroConta) {
  const m = new Map<string, { centavos: number; quantos: number }>();
  for (const l of ls) {
    if (l.tipo !== "gasto" || !daConta(l, conta)) continue;
    const c = m.get(l.categoria) ?? { centavos: 0, quantos: 0 };
    m.set(l.categoria, { centavos: c.centavos + l.centavos, quantos: c.quantos + 1 });
  }
  return [...m].map(([categoria, c]) => ({ categoria, ...c })).sort((x, y) => y.centavos - x.centavos);
}
