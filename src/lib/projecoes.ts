/**
 * Projeções financeiras — tudo aqui é ESTIMATIVA baseada em premissas explícitas.
 * Valores em euros de hoje (rentabilidade real = já descontada a inflação).
 */

export type Cenario = { id: "conservador" | "intermediario" | "otimista"; nome: string; retornoReal: number; cor: string };

export const cenarios: Cenario[] = [
  { id: "conservador", nome: "Conservador", retornoReal: 0.02, cor: "#9a9aa8" },
  { id: "intermediario", nome: "Intermediário", retornoReal: 0.04, cor: "#a8e63a" },
  { id: "otimista", nome: "Otimista", retornoReal: 0.06, cor: "#8b7cf6" },
];

/** Evolução anual do patrimônio investido com aportes mensais constantes (em euros de hoje). */
export function projetar(inicial: number, aporteMensal: number, anos: number, retornoReal: number) {
  const out: number[] = [inicial];
  let v = inicial;
  for (let a = 1; a <= anos; a++) {
    v = v * (1 + retornoReal) + aporteMensal * 12 * (1 + retornoReal / 2);
    out.push(v);
  }
  return out;
}

/** Anos até atingir um alvo (ou null se não atingir em 60 anos). */
export function anosAte(inicial: number, aporteMensal: number, alvo: number, retornoReal: number) {
  let v = inicial;
  for (let a = 0; a <= 60; a++) {
    if (v >= alvo) return a;
    v = v * (1 + retornoReal) + aporteMensal * 12 * (1 + retornoReal / 2);
  }
  return null;
}

/**
 * Pensão pública espanhola (Seguridad Social) — estimativa SIMPLIFICADA.
 * - Porcentagem pelos anos cotizados: 50% com 15 anos, subindo linearmente até 100% com 37 anos
 *   (regra plena a partir de 2027).
 * - Base reguladora informada pelo usuário (média aproximada das bases de cotização).
 * - Pagamento em 14 parcelas/ano; teto aproximado de € 3.360/mês (14×) — atualizar todo ano.
 * - Não considera coeficientes redutores por antecipação, complemento de brecha de gênero,
 *   bonificação por atraso, nem o mecanismo de equidade intergeracional.
 */
export const PENSAO_TETO_MENSAL_14 = 3360;
export const IDADE_LEGAL_2027 = { completa: 67, anosParaAos65: 38.5 };

export function pensaoEspanha(baseReguladoraMensal: number, anosCotizados: number) {
  if (anosCotizados < 15) return { mensal14: 0, anual: 0, porcentagem: 0 };
  const porcentagem = Math.min(1, 0.5 + ((anosCotizados - 15) / 22) * 0.5);
  const mensal14 = Math.min(PENSAO_TETO_MENSAL_14, baseReguladoraMensal * porcentagem);
  return { mensal14, anual: mensal14 * 14, porcentagem };
}

/** Idade legal estimada conforme anos cotizados ao chegar aos 65. */
export function idadeLegal(anosCotizadosAos65: number) {
  return anosCotizadosAos65 >= IDADE_LEGAL_2027.anosParaAos65 ? 65 : IDADE_LEGAL_2027.completa;
}
