"use client";

import { useState } from "react";
import { Repeat, Zap } from "lucide-react";
import { Avatar, Badge, Table, cx } from "./ui";
import { cartoes, contas, nomeDono, type Transacao } from "@/lib/data";
import { date, money } from "@/lib/format";

const tipoInfo: Record<Transacao["tipo"], { label: string; color: string }> = {
  receita: { label: "Receita", color: "#4ade80" },
  despesa: { label: "Despesa", color: "#f87171" },
  pagamento_fatura: { label: "Pagamento de fatura", color: "#9a9aa8" },
  transferencia: { label: "Transferência", color: "#8b7cf6" },
};

const meioNome = (id: string) => {
  const c = contas.find((x) => x.id === id);
  if (c) return `${c.instituicao} · ${c.nome}`;
  const k = cartoes.find((x) => x.id === id);
  return k ? `Cartão ${k.instituicao}` : id;
};

function Filtro<T extends string>({ value, options, onChange }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex max-w-full overflow-x-auto rounded-xl border border-line bg-white/[0.02] p-1 text-sm whitespace-nowrap">
      {options.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          className={cx("rounded-lg px-3 py-1.5 transition-colors", value === o.v ? "bg-violet/20 text-ink" : "text-muted hover:text-ink")}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function TransacoesTable({ data }: { data: Transacao[] }) {
  const [pessoa, setPessoa] = useState<"todos" | "a" | "b">("todos");
  const [escopo, setEscopo] = useState<"todos" | "individual" | "compartilhado">("todos");
  const [tipo, setTipo] = useState<"todos" | "receita" | "despesa" | "movimento">("todos");

  const rows = data.filter(
    (t) =>
      (pessoa === "todos" || t.pessoa === pessoa) &&
      (escopo === "todos" || t.escopo === escopo) &&
      (tipo === "todos" ||
        (tipo === "movimento" ? t.tipo === "pagamento_fatura" || t.tipo === "transferencia" : t.tipo === tipo)),
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <Filtro
          value={pessoa}
          onChange={setPessoa}
          options={[
            { v: "todos", l: "Os dois" },
            { v: "a", l: nomeDono("a") },
            { v: "b", l: nomeDono("b") },
          ]}
        />
        <Filtro
          value={escopo}
          onChange={setEscopo}
          options={[
            { v: "todos", l: "Tudo" },
            { v: "compartilhado", l: "Compartilhado" },
            { v: "individual", l: "Individual" },
          ]}
        />
        <Filtro
          value={tipo}
          onChange={setTipo}
          options={[
            { v: "todos", l: "Todos os tipos" },
            { v: "receita", l: "Receitas" },
            { v: "despesa", l: "Despesas" },
            { v: "movimento", l: "Movimentações" },
          ]}
        />
      </div>

      <Table head={["Data", "Descrição", "Categoria", "Quem", "Tipo", "Meio", "Valor"]}>
        {rows.map((t) => {
          const info = tipoInfo[t.tipo];
          const neutro = t.tipo === "pagamento_fatura" || t.tipo === "transferencia";
          return (
            <tr key={t.id} className="hover:bg-white/[0.02]">
              <td className="px-4 py-3 text-muted">{date(t.data)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  {t.descricao}
                  {t.recorrente && <Repeat size={13} className="text-muted" aria-label="Recorrente" />}
                  {t.extraordinaria && <Zap size={13} className="text-warn" aria-label="Extraordinária" />}
                  {t.parcela && <Badge>{t.parcela}</Badge>}
                </div>
              </td>
              <td className="px-4 py-3 text-muted">{t.categoria}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <Avatar dono={t.pessoa} size={20} />
                  <span className="text-xs text-muted">{t.escopo === "compartilhado" ? "Compartilhado" : "Individual"}</span>
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge color={info.color}>{info.label}</Badge>
              </td>
              <td className="px-4 py-3 text-xs text-muted">{meioNome(t.meio)}</td>
              <td
                className={cx(
                  "px-4 py-3 text-right font-medium tabular-nums",
                  t.tipo === "receita" ? "text-up" : neutro ? "text-muted" : "text-ink",
                )}
              >
                {t.tipo === "receita" ? "+ " : t.tipo === "despesa" ? "− " : ""}
                {money(t.valor)}
              </td>
            </tr>
          );
        })}
      </Table>
      <p className="mt-3 flex flex-wrap gap-4 text-xs text-faint">
        <span className="flex items-center gap-1">
          <Repeat size={12} /> recorrente
        </span>
        <span className="flex items-center gap-1">
          <Zap size={12} /> extraordinária
        </span>
        <span>Valores em cinza não entram no resultado do mês (só movem dinheiro entre contas e cartões).</span>
      </p>
    </>
  );
}
