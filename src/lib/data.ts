/**
 * Dados de EXEMPLO do Kiwi.
 * Tudo aqui é fictício e serve para desenhar as telas. Quando houver banco de dados,
 * estas constantes viram consultas — os tipos já estão pensados para isso.
 * Para trocar os nomes do casal, edite `pessoas`.
 */

export type PessoaId = "a" | "b";
export type Dono = PessoaId | "casal";

export type Pessoa = { id: PessoaId; nome: string; iniciais: string; cor: string; idade: number };

export const pessoas: Record<PessoaId, Pessoa> = {
  a: { id: "a", nome: "Pessoa A", iniciais: "A", cor: "#a8e63a", idade: 34 },
  b: { id: "b", nome: "Pessoa B", iniciais: "B", cor: "#8b7cf6", idade: 36 },
};

export const nomeDono = (d: Dono) => (d === "casal" ? "Casal" : pessoas[d].nome);
export const corDono = (d: Dono) => (d === "casal" ? "#e9f57a" : pessoas[d].cor);

/* ───────────────────────── Histórico mensal ───────────────────────── */

export const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

const receitas = [6100, 6100, 6350, 6100, 6400, 6100, 8600, 6150, 6100, 6300, 6100, 8700];
const despesas = [4300, 3950, 4200, 4400, 4100, 4650, 5200, 4900, 4050, 4150, 4000, 4700];
const despesasPlanejadas = [4200, 4200, 4200, 4200, 4200, 4500, 5000, 4800, 4200, 4200, 4200, 4600];
const investido = [1200, 1500, 1400, 1100, 1500, 1000, 2400, 900, 1500, 1500, 1500, 2600];
const patrimonio = [
  118400, 120900, 122600, 124100, 127300, 128200, 132900, 133600, 137200, 140100, 142900, 145530,
];

export const historico = meses.map((mes, i) => ({
  mes,
  receitas: receitas[i],
  despesas: despesas[i],
  despesasPlanejadas: despesasPlanejadas[i],
  saldo: receitas[i] - despesas[i],
  investido: investido[i],
  taxaPoupanca: ((receitas[i] - despesas[i]) / receitas[i]) * 100,
  patrimonio: patrimonio[i],
}));

/** Patrimônio líquido no fim de cada ano (para a visão anual). */
export const patrimonioAnual = [
  { ano: "2022", valor: 61000 },
  { ano: "2023", valor: 82500 },
  { ano: "2024", valor: 97800 },
  { ano: "2025", valor: 116900 },
  { ano: "2026", valor: 145530 },
];

/* ───────────────────────── Contas, cartões, transações ───────────────────────── */

export type Conta = {
  id: string;
  nome: string;
  instituicao: string;
  tipo: "corrente" | "poupança" | "investimento";
  titular: Dono;
  saldo: number;
};

export const contas: Conta[] = [
  { id: "c1", nome: "Conta conjunta", instituicao: "ING", tipo: "corrente", titular: "casal", saldo: 6840 },
  { id: "c2", nome: "Reserva de emergência", instituicao: "MyInvestor", tipo: "poupança", titular: "casal", saldo: 13200 },
  { id: "c3", nome: "Conta salário", instituicao: "BBVA", tipo: "corrente", titular: "a", saldo: 1910 },
  { id: "c4", nome: "Conta salário", instituicao: "CaixaBank", tipo: "corrente", titular: "b", saldo: 1450 },
];

export type Cartao = {
  id: string;
  nome: string;
  instituicao: string;
  titular: Dono;
  limite: number;
  fechamentoDia: number;
  vencimentoDia: number;
  cor: string;
};

export const cartoes: Cartao[] = [
  { id: "k1", nome: "Visa Aqua", instituicao: "BBVA", titular: "a", limite: 3000, fechamentoDia: 25, vencimentoDia: 5, cor: "#a8e63a" },
  { id: "k2", nome: "Mastercard", instituicao: "CaixaBank", titular: "b", limite: 2500, fechamentoDia: 20, vencimentoDia: 1, cor: "#8b7cf6" },
  { id: "k3", nome: "Mastercard casa", instituicao: "ING", titular: "casal", limite: 4000, fechamentoDia: 28, vencimentoDia: 8, cor: "#e9f57a" },
];

export type Fatura = {
  cartaoId: string;
  referencia: string;
  status: "aberta" | "fechada" | "paga";
  total: number;
  vencimento: string;
};

export const faturas: Fatura[] = [
  { cartaoId: "k1", referencia: "Dez/26", status: "aberta", total: 742.3, vencimento: "2027-01-05" },
  { cartaoId: "k1", referencia: "Nov/26", status: "paga", total: 688.1, vencimento: "2026-12-05" },
  { cartaoId: "k2", referencia: "Dez/26", status: "fechada", total: 512.9, vencimento: "2027-01-01" },
  { cartaoId: "k2", referencia: "Nov/26", status: "paga", total: 455.0, vencimento: "2026-12-01" },
  { cartaoId: "k3", referencia: "Dez/26", status: "aberta", total: 1184.6, vencimento: "2027-01-08" },
  { cartaoId: "k3", referencia: "Nov/26", status: "paga", total: 1092.4, vencimento: "2026-12-08" },
];

export type Parcelamento = {
  id: string;
  descricao: string;
  cartaoId: string;
  pessoa: PessoaId;
  escopo: "individual" | "compartilhado";
  valorParcela: number;
  pagas: number;
  total: number;
};

export const parcelamentos: Parcelamento[] = [
  { id: "p1", descricao: "Sofá da sala", cartaoId: "k3", pessoa: "a", escopo: "compartilhado", valorParcela: 95, pagas: 5, total: 12 },
  { id: "p2", descricao: "Celular", cartaoId: "k2", pessoa: "b", escopo: "individual", valorParcela: 110, pagas: 8, total: 10 },
  { id: "p3", descricao: "Curso de inglês", cartaoId: "k1", pessoa: "a", escopo: "individual", valorParcela: 60, pagas: 2, total: 6 },
];

export const categoriasDespesa = [
  "Moradia",
  "Alimentação",
  "Transporte",
  "Saúde",
  "Assinaturas",
  "Restaurantes e lazer",
  "Viagens",
  "Compras pessoais",
  "Outros",
] as const;

export type Transacao = {
  id: string;
  data: string;
  descricao: string;
  valor: number;
  /**
   * `despesa` e `receita` entram no resultado do mês.
   * `pagamento_fatura` e `transferencia` só movem dinheiro entre contas/cartões e
   * NUNCA contam como despesa — a compra já foi contada quando foi feita no cartão.
   */
  tipo: "receita" | "despesa" | "pagamento_fatura" | "transferencia";
  categoria: string;
  pessoa: PessoaId;
  escopo: "individual" | "compartilhado";
  meio: string; // id de conta ou cartão
  recorrente?: boolean;
  extraordinaria?: boolean;
  parcela?: string;
};

export const transacoes: Transacao[] = [
  { id: "t1", data: "2026-12-19", descricao: "Mercadona", valor: 86.4, tipo: "despesa", categoria: "Alimentação", pessoa: "b", escopo: "compartilhado", meio: "k3" },
  { id: "t2", data: "2026-12-18", descricao: "Jantar de aniversário", valor: 124, tipo: "despesa", categoria: "Restaurantes e lazer", pessoa: "a", escopo: "compartilhado", meio: "k1" },
  { id: "t3", data: "2026-12-18", descricao: "Presentes de Natal", valor: 210.5, tipo: "despesa", categoria: "Compras pessoais", pessoa: "b", escopo: "individual", meio: "k2", extraordinaria: true },
  { id: "t4", data: "2026-12-16", descricao: "Gasolina", valor: 58, tipo: "despesa", categoria: "Transporte", pessoa: "a", escopo: "compartilhado", meio: "k3" },
  { id: "t5", data: "2026-12-15", descricao: "Paga extra de Natal", valor: 2600, tipo: "receita", categoria: "Salário", pessoa: "a", escopo: "individual", meio: "c3" },
  { id: "t6", data: "2026-12-12", descricao: "Spotify Duo", valor: 14.99, tipo: "despesa", categoria: "Assinaturas", pessoa: "a", escopo: "compartilhado", meio: "k1", recorrente: true },
  { id: "t7", data: "2026-12-12", descricao: "Netflix", valor: 13.99, tipo: "despesa", categoria: "Assinaturas", pessoa: "b", escopo: "compartilhado", meio: "k2", recorrente: true },
  { id: "t8", data: "2026-12-10", descricao: "Aporte fundo indexado", valor: 1500, tipo: "transferencia", categoria: "Investimento", pessoa: "a", escopo: "compartilhado", meio: "c1" },
  { id: "t9", data: "2026-12-08", descricao: "Pagamento fatura ING", valor: 1092.4, tipo: "pagamento_fatura", categoria: "Fatura", pessoa: "a", escopo: "compartilhado", meio: "c1" },
  { id: "t10", data: "2026-12-05", descricao: "Pagamento fatura BBVA", valor: 688.1, tipo: "pagamento_fatura", categoria: "Fatura", pessoa: "a", escopo: "individual", meio: "c3" },
  { id: "t11", data: "2026-12-05", descricao: "Sofá da sala", valor: 95, tipo: "despesa", categoria: "Moradia", pessoa: "a", escopo: "compartilhado", meio: "k3", parcela: "5/12" },
  { id: "t12", data: "2026-12-03", descricao: "Hipoteca", valor: 950, tipo: "despesa", categoria: "Moradia", pessoa: "a", escopo: "compartilhado", meio: "c1", recorrente: true },
  { id: "t13", data: "2026-12-02", descricao: "Academia", valor: 39.9, tipo: "despesa", categoria: "Saúde", pessoa: "b", escopo: "individual", meio: "k2", recorrente: true },
  { id: "t14", data: "2026-12-01", descricao: "Salário", valor: 3200, tipo: "receita", categoria: "Salário", pessoa: "a", escopo: "individual", meio: "c3", recorrente: true },
  { id: "t15", data: "2026-12-01", descricao: "Salário", valor: 2900, tipo: "receita", categoria: "Salário", pessoa: "b", escopo: "individual", meio: "c4", recorrente: true },
  { id: "t17", data: "2026-12-01", descricao: "Transferência para conjunta", valor: 1800, tipo: "transferencia", categoria: "Transferência", pessoa: "b", escopo: "compartilhado", meio: "c4" },
];

/** Orçamento do mês atual: planejado × realizado por categoria. */
export const orcamento = [
  { categoria: "Moradia", planejado: 1250, realizado: 1245 },
  { categoria: "Alimentação", planejado: 650, realizado: 712 },
  { categoria: "Transporte", planejado: 220, realizado: 198 },
  { categoria: "Saúde", planejado: 120, realizado: 85 },
  { categoria: "Assinaturas", planejado: 70, realizado: 94 },
  { categoria: "Restaurantes e lazer", planejado: 300, realizado: 412 },
  { categoria: "Viagens", planejado: 250, realizado: 180 },
  { categoria: "Compras pessoais", planejado: 250, realizado: 326 },
  { categoria: "Outros", planejado: 90, realizado: 60 },
];

/** Receitas do ano por fonte. */
export const fontesReceita = [
  { fonte: "Salário — Pessoa A", valor: 41600 },
  { fonte: "Salário — Pessoa B", valor: 37700 },
  { fonte: "Rendas extras", valor: 2400 },
  { fonte: "Rendimentos de investimentos", valor: 1500 },
];

/* ───────────────────────── Patrimônio ───────────────────────── */

export type Item = { nome: string; grupo: string; valor: number; dono: Dono };

export const ativos: Item[] = [
  { nome: "Dinheiro em contas", grupo: "Contas", valor: contas.reduce((s, c) => s + c.saldo, 0), dono: "casal" },
  { nome: "Fundos indexados", grupo: "Investimentos", valor: 38200, dono: "casal" },
  { nome: "Plano de pensões", grupo: "Investimentos", valor: 9100, dono: "a" },
  { nome: "Ações", grupo: "Investimentos", valor: 8300, dono: "b" },
  { nome: "Renda fixa", grupo: "Investimentos", valor: 5200, dono: "casal" },
  { nome: "Apartamento", grupo: "Imóveis", valor: 245000, dono: "casal" },
  { nome: "Carro", grupo: "Veículos", valor: 14000, dono: "casal" },
];

export const passivos: Item[] = [
  { nome: "Hipoteca", grupo: "Hipotecas", valor: 190200, dono: "casal" },
  { nome: "Financiamento do carro", grupo: "Empréstimos", valor: 6100, dono: "casal" },
  { nome: "Parcelas no cartão", grupo: "Outras dívidas", valor: 1370, dono: "casal" },
];

export const totalAtivos = ativos.reduce((s, a) => s + a.valor, 0);
export const totalPassivos = passivos.reduce((s, a) => s + a.valor, 0);
export const patrimonioLiquido = totalAtivos - totalPassivos;

export const alocacao = [
  { classe: "Renda variável global", valor: 38200, alvo: 60 },
  { classe: "Ações individuais", valor: 8300, alvo: 10 },
  { classe: "Renda fixa", valor: 5200, alvo: 15 },
  { classe: "Plano de pensões", valor: 9100, alvo: 15 },
];

/* ───────────────────────── Indicadores ───────────────────────── */

const ultimo = historico[historico.length - 1];
const custoVidaMedio = historico.reduce((s, h) => s + h.despesas, 0) / historico.length;
const reserva = contas.find((c) => c.id === "c2")!.saldo;
/** Parcelas mensais de dívidas: hipoteca 950 + carro 210 + parcelados no cartão 265. */
const parcelasMensaisDividas = 950 + 210 + 265;

export const indicadores = {
  receitaMes: ultimo.receitas,
  despesasMes: ultimo.despesas,
  saldoMes: ultimo.saldo,
  taxaPoupanca: ultimo.taxaPoupanca,
  taxaPoupancaAno:
    (historico.reduce((s, h) => s + h.saldo, 0) / historico.reduce((s, h) => s + h.receitas, 0)) * 100,
  taxaInvestimento: (ultimo.investido / ultimo.receitas) * 100,
  custoVidaMedio,
  reservaEmergencia: reserva,
  mesesReserva: reserva / custoVidaMedio,
  metaMesesReserva: 6,
  endividamento: (totalPassivos / totalAtivos) * 100,
  comprometimentoRenda: (parcelasMensaisDividas / 6100) * 100,
  patrimonioLiquido,
  variacaoPatrimonioAno: ((patrimonioLiquido - 116900) / 116900) * 100,
};

/** Pontuação 0–100 de saúde financeira e seus componentes (estimativa do app). */
export const saudeFinanceira = {
  nota: 74,
  componentes: [
    { nome: "Poupança", nota: 82 },
    { nome: "Reserva", nota: 63 },
    { nome: "Dívidas", nota: 70 },
    { nome: "Orçamento", nota: 68 },
    { nome: "Investimentos", nota: 86 },
  ],
};

export type Alerta = { nivel: "atencao" | "info" | "ok"; titulo: string; texto: string };

export const alertas: Alerta[] = [
  { nivel: "atencao", titulo: "Fatura CaixaBank vence em 12 dias", texto: "€ 512,90 · fechada em 20/12. Pagar pela conta da Pessoa B." },
  { nivel: "atencao", titulo: "Restaurantes 37% acima do planejado", texto: "€ 412 de € 300. É o 3º mês seguido acima do orçamento." },
  { nivel: "info", titulo: "Reserva cobre 3 meses", texto: "A meta combinada é 6 meses. Faltam ~€ 13.100." },
  { nivel: "ok", titulo: "Taxa de poupança de 46% em dezembro", texto: "Puxada pela paga extra. Média do ano: 33,5%." },
];

/* ───────────────────────── Metas e evolução ───────────────────────── */

export const dimensoes = [
  { id: "pessoal", nome: "Desenvolvimento pessoal", curto: "Pessoal", desc: "Estudos, conhecimento, habilidades e hobbies", cor: "#8b7cf6" },
  { id: "saude", nome: "Saúde e bem-estar", curto: "Saúde", desc: "Saúde física, exercícios, alimentação e saúde mental", cor: "#4ade80" },
  { id: "relacoes", nome: "Relacionamentos e vida", curto: "Relações", desc: "Casamento, família, amigos, experiências e viagens", cor: "#f472b6" },
  { id: "carreira", nome: "Carreira e prosperidade", curto: "Carreira", desc: "Trabalho, negócios, renda e crescimento profissional", cor: "#fbbf24" },
] as const;

export type DimensaoId = (typeof dimensoes)[number]["id"];

export type Meta = {
  id: string;
  titulo: string;
  dimensao: DimensaoId;
  dono: Dono;
  horizonte: "anual" | "trimestral";
  prazo: string;
  /** SMART resumido: o que, como medir. */
  metrica: string;
  progresso: number; // 0–100 resultado
  consistencia: number; // 0–100 execução das ações
  intencao: string; // Implementation Intention: "Se/Quando X, então Y"
  resultadosChave: { texto: string; atual: number; alvo: number; unidade?: string }[];
  habitos: { nome: string; semana: boolean[] }[];
  marcos: { texto: string; feito: boolean }[];
};

export const metas: Meta[] = [
  {
    id: "m1",
    titulo: "Reserva de emergência de 6 meses",
    dimensao: "carreira",
    dono: "casal",
    horizonte: "anual",
    prazo: "2027-09-30",
    metrica: "Saldo da reserva ≥ € 26.300 (6 × custo de vida médio)",
    progresso: 50,
    consistencia: 83,
    intencao: "Quando o salário cair no dia 1, então transferimos € 700 para a reserva antes de qualquer gasto.",
    resultadosChave: [
      { texto: "Saldo da reserva", atual: 13200, alvo: 26300, unidade: "€" },
      { texto: "Meses com aporte feito", atual: 10, alvo: 12 },
    ],
    habitos: [{ nome: "Aporte automático no dia 1", semana: [true, false, false, false, false, false, false] }],
    marcos: [
      { texto: "3 meses de reserva", feito: true },
      { texto: "4,5 meses", feito: false },
      { texto: "6 meses", feito: false },
    ],
  },
  {
    id: "m2",
    titulo: "Viagem ao Japão",
    dimensao: "relacoes",
    dono: "casal",
    horizonte: "anual",
    prazo: "2027-10-15",
    metrica: "Juntar € 6.000 e ter roteiro de 15 dias pronto",
    progresso: 38,
    consistencia: 75,
    intencao: "Se sobrar dinheiro de restaurantes no fim do mês, então ele vai para o fundo da viagem.",
    resultadosChave: [
      { texto: "Fundo da viagem", atual: 2280, alvo: 6000, unidade: "€" },
      { texto: "Roteiro definido (dias)", atual: 4, alvo: 15 },
    ],
    habitos: [{ nome: "Noite de planejamento a dois", semana: [false, false, false, false, true, false, false] }],
    marcos: [
      { texto: "Datas escolhidas", feito: true },
      { texto: "Passagens compradas", feito: false },
    ],
  },
  {
    id: "m3",
    titulo: "Correr uma meia maratona",
    dimensao: "saude",
    dono: "a",
    horizonte: "anual",
    prazo: "2027-04-12",
    metrica: "Completar 21 km abaixo de 2h15",
    progresso: 55,
    consistencia: 71,
    intencao: "Quando o despertador tocar às 6h30 de terça, quinta e sábado, então visto a roupa de corrida antes de olhar o celular.",
    resultadosChave: [
      { texto: "Maior distância contínua", atual: 12, alvo: 21, unidade: "km" },
      { texto: "Treinos no trimestre", atual: 26, alvo: 36 },
    ],
    habitos: [{ nome: "Correr", semana: [false, true, false, true, false, true, false] }],
    marcos: [
      { texto: "10 km", feito: true },
      { texto: "15 km", feito: false },
      { texto: "Prova", feito: false },
    ],
  },
  {
    id: "m4",
    titulo: "Inglês nível C1",
    dimensao: "pessoal",
    dono: "a",
    horizonte: "anual",
    prazo: "2027-06-30",
    metrica: "Certificado C1 (Cambridge ou equivalente)",
    progresso: 40,
    consistencia: 64,
    intencao: "Depois do almoço, então faço 20 minutos de estudo antes de voltar ao trabalho.",
    resultadosChave: [
      { texto: "Horas de estudo", atual: 72, alvo: 180, unidade: "h" },
      { texto: "Simulados acima de 70%", atual: 1, alvo: 3 },
    ],
    habitos: [{ nome: "Estudar 20 min", semana: [true, true, false, true, true, false, false] }],
    marcos: [{ texto: "B2 consolidado", feito: true }, { texto: "Inscrição na prova", feito: false }],
  },
  {
    id: "m5",
    titulo: "Promoção a gestão",
    dimensao: "carreira",
    dono: "b",
    horizonte: "anual",
    prazo: "2027-12-31",
    metrica: "Assumir cargo de coordenação com aumento ≥ 15%",
    progresso: 30,
    consistencia: 80,
    intencao: "Toda segunda às 9h, então reviso com a liderança um avanço do meu plano de desenvolvimento.",
    resultadosChave: [
      { texto: "Projetos liderados", atual: 1, alvo: 3 },
      { texto: "Feedbacks 1:1 registrados", atual: 9, alvo: 24 },
    ],
    habitos: [{ nome: "1:1 com liderança", semana: [true, false, false, false, false, false, false] }],
    marcos: [{ texto: "Plano de desenvolvimento", feito: true }, { texto: "Curso de liderança", feito: false }],
  },
  {
    id: "m6",
    titulo: "Dormir 7h por noite",
    dimensao: "saude",
    dono: "b",
    horizonte: "trimestral",
    prazo: "2027-03-31",
    metrica: "Média semanal de sono ≥ 7h em 10 de 13 semanas",
    progresso: 62,
    consistencia: 58,
    intencao: "Quando der 23h, então o celular vai carregar fora do quarto.",
    resultadosChave: [{ texto: "Semanas com média ≥ 7h", atual: 5, alvo: 10 }],
    habitos: [{ nome: "Celular fora do quarto", semana: [true, true, false, true, false, false, true] }],
    marcos: [{ texto: "4 semanas seguidas", feito: true }],
  },
  {
    id: "m7",
    titulo: "Aprender cerâmica",
    dimensao: "pessoal",
    dono: "b",
    horizonte: "trimestral",
    prazo: "2027-03-31",
    metrica: "Concluir o módulo 1 e fazer 5 peças",
    progresso: 45,
    consistencia: 90,
    intencao: "Toda quarta às 19h, então vou à aula — sem marcar outro compromisso nesse horário.",
    resultadosChave: [{ texto: "Peças concluídas", atual: 2, alvo: 5 }],
    habitos: [{ nome: "Aula de cerâmica", semana: [false, false, true, false, false, false, false] }],
    marcos: [{ texto: "Primeira peça", feito: true }],
  },
];

export const conquistas = [
  { data: "2026-11-28", texto: "Reserva passou de 3 meses de custo de vida", dono: "casal" as Dono },
  { data: "2026-11-09", texto: "Primeira corrida de 12 km", dono: "a" as Dono },
  { data: "2026-10-20", texto: "Financiamento do carro abaixo de € 7.000", dono: "casal" as Dono },
  { data: "2026-10-02", texto: "Primeiro projeto liderado entregue", dono: "b" as Dono },
];

/** Satisfação (0–10) em cada dimensão, por trimestre. */
export const evolucaoDimensoes: Record<PessoaId, { tri: string; pessoal: number; saude: number; relacoes: number; carreira: number }[]> = {
  a: [
    { tri: "T1", pessoal: 5, saude: 5, relacoes: 8, carreira: 6 },
    { tri: "T2", pessoal: 6, saude: 6, relacoes: 8, carreira: 6 },
    { tri: "T3", pessoal: 6, saude: 7, relacoes: 7, carreira: 7 },
    { tri: "T4", pessoal: 7, saude: 7, relacoes: 8, carreira: 7 },
  ],
  b: [
    { tri: "T1", pessoal: 6, saude: 4, relacoes: 8, carreira: 5 },
    { tri: "T2", pessoal: 6, saude: 5, relacoes: 8, carreira: 6 },
    { tri: "T3", pessoal: 7, saude: 5, relacoes: 9, carreira: 6 },
    { tri: "T4", pessoal: 8, saude: 6, relacoes: 9, carreira: 7 },
  ],
};

/* ───────────────────────── Perfis ───────────────────────── */

export type Perfil = {
  resumo: string;
  bigFive: { traco: string; valor: number }[]; // percentil aproximado 0–100
  comportamento: { nome: string; valor: number }[]; // 0–100
  dinheiro: { nome: string; valor: number }[]; // 0–100
  risco: { tolerancia: number; capacidade: number; rotulo: string };
  pontosFortes: string[];
  atencao: string[];
  objetivos: string[];
  gastosMes: number;
  rendaMes: number;
};

export const perfis: Record<PessoaId, Perfil> = {
  a: {
    resumo: "Planeja bem e gosta de previsibilidade; tende a adiar decisões quando há muitas opções.",
    bigFive: [
      { traco: "Abertura", valor: 72 },
      { traco: "Conscienciosidade", valor: 78 },
      { traco: "Extroversão", valor: 41 },
      { traco: "Amabilidade", valor: 66 },
      { traco: "Estabilidade emocional", valor: 58 },
    ],
    comportamento: [
      { nome: "Autocontrole", valor: 74 },
      { nome: "Disciplina", valor: 70 },
      { nome: "Organização", valor: 82 },
      { nome: "Motivação", valor: 68 },
      { nome: "Orientação ao futuro", valor: 80 },
      { nome: "Baixa procrastinação", valor: 52 },
    ],
    dinheiro: [
      { nome: "Hábito de poupar", valor: 81 },
      { nome: "Consumo consciente", valor: 72 },
      { nome: "Conforto com dívidas", valor: 30 },
      { nome: "Planejamento", valor: 85 },
      { nome: "Experiência com investimentos", valor: 60 },
    ],
    risco: { tolerancia: 45, capacidade: 70, rotulo: "Moderado-conservador" },
    pontosFortes: ["Mantém o orçamento atualizado", "Aportes regulares desde março", "Metas bem definidas"],
    atencao: ["Adia decisões de investimento", "Gastos com restaurantes concentrados no fim de semana"],
    objetivos: ["Independência financeira até os 55", "Inglês C1", "Meia maratona"],
    gastosMes: 1940,
    rendaMes: 3200,
  },
  b: {
    resumo: "Busca crescimento e novas experiências; decide rápido e se motiva com desafios visíveis.",
    bigFive: [
      { traco: "Abertura", valor: 84 },
      { traco: "Conscienciosidade", valor: 55 },
      { traco: "Extroversão", valor: 73 },
      { traco: "Amabilidade", valor: 70 },
      { traco: "Estabilidade emocional", valor: 64 },
    ],
    comportamento: [
      { nome: "Autocontrole", valor: 58 },
      { nome: "Disciplina", valor: 61 },
      { nome: "Organização", valor: 54 },
      { nome: "Motivação", valor: 84 },
      { nome: "Orientação ao futuro", valor: 62 },
      { nome: "Baixa procrastinação", valor: 71 },
    ],
    dinheiro: [
      { nome: "Hábito de poupar", valor: 60 },
      { nome: "Consumo consciente", valor: 55 },
      { nome: "Conforto com dívidas", valor: 48 },
      { nome: "Planejamento", valor: 57 },
      { nome: "Experiência com investimentos", valor: 72 },
    ],
    risco: { tolerancia: 72, capacidade: 68, rotulo: "Moderado-arrojado" },
    pontosFortes: ["Toma decisões com rapidez", "Boa experiência com renda variável", "Alta consistência em hábitos com horário fixo"],
    atencao: ["Compras por impulso à noite", "Assinaturas pouco usadas"],
    objetivos: ["Cargo de gestão", "Dormir melhor", "Viagem ao Japão"],
    gastosMes: 2120,
    rendaMes: 2900,
  },
};

/* ───────────────────────── Análise comportamental ───────────────────────── */

export type Origem = "real" | "estimativa" | "sugestao";

export type Insight = {
  id: string;
  titulo: string;
  texto: string;
  base: string;
  origem: Origem;
  pessoa: Dono;
  efeito: "favorece" | "atencao";
};

export const insights: Insight[] = [
  {
    id: "i1",
    titulo: "Compras depois das 22h",
    texto: "41% das compras pessoais de B em novembro e dezembro foram feitas entre 22h e 1h, com valor médio 2,3× maior que as do dia.",
    base: "18 transações em Compras pessoais",
    origem: "real",
    pessoa: "b",
    efeito: "atencao",
  },
  {
    id: "i2",
    titulo: "Uma regra de 24h pode ajudar",
    texto: "Experimentar deixar no carrinho até o dia seguinte compras acima de € 50 feitas à noite. Avaliar o efeito em 4 semanas.",
    base: "Ligado ao padrão de compras noturnas",
    origem: "sugestao",
    pessoa: "b",
    efeito: "atencao",
  },
  {
    id: "i3",
    titulo: "Aporte automático funciona",
    texto: "Nos meses em que o aporte foi feito no dia do salário, a taxa de poupança foi 9 p.p. maior do que nos meses em que ficou para depois.",
    base: "12 meses de histórico",
    origem: "real",
    pessoa: "casal",
    efeito: "favorece",
  },
  {
    id: "i4",
    titulo: "Restaurantes sobem no fim de semana",
    texto: "68% do gasto com restaurantes acontece de sexta a domingo. É a categoria com maior desvio do orçamento há 3 meses.",
    base: "Categoria Restaurantes e lazer, set–dez",
    origem: "real",
    pessoa: "casal",
    efeito: "atencao",
  },
  {
    id: "i5",
    titulo: "Decisão de investimento parada há 7 semanas",
    texto: "O rebalanceamento da carteira está na lista desde novembro. Padrão comum quando há muitas opções: reduzir para duas alternativas e marcar uma data.",
    base: "Tarefa aberta em Planejamento",
    origem: "sugestao",
    pessoa: "a",
    efeito: "atencao",
  },
  {
    id: "i6",
    titulo: "Hábitos com horário fixo se mantêm",
    texto: "Hábitos com gatilho definido (dia e hora) tiveram 84% de execução; os sem gatilho, 47%.",
    base: "9 hábitos acompanhados",
    origem: "real",
    pessoa: "casal",
    efeito: "favorece",
  },
  {
    id: "i7",
    titulo: "€ 23/mês em assinaturas pouco usadas",
    texto: "Duas assinaturas não tiveram uso registrado nos últimos 60 dias.",
    base: "Estimativa a partir de uso informado",
    origem: "estimativa",
    pessoa: "b",
    efeito: "atencao",
  },
];

/** Gasto por categoria e pessoa (mês atual), usado no comparativo do casal. */
export const gastoPorPessoa = [
  { categoria: "Alimentação", a: 280, b: 432 },
  { categoria: "Restaurantes", a: 236, b: 176 },
  { categoria: "Compras", a: 96, b: 230 },
  { categoria: "Transporte", a: 140, b: 58 },
  { categoria: "Assinaturas", a: 31, b: 63 },
  { categoria: "Saúde", a: 45, b: 40 },
];

/* ───────────────────────── Ciclos de revisão ───────────────────────── */

export const ciclos = [
  {
    id: "semanal",
    nome: "Semanal",
    foco: "Hábitos, despesas e execução dos planos",
    duracao: "15 min",
    ultima: "2026-12-14",
    proxima: "2026-12-21",
    perguntas: [
      "Quais hábitos cumprimos esta semana?",
      "Algum gasto fugiu do combinado?",
      "O que vamos fazer diferente na próxima semana?",
    ],
  },
  {
    id: "mensal",
    nome: "Mensal",
    foco: "Orçamento, resultados financeiros e evolução das metas",
    duracao: "45 min",
    ultima: "2026-11-30",
    proxima: "2026-12-31",
    perguntas: [
      "Planejado × realizado por categoria",
      "Taxa de poupança e investimento do mês",
      "Quais metas avançaram e quais travaram?",
    ],
  },
  {
    id: "semestral",
    nome: "Semestral",
    foco: "Revisão dos perfis, prioridades e estratégias",
    duracao: "2 h",
    ultima: "2026-06-28",
    proxima: "2026-12-28",
    perguntas: [
      "Os perfis mudaram? Refazer questionários curtos",
      "As prioridades ainda são as mesmas?",
      "A estratégia de investimentos segue adequada?",
    ],
  },
  {
    id: "anual",
    nome: "Anual",
    foco: "Balanço completo e metas do próximo ano",
    duracao: "meio dia",
    ultima: "2025-12-27",
    proxima: "2026-12-27",
    perguntas: [
      "Balanço de patrimônio, renda e gastos do ano",
      "Balanço das 4 dimensões de cada um",
      "Até 2 metas principais por dimensão para o próximo ano",
    ],
  },
];

export const comparativoPeriodos = [
  { indicador: "Receita média mensal", anterior: 5820, atual: 6608, formato: "money" },
  { indicador: "Despesa média mensal", anterior: 4180, atual: 4383, formato: "money" },
  { indicador: "Taxa de poupança", anterior: 28.2, atual: 33.7, formato: "pct" },
  { indicador: "Patrimônio líquido", anterior: 116900, atual: 145530, formato: "money" },
  { indicador: "Metas concluídas", anterior: 3, atual: 5, formato: "num" },
  { indicador: "Consistência de hábitos", anterior: 61, atual: 74, formato: "pct" },
] as const;
