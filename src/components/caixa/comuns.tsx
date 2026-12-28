"use client";

import {
  ArrowLeftRight,
  Banknote,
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
  ShoppingBag,
  ShoppingCart,
  Tag,
  Ticket,
  TrendingUp,
  Undo2,
  Utensils,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Avatar, cx } from "@/components/ui";
import { diaLocal, type FiltroConta, type SecaoCategorias, type TipoLancamento } from "@/lib/caixa";
import { definirQuem, useCaixa, type DadosCaixa } from "@/lib/caixa-store";
import { pessoas, type Dono } from "@/lib/data";
import { money } from "@/lib/format";

export const euros = (centavos: number) => money(centavos / 100);

export const nomeConta = (c: FiltroConta) => (c === "tudo" ? "Tudo" : c === "casal" ? "Geral" : pessoas[c].nome);

const icones: Record<string, LucideIcon> = {
  Comida: ShoppingCart,
  Restaurante: Utensils,
  Gasolina: Fuel,
  "Compras extras": ShoppingBag,
  Aluguel: KeyRound,
  Água: Droplet,
  Luz: Lightbulb,
  Calefação: Flame,
  Internet: Wifi,
  Lazer: Ticket,
  // Categorias antigas: seguem aqui para os lançamentos já anotados com elas.
  Moradia: Home,
  Alimentação: ShoppingCart,
  Transporte: Bus,
  Saúde: HeartPulse,
  Assinaturas: Repeat,
  "Restaurantes e lazer": Utensils,
  Viagens: Plane,
  "Compras pessoais": ShoppingBag,
  Salário: Banknote,
  "Renda extra": TrendingUp,
  Reembolso: Undo2,
  "Reserva de emergência": PiggyBank,
  Investimentos: TrendingUp,
  Transferência: ArrowLeftRight,
};

export function IconeCategoria({ categoria, size = 18 }: { categoria: string; size?: number }) {
  const I = icones[categoria] ?? Tag;
  return <I size={size} strokeWidth={1.6} aria-hidden />;
}

const coresCategoria: Record<string, string> = {
  Comida: "#3f9e4d",
  Restaurante: "#e39a2d",
  Gasolina: "#22a6b8",
  "Compras extras": "#b35be0",
  Aluguel: "#e2795b",
  Água: "#2f8fe0",
  Luz: "#c9a216",
  Calefação: "#e0532f",
  Internet: "#5b6cfa",
  Lazer: "#d6549f",
  Moradia: "#e2795b",
  Alimentação: "#5b7cfa",
  Transporte: "#22a6b8",
  Saúde: "#e5507a",
  Assinaturas: "#8b6cf0",
  "Restaurantes e lazer": "#e39a2d",
  Viagens: "#2f9be0",
  "Compras pessoais": "#b35be0",
  Salário: "#2fa860",
  "Renda extra": "#2fa860",
  Reembolso: "#2fa860",
  "Reserva de emergência": "#7fa62a",
  Investimentos: "#7fa62a",
};

export function BolinhaCategoria({ categoria, size = 42 }: { categoria: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full text-white"
      style={{ width: size, height: size, background: coresCategoria[categoria] ?? "#6f6f7d" }}
    >
      <IconeCategoria categoria={categoria} size={size * 0.48} />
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

export const tonsTipo: Record<TipoLancamento, Tons> = {
  gasto: ["#d8483f", "#a63a7c"],
  entrada: ["#2c9a55", "#0f8a86"],
  poupanca: ["#b98a24", "#6f9a2a"],
  transferencia: ["#5b4be0", "#8a4bd0"],
};

export const Degrade = ({ tons }: { tons: Tons }) => (
  <div aria-hidden className="degrade" style={{ "--tom-1": tons[0], "--tom-2": tons[1] } as CSSProperties} />
);

/** Os quatro fundos empilhados, trocando com transição suave. */
export const DegradesConta = ({ conta }: { conta: FiltroConta }) =>
  opcoesFiltro.map((c) => (
    <div key={c} aria-hidden className={cx("transition-opacity duration-300", c !== conta && "opacity-0")}>
      <DegradeConta conta={c} />
    </div>
  ));

export const DegradeConta = ({ conta }: { conta: FiltroConta }) =>
  conta === "a" ? <div aria-hidden className="degrade-aco" /> : <Degrade tons={tonsConta[conta]} />;

/** Valor com os centavos menores, para o olho ir direto no número. */
export function ValorGrande({ centavos, className }: { centavos: number; className?: string }) {
  const [inteiro, resto] = euros(Math.abs(centavos)).replace(/^€\s*/, "").split(",");
  return (
    <p className={cx("font-semibold tracking-tight whitespace-nowrap tabular-nums", className)}>
      {centavos < 0 && "−"}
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
      {centavos > 0 ? "Recebeu" : "Enviou"} {euros(Math.abs(centavos))} em transferências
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

export function Passador({ titulo, anterior, proximo, onPasso }: { titulo: string; anterior: string; proximo: string; onPasso: (n: number) => void }) {
  const botao = "grid size-11 place-items-center rounded-full bg-white/[0.09] text-ink hover:bg-white/[0.16]";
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
}: {
  rotulo: string;
  valor: T;
  opcoes: { v: T; l: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={rotulo} className="flex rounded-full bg-white/[0.09] p-1">
      {opcoes.map((o) => (
        <button
          key={o.v}
          type="button"
          aria-pressed={valor === o.v}
          onClick={() => onChange(o.v)}
          className={cx(
            "min-h-11 min-w-0 flex-1 truncate rounded-full px-1.5 text-sm transition-colors",
            valor === o.v ? "bg-white/20 font-semibold text-ink" : "text-ink/70 hover:text-ink",
          )}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export const opcoesFiltro: FiltroConta[] = ["tudo", "casal", "a", "b"];

export function FiltroContas({ valor, onChange }: { valor: FiltroConta; onChange: (c: FiltroConta) => void }) {
  return <Segmentos rotulo="Conta" valor={valor} onChange={onChange} opcoes={opcoesFiltro.map((v) => ({ v, l: nomeConta(v) }))} />;
}

export function Rotulo({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-sm text-muted">{children}</p>;
}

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
        {s.categorias.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={escolhida === undefined ? undefined : escolhida === c}
            onClick={() => onEscolher(c)}
            className={cx(
              "flex min-h-24 touch-manipulation flex-col items-center justify-center gap-1.5 rounded-3xl border px-1 text-center text-xs leading-tight transition-colors active:border-kiwi active:bg-kiwi/15",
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
    <div role="group" aria-label="Quando" className="flex gap-2">
      {[
        { v: diaLocal(), l: "Hoje" },
        { v: diaLocal(-1), l: "Ontem" },
      ].map((o) => (
        <button
          key={o.v}
          type="button"
          aria-pressed={data === o.v}
          onClick={() => onChange(o.v)}
          className={cx(
            "min-h-11 rounded-full border px-4 text-sm",
            data === o.v ? "border-kiwi bg-kiwi/15" : "border-transparent bg-white/[0.07] text-ink/75",
          )}
        >
          {o.l}
        </button>
      ))}
      <input
        type="date"
        required
        aria-label="Outra data"
        value={data}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="min-h-11 min-w-0 flex-1 rounded-full border border-transparent bg-white/[0.07] px-4 text-base outline-none focus:border-kiwi"
      />
    </div>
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

/** Espera o navegador carregar os dados e, no primeiro uso, pergunta de quem é o aparelho. */
export function ComCaixa({ children }: { children: (dados: DadosCaixa & { quem: "a" | "b" }) => ReactNode }) {
  const dados = useCaixa();
  if (!dados) return <div className="cartao h-56 animate-pulse" aria-label="Carregando" />;
  const { quem } = dados;
  if (!quem) return <EscolherQuem />;
  return children({ ...dados, quem });
}
