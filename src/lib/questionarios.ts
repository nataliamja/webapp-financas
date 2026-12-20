/**
 * Questionários do onboarding.
 * `validado: true` = instrumento reconhecido na literatura (aqui, em tradução livre, ainda não validada em português).
 * `validado: false` = questionário próprio do Kiwi, para autoconhecimento.
 */

export type Pergunta =
  | { id: string; tipo: "escala"; texto: string; min: number; max: number; rotulos: [string, string] }
  | { id: string; tipo: "numero"; texto: string; sufixo?: string }
  | { id: string; tipo: "opcoes"; texto: string; opcoes: string[]; multiplas?: number }
  | { id: string; tipo: "texto"; texto: string };

export type Etapa = {
  id: string;
  bloco: string;
  titulo: string;
  descricao: string;
  validado: boolean;
  fonte?: string;
  perguntas: Pergunta[];
};

const tipi = (id: string, texto: string): Pergunta => ({
  id,
  tipo: "escala",
  texto: `Eu me vejo como uma pessoa… ${texto}`,
  min: 1,
  max: 7,
  rotulos: ["Discordo totalmente", "Concordo totalmente"],
});

const likert = (id: string, texto: string): Pergunta => ({
  id,
  tipo: "escala",
  texto,
  min: 1,
  max: 5,
  rotulos: ["Nada a ver comigo", "Muito a ver comigo"],
});

const satisf = (id: string, texto: string): Pergunta => ({
  id,
  tipo: "escala",
  texto,
  min: 0,
  max: 10,
  rotulos: ["Nada satisfeito(a)", "Totalmente satisfeito(a)"],
});

export const etapas: Etapa[] = [
  {
    id: "bigfive",
    bloco: "Perfil comportamental",
    titulo: "Personalidade",
    descricao: "10 frases rápidas. Responda pensando em como você costuma ser, não em como gostaria de ser.",
    validado: true,
    fonte: "TIPI — Ten-Item Personality Inventory (Gosling, Rentfrow & Swann, 2003), modelo Big Five",
    perguntas: [
      tipi("t1", "extrovertida, entusiasmada"),
      tipi("t2", "crítica, briguenta"),
      tipi("t3", "confiável, autodisciplinada"),
      tipi("t4", "ansiosa, que se chateia fácil"),
      tipi("t5", "aberta a novas experiências, complexa"),
      tipi("t6", "reservada, quieta"),
      tipi("t7", "solidária, calorosa"),
      tipi("t8", "desorganizada, descuidada"),
      tipi("t9", "calma, emocionalmente estável"),
      tipi("t10", "convencional, pouco criativa"),
    ],
  },
  {
    id: "comportamento",
    bloco: "Perfil comportamental",
    titulo: "Hábitos e decisões",
    descricao: "Autocontrole, disciplina, organização, procrastinação, motivação e tomada de decisão.",
    validado: false,
    perguntas: [
      likert("c1", "Consigo resistir a tentações quando sei que não são boas para mim."),
      likert("c2", "Quando começo algo, costumo ir até o fim."),
      likert("c3", "Minhas coisas e compromissos costumam estar organizados."),
      likert("c4", "Costumo deixar tarefas importantes para a última hora."),
      likert("c5", "Penso mais no que vai acontecer daqui a anos do que no agora."),
      likert("c6", "Me motivo mais com objetivos que eu mesmo(a) escolhi."),
      likert("c7", "Antes de decidir algo importante, comparo opções com calma."),
      likert("c8", "Quando tenho opções demais, acabo não decidindo."),
    ],
  },
  {
    id: "dinheiro",
    bloco: "Perfil financeiro",
    titulo: "Relação com dinheiro",
    descricao: "Emoções, consumo, poupança, dívidas e planejamento.",
    validado: false,
    perguntas: [
      likert("d1", "Falar de dinheiro me deixa ansioso(a)."),
      likert("d2", "Às vezes compro coisas para me sentir melhor."),
      likert("d3", "Guardo dinheiro todo mês, mesmo que pouco."),
      likert("d4", "Fico tranquilo(a) parcelando compras ou tendo dívidas."),
      likert("d5", "Sei quanto gastei no último mês, mais ou menos."),
      {
        id: "d6",
        tipo: "opcoes",
        texto: "Qual a sua experiência com investimentos?",
        opcoes: ["Nenhuma", "Só poupança/conta remunerada", "Fundos ou renda fixa", "Ações, ETFs ou similares", "Experiente"],
      },
      {
        id: "d7",
        tipo: "opcoes",
        texto: "Se seus investimentos caíssem 20% em um mês, você…",
        opcoes: ["Venderia tudo", "Venderia uma parte", "Não faria nada", "Compraria mais"],
      },
      {
        id: "d8",
        tipo: "opcoes",
        texto: "Se perdesse a renda hoje, por quanto tempo conseguiria manter seus gastos?",
        opcoes: ["Menos de 1 mês", "1 a 3 meses", "3 a 6 meses", "Mais de 6 meses"],
      },
      {
        id: "d9",
        tipo: "escala",
        texto: "Entre segurança e crescimento, você prefere…",
        min: 1,
        max: 5,
        rotulos: ["Segurança", "Crescimento"],
      },
    ],
  },
  {
    id: "vida",
    bloco: "Perfil pessoal",
    titulo: "As quatro dimensões da vida",
    descricao: "Como você está hoje e o que quer mudar.",
    validado: false,
    perguntas: [
      satisf("v1", "Desenvolvimento pessoal — estudos, conhecimento, habilidades e hobbies"),
      satisf("v2", "Saúde e bem-estar — corpo, exercício, alimentação e saúde mental"),
      satisf("v3", "Relacionamentos e vida — casamento, família, amigos, experiências"),
      satisf("v4", "Carreira e prosperidade — trabalho, renda e crescimento"),
      {
        id: "v5",
        tipo: "opcoes",
        texto: "Quais duas dimensões são prioridade para você agora?",
        opcoes: ["Desenvolvimento pessoal", "Saúde e bem-estar", "Relacionamentos e vida", "Carreira e prosperidade"],
        multiplas: 2,
      },
      { id: "v6", tipo: "texto", texto: "O que você mais gostaria de mudar no próximo ano?" },
      { id: "v7", tipo: "texto", texto: "Qual é hoje a sua maior dificuldade para chegar lá?" },
    ],
  },
  {
    id: "diagnostico",
    bloco: "Diagnóstico financeiro",
    titulo: "Seus números",
    descricao: "Valores aproximados bastam. Dá para ajustar depois no módulo financeiro.",
    validado: false,
    perguntas: [
      { id: "f1", tipo: "numero", texto: "Renda líquida mensal", sufixo: "€" },
      { id: "f2", tipo: "numero", texto: "Gastos médios por mês (só seus)", sufixo: "€" },
      { id: "f3", tipo: "numero", texto: "Quantas contas bancárias você tem?" },
      { id: "f4", tipo: "numero", texto: "Soma dos limites dos seus cartões", sufixo: "€" },
      { id: "f5", tipo: "numero", texto: "Total de dívidas (empréstimos, parcelas, hipoteca — sua parte)", sufixo: "€" },
      { id: "f6", tipo: "numero", texto: "Total investido", sufixo: "€" },
      { id: "f7", tipo: "numero", texto: "Reserva financeira disponível", sufixo: "€" },
      {
        id: "f8",
        tipo: "opcoes",
        texto: "Quais seguros e previdência você tem?",
        opcoes: ["Saúde privado", "Vida", "Residência", "Plano de pensões", "Nenhum"],
        multiplas: 5,
      },
    ],
  },
];

/** Pontuação TIPI (1–7) por traço. R = item invertido. */
export function pontuarBigFive(r: Record<string, number>) {
  const inv = (v?: number) => (v ? 8 - v : NaN);
  const m = (a?: number, b?: number) => ((a ?? NaN) + (b ?? NaN)) / 2;
  return [
    { traco: "Extroversão", valor: m(r.t1, inv(r.t6)) },
    { traco: "Amabilidade", valor: m(inv(r.t2), r.t7) },
    { traco: "Conscienciosidade", valor: m(r.t3, inv(r.t8)) },
    { traco: "Estabilidade emocional", valor: m(inv(r.t4), r.t9) },
    { traco: "Abertura", valor: m(r.t5, inv(r.t10)) },
  ];
}
