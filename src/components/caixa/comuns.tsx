"use client";

import {
  ArrowLeftRight,
  Banknote,
  Briefcase,
  Building2,
  Bus,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Flame,
  Fuel,
  HeartPulse,
  Home,
  KeyRound,
  Lightbulb,
  PiggyBank,
  Plane,
  Repeat,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  Tag,
  Ticket,
  TrendingUp,
  Undo2,
  Utensils,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Portao } from "@/components/entrar";
import { Avatar, Progress, cx } from "@/components/ui";
import { contasCaixa, diaLocal, type FiltroConta, type SecaoCategorias, type TipoLancamento } from "@/lib/caixa";
import { definirQuem, useCaixa, type DadosCaixa } from "@/lib/caixa-store";
import { useSync } from "@/lib/caixa-sync";
import { pessoas, type Dono } from "@/lib/data";
import { money } from "@/lib/format";
import { Numero, useContagem } from "./numero";

export const euros = (centavos: number) => money(centavos / 100);

export const nomeConta = (c: FiltroConta) => (c === "tudo" ? "Tudo" : c === "casal" ? "Casa" : pessoas[c].nome);

const icones: Record<string, LucideIcon> = {
  Mercado: ShoppingCart,
  Restaurante: Utensils,
  Gasolina: Fuel,
  "Compras extras": ShoppingBag,
  Aluguel: KeyRound,
  Água: Droplet,
  Luz: Lightbulb,
  Calefação: Flame,
  Internet: Wifi,
  Condomínio: Building2,
  "Seguro apto": ShieldCheck,
  Assinaturas: Repeat,
  Outra: Repeat,
  Lazer: Ticket,
  Chino: Store,
  // Categorias antigas: seguem aqui para os lançamentos já anotados com elas.
  Moradia: Home,
  Alimentação: ShoppingCart,
  Transporte: Bus,
  Saúde: HeartPulse,
  "Restaurantes e lazer": Utensils,
  Viagens: Plane,
  "Compras pessoais": ShoppingBag,
  Salário: Banknote,
  Empresa: Briefcase,
  "Renda extra": TrendingUp,
  Reembolso: Undo2,
  Poupança: PiggyBank,
  "Reserva de emergência": PiggyBank,
  Investimentos: TrendingUp,
  Transferência: ArrowLeftRight,
};

export function IconeCategoria({ categoria, size = 18 }: { categoria: string; size?: number }) {
  const I = icones[categoria] ?? Tag;
  return <I size={size} strokeWidth={1.6} aria-hidden />;
}

const coresCategoria: Record<string, string> = {
  Mercado: "#3f9e4d",
  Restaurante: "#e39a2d",
  Gasolina: "#22a6b8",
  "Compras extras": "#b35be0",
  Aluguel: "#e2795b",
  Água: "#2f8fe0",
  Luz: "#c9a216",
  Calefação: "#e0532f",
  Internet: "#5b6cfa",
  Condomínio: "#a9744f",
  "Seguro apto": "#5a7d9a",
  Assinaturas: "#8b6cf0",
  Outra: "#8b6cf0",
  Lazer: "#d6549f",
  Chino: "#14a38b",
  Moradia: "#e2795b",
  Alimentação: "#5b7cfa",
  Transporte: "#22a6b8",
  Saúde: "#e5507a",
  "Restaurantes e lazer": "#e39a2d",
  Viagens: "#2f9be0",
  "Compras pessoais": "#b35be0",
  Salário: "#2fa860",
  Empresa: "#2fa860",
  "Renda extra": "#2fa860",
  Reembolso: "#2fa860",
  Poupança: "#7fa62a",
  "Reserva de emergência": "#7fa62a",
  Investimentos: "#7fa62a",
};

/** Provisório: a inicial na cor de cada marca, até chegarem os SVGs das logos. */
const coresAssinatura: Record<string, string> = {
  Spotify: "#1a9e49",
  Amazon: "#d9821a",
  Iberia: "#c8102e",
  "Revolut Pro": "#3f5bf0",
};

export const corCategoria = (categoria: string) => coresAssinatura[categoria] ?? coresCategoria[categoria] ?? "#6f6f7d";

/** Endereço do histórico de uma categoria só. */
export const historicoDe = (categoria: string) => `/historico?categoria=${encodeURIComponent(categoria)}`;

export function BolinhaCategoria({ categoria, size = 42 }: { categoria: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full text-white"
      style={{ width: size, height: size, background: corCategoria(categoria) }}
    >
      {coresAssinatura[categoria] ? (
        <span aria-hidden className="font-semibold" style={{ fontSize: size * 0.45 }}>
          {categoria[0]}
        </span>
      ) : (
        <IconeCategoria categoria={categoria} size={size * 0.48} />
      )}
    </span>
  );
}

type Tons = readonly [string, string];

/** Cada conta tem seu degradê: dá para saber onde se está sem ler. */
const tonsConta: Record<Exclude<FiltroConta, "a">, Tons> = {
  tudo: ["#5b4be0", "#3f9b4a"],
  casal: ["#c9862b", "#7f9a2a"],
  b: ["#7a4be8", "#c04a9c"],
};

/** Ao anotar, o fundo é sempre preto e a cor do valor diz o tipo. */
export const corTipo: Record<TipoLancamento, string> = {
  gasto: "text-down",
  entrada: "text-up",
  poupanca: "text-violet",
  transferencia: "text-ink",
};

const Degrade = ({ tons }: { tons: Tons }) => (
  <div aria-hidden className="degrade" style={{ "--tom-1": tons[0], "--tom-2": tons[1] } as CSSProperties} />
);

/** Os fundos das contas empilhados, trocando com transição suave. */
export const DegradesConta = ({ conta }: { conta: Dono }) =>
  contasCaixa.map((c) => (
    <div key={c} aria-hidden className={cx("transition-opacity duration-300", c !== conta && "opacity-0")}>
      <DegradeConta conta={c} />
    </div>
  ));

export const DegradeConta = ({ conta }: { conta: FiltroConta }) =>
  conta === "a" ? <div aria-hidden className="degrade-aco" /> : <Degrade tons={tonsConta[conta]} />;

/** Fundo das telas de anotar e editar: preto liso, cobrindo também o brilho do topo do app. */
export const FundoPreto = () => <div aria-hidden className="pointer-events-none absolute inset-0 -z-1 bg-black" />;

/** Valor com os centavos menores, para o olho ir direto no número. */
export function ValorGrande({ centavos, className }: { centavos: number; className?: string }) {
  const mostrado = useContagem(centavos);
  const [inteiro, resto] = euros(Math.abs(mostrado)).replace(/^€\s*/, "").split(",");
  return (
    <p className={cx("font-arredondada font-semibold tracking-tight whitespace-nowrap tabular-nums", className)}>
      {mostrado < 0 && "−"}
      {inteiro}
      <span className="text-[0.5em] opacity-70">,{resto} €</span>
    </p>
  );
}

/** Explica a diferença entre "entrou − gastou" e o que sobrou, quando se olha uma conta só. */
export function Transferido({ centavos, className }: { centavos: number; className?: string }) {
  if (centavos === 0) return null;
  return (
    <p className={cx("text-ink/80 tabular-nums", className)}>
      {centavos > 0 ? "Recebeu" : "Enviou"} <Numero valor={Math.abs(centavos)} formato={euros} /> {centavos > 0 ? "de" : "para"} outra conta
    </p>
  );
}

/** Barras finas dos cartões pequenos. Só o item em destaque fica com a cor cheia. */
export function Barrinhas({ itens, cor }: { itens: { rotulo: string; centavos: number; destaque: boolean; nome: string }[]; cor: string }) {
  const max = Math.max(1, ...itens.map((i) => i.centavos));
  return (
    <ul className="mt-4 flex justify-between">
      {itens.map((i) => (
        <li key={i.nome} className="flex flex-1 flex-col items-center gap-1.5">
          <span className="sr-only">{`${i.nome}: ${euros(i.centavos)}`}</span>
          <span aria-hidden className="flex h-14 w-1.5 items-end rounded-full bg-white/[0.07]">
            <span
              className="w-full rounded-full"
              style={{ height: `${Math.max(7, (i.centavos / max) * 100)}%`, background: i.centavos ? cor : "#6f6f7d", opacity: i.destaque ? 1 : 0.5 }}
            />
          </span>
          <span aria-hidden className={cx("text-[11px]", i.destaque ? "font-semibold text-ink" : "text-muted")}>
            {i.rotulo}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Botão redondo de vidro: fechar, voltar e as setas do Histórico. */
export const botaoVidro = "vidro-camada vidro-botao grid size-11 place-items-center text-ink transition-[filter] hover:brightness-125";

export const porcentoDaMeta = (gasto: number, meta: number) => Math.round((gasto / meta) * 100);

/** Verde (a cor padrão), amarelo perto do limite e vermelho ao passar. Bater a meta exata (conta fixa) segue verde. */
export function corDaMeta(gasto: number, meta: number) {
  const parte = gasto / meta;
  return parte > 1 ? "var(--color-down)" : parte >= 0.9 && parte < 1 ? "var(--color-warn)" : undefined;
}

export function BarraMeta({ gasto, meta, className }: { gasto: number; meta: number; className?: string }) {
  return <Progress value={(gasto / meta) * 100} color={corDaMeta(gasto, meta)} className={className} />;
}

export function Passador({
  titulo,
  anterior,
  proximo,
  onPasso,
  vidro,
}: {
  titulo: string;
  anterior: string;
  proximo: string;
  onPasso: (n: number) => void;
  vidro?: boolean;
}) {
  const botao = vidro ? botaoVidro : "grid size-11 place-items-center rounded-full bg-white/[0.09] text-ink hover:bg-white/[0.16]";
  return (
    <div className="mb-4 flex items-center justify-between">
      <button onClick={() => onPasso(-1)} className={botao} aria-label={anterior}>
        <ChevronLeft size={20} />
      </button>
      <h2 className="text-[17px] font-semibold first-letter:uppercase">{titulo}</h2>
      <button onClick={() => onPasso(1)} className={botao} aria-label={proximo}>
        <ChevronRight size={20} />
      </button>
    </div>
  );
}

/** Botões lado a lado, com área de toque confortável para o celular. */
export function Segmentos<T extends string>({
  rotulo,
  valor,
  opcoes,
  onChange,
  vidro,
}: {
  rotulo: string;
  valor: T;
  opcoes: { v: T; l: string }[];
  onChange: (v: T) => void;
  /** Efeito de vidro, usado no Histórico e nas telas de anotar e editar. */
  vidro?: boolean;
}) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      className={cx("flex rounded-full p-1", vidro ? "vidro-camada [corner-shape:round]" : "bg-white/[0.09]")}
    >
      {opcoes.map((o) => (
        <button
          key={o.v}
          type="button"
          aria-pressed={valor === o.v}
          onClick={() => onChange(o.v)}
          className={cx(
            "min-h-11 min-w-0 flex-1 truncate rounded-full px-1.5 text-sm transition-colors",
            valor === o.v ? cx("font-semibold text-ink", vidro ? "vidro-camada vidro-botao" : "bg-white/20") : "text-ink/70 hover:text-ink",
          )}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

/** `comTudo` só nas métricas: no dia a dia, "Tudo" ao lado de "Casa" confunde. */
export function FiltroContas({ valor, onChange, vidro, comTudo }: { valor: FiltroConta; onChange: (c: FiltroConta) => void; vidro?: boolean; comTudo?: boolean }) {
  const contas: FiltroConta[] = comTudo ? [...contasCaixa, "tudo"] : contasCaixa;
  return <Segmentos vidro={vidro} rotulo="Conta" valor={valor} onChange={onChange} opcoes={contas.map((v) => ({ v, l: nomeConta(v) }))} />;
}

export function Rotulo({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-sm text-muted">{children}</p>;
}

/** Botão grande com ícone em cima e nome embaixo: categorias e, ao guardar, para quem. */
export const botaoOpcao =
  "flex min-h-24 touch-manipulation flex-col items-center justify-center gap-1.5 rounded-3xl border px-1 text-center text-xs leading-tight transition-colors active:border-kiwi active:bg-kiwi/15";

export function BotoesCategoria({
  secoes,
  escolhida,
  onEscolher,
}: {
  secoes: readonly SecaoCategorias[];
  escolhida?: string;
  onEscolher: (categoria: string) => void;
}) {
  return secoes.map((s) => (
    <div key={s.titulo}>
      {secoes.length > 1 && <Rotulo>{s.titulo}</Rotulo>}
      <div role="group" aria-label={s.titulo} className={cx("grid gap-2", s.categorias.length > 4 ? "grid-cols-3" : "grid-cols-2")}>
        {s.categorias.map((c, i) => (
          <button
            key={c}
            type="button"
            aria-pressed={escolhida === undefined ? undefined : escolhida === c}
            onClick={() => onEscolher(c)}
            className={cx(
              botaoOpcao,
              // Sozinha na última linha de três colunas: ocupa a linha toda, mais baixa.
              s.categorias.length > 4 && i % 3 === 0 && i === s.categorias.length - 1 && "col-span-3 min-h-16! flex-row! gap-3! text-sm!",
              escolhida === c ? "border-kiwi bg-kiwi/15 text-ink" : "border-transparent bg-white/[0.07] text-ink/85",
            )}
          >
            <BolinhaCategoria categoria={c} size={44} />
            {c}
          </button>
        ))}
      </div>
    </div>
  ));
}

export function EscolherDia({ data, onChange }: { data: string; onChange: (d: string) => void }) {
  return (
    <div className="flex">
      <input
        type="date"
        required
        aria-label="Data"
        value={data}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="min-h-11 min-w-0 flex-1 rounded-full border border-transparent bg-white/[0.07] px-4 text-base outline-none focus:border-kiwi"
      />
    </div>
  );
}

/** "Hoje, 31 de dezembro"; o ano só aparece quando não é o atual. */
function diaPorExtenso(data: string) {
  const hoje = diaLocal();
  const texto = new Date(`${data}T12:00:00`).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: data.slice(0, 4) === hoje.slice(0, 4) ? undefined : "numeric",
  });
  return data === hoje ? `Hoje, ${texto}` : data === diaLocal(-1) ? `Ontem, ${texto}` : texto;
}

/** A data como uma linha de texto embaixo do valor. O campo de verdade fica invisível por cima, para tocar e trocar. */
export function DiaDoValor({ data, onChange }: { data: string; onChange: (d: string) => void }) {
  return (
    <label className="relative mx-auto flex min-h-11 w-fit items-center rounded-full px-4 text-[15px] has-focus-visible:outline-2 has-focus-visible:outline-white/60">
      <span aria-hidden>{diaPorExtenso(data)}</span>
      <input
        type="date"
        required
        aria-label="Data"
        value={data}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        // No computador, clicar no texto do campo não abre o calendário sozinho.
        onClick={(e) => {
          try {
            e.currentTarget.showPicker();
          } catch {}
        }}
        className="absolute inset-0 size-full cursor-pointer text-base opacity-0"
      />
    </label>
  );
}

function EscolherQuem() {
  return (
    <div className="cartao mx-auto mt-6 max-w-md p-6 text-center">
      <DegradeConta conta="tudo" />
      <h1 className="text-2xl font-medium tracking-tight">Quem usa este aparelho?</h1>
      <p className="mt-2 text-sm text-muted">Assim cada lançamento já sai no nome certo. Dá para mudar depois em Ajustes.</p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        {(["a", "b"] as const).map((p) => (
          <button
            key={p}
            onClick={() => definirQuem(p)}
            className="flex min-h-28 flex-col items-center justify-center gap-3 rounded-3xl bg-white/[0.07] hover:bg-white/[0.12]"
          >
            <Avatar dono={p as Dono} size={36} />
            {pessoas[p].nome}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Pede login (se houver banco), espera os dados e entrega o livro caixa com quem está usando. */
export function ComCaixa({ children }: { children: (dados: DadosCaixa & { quem: "a" | "b" }) => ReactNode }) {
  const dados = useCaixa();
  const sync = useSync();
  return (
    <Portao>
      {(conta) => {
        // No primeiro acesso, espera baixar para não mostrar um caixa vazio.
        const baixando = conta.fase === "dentro" && !dados?.fila && sync !== "erro";
        if (!dados || baixando) return <div className="cartao h-56 animate-pulse" aria-label="Carregando" />;
        const quem = conta.fase === "dentro" ? conta.pessoa : dados.quem;
        if (!quem) return <EscolherQuem />;
        return children({ ...dados, quem });
      }}
    </Portao>
  );
}
