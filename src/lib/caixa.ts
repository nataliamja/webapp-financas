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
  /** De qual conta é: "casal" (conta da casa, compartilhado) ou individual de alguém. Em `poupanca`, para quem foi: o dinheiro sai sempre da Casa (veja `movimento`). */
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

/** Na tela são três colunas: cada linha aqui é uma linha lá. */
// prettier-ignore
const gastosDaCasa: readonly string[] = [
  "Aluguel", "Água", "Mercado",
  "Condomínio", "Luz", "Gasolina",
  "Seguro apto", "Calefação", "Lazer",
  "Assinaturas", "Internet", "Chino",
  // Nome diferente do "Outros" pessoal: é pela categoria que se sabe a conta. Sozinha na linha, ocupa as três colunas.
  "Outros da casa",
];
const SALARIO = "Salário";
/**
 * De que conta é, pela categoria: os gastos da casa e o salário são da Casa, e gasto pessoal é de quem anotou,
 * não importa a conta que estava aberta. null = a categoria não decide.
 */
export function contaDaCategoria(tipo: TipoLancamento, categoria: string, quem: PessoaId): Dono | null {
  if (tipo === "gasto") return gastosDaCasa.includes(categoria) ? "casal" : quem;
  return tipo === "entrada" && categoria === SALARIO ? "casal" : null;
}

/** Opções de cada tipo, por seção. Ícone e cor de cada uma em components/caixa/comuns.tsx. */
export const secoesPorTipo: Record<TipoLancamento, readonly SecaoCategorias[]> = {
  gasto: [
    { titulo: "Casa", categorias: gastosDaCasa },
    { titulo: "Gasto pessoal", categorias: ["Restaurante", "Compras extras", "Saúde", "Outros"] },
  ],
  entrada: [{ titulo: "Categoria", categorias: [SALARIO, "Empresa", "Renda extra", "Outros"] }],
  poupanca: [{ titulo: "Categoria", categorias: ["Viagens", "Poupança"] }],
  transferencia: [],
};

/** Categorias que mudaram de nome: o que foi anotado com o antigo (no aparelho, no banco ou num backup) é lido com o novo. */
const renomeadas = new Map([["Comida", "Mercado"]]);
export const comNomeAtual = (l: Lancamento): Lancamento => {
  const nome = l.tipo === "gasto" ? renomeadas.get(l.categoria) : undefined;
  return nome ? { ...l, categoria: nome } : l;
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
  Mercado: { centavos: 45000, por: "mes" },
  Gasolina: { centavos: 15000, por: "mes" },
  // Vem uma conta por semestre.
  Água: { centavos: 10000, por: "ano" },
  Luz: { centavos: 6000, por: "mes" },
  Calefação: { centavos: 8000, por: "mes" },
  Internet: { centavos: 3200, por: "mes" },
  Condomínio: { centavos: 7569, por: "mes" },
  "Seguro apto": { centavos: 7023, por: "mes" },
  Assinaturas: { centavos: 2000, por: "mes" },
  Lazer: { centavos: 15000, por: "mes" },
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

/**
 * Dinheiro que passa de uma conta para outra: transferências e o que a Casa manda para alguém em Guardar,
 * que entra no saldo da pessoa para ela gastar. Guardar para a própria Casa não é movimento: fica separado.
 */
export function movimento(l: Lancamento): { de: Dono; para: Dono } | null {
  if (l.tipo === "transferencia") return { de: l.conta, para: l.contaDestino! };
  if (l.tipo === "poupanca" && l.conta !== "casal") return { de: "casal", para: l.conta };
  return null;
}

export function daConta(l: Lancamento, conta: FiltroConta) {
  const mov = movimento(l);
  return conta === "tudo" || (mov ? mov.de === conta || mov.para === conta : l.conta === conta);
}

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
    const mov = movimento(l);
    if (mov) {
      if (conta === "tudo") continue;
      if (mov.para === conta) r.transferido += l.centavos;
      if (mov.de === conta) r.transferido -= l.centavos;
      continue;
    }
    if (!daConta(l, conta)) continue;
    if (l.tipo === "entrada") r.entrou += l.centavos;
    else if (l.tipo === "gasto") r.gastou += l.centavos;
    else r.guardado += l.centavos;
  }
  return { ...r, sobrou: r.entrou - r.gastou + r.transferido };
}

/** Dinheiro disponível no fim do mês: saldo inicial + tudo que sobrou − tudo que foi guardado. Nas contas individuais, é o saldo da pessoa. */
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
