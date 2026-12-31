"use client";

import { useState } from "react";
import { cx } from "@/components/ui";
import { daConta, diaLocal, gastosPorCategoria, mesDe, nomeMes, ordenar, resumir, somarMes, type FiltroConta, type Lancamento } from "@/lib/caixa";
import { filtrar, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { Bolhas } from "./bolhas";
import { BolinhaCategoria, ComCaixa, DegradeConta, FiltroContas, Passador, ValorGrande, corTipo, euros } from "./comuns";
import { DicaApagar, Linha, nomeDia } from "./linha";
import { Numero } from "./numero";

const diasSemana = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];
/** Mais que isto não cabe na largura de um dia no celular; o resto vira "+2". */
const ICONES_POR_DIA = 2;

const somar = (ls: Lancamento[]) => ls.reduce((s, l) => s + l.centavos, 0);

function Dia({
  data,
  gastos,
  conta,
  hoje,
  escolhido,
  onEscolher,
}: {
  data: string;
  gastos: Lancamento[];
  conta: FiltroConta;
  hoje: string;
  escolhido: boolean;
  onEscolher: () => void;
}) {
  const numero = Number(data.slice(8));
  // Um ícone por categoria, começando pela que mais pesou no dia.
  const categorias = gastosPorCategoria(gastos, conta).map((c) => c.categoria);
  const sobram = categorias.length - ICONES_POR_DIA;
  return (
    <button
      onClick={onEscolher}
      aria-pressed={escolhido}
      aria-current={data === hoje ? "date" : undefined}
      aria-label={`${numero} de ${nomeMes(mesDe(data), false)}: ${gastos.length ? `gastou ${euros(somar(gastos))} em ${categorias.join(", ")}` : "nenhum gasto"}`}
      className={cx("flex h-19 w-full flex-col items-center gap-1 rounded-2xl pt-1.5", escolhido ? "bg-white/[0.12]" : "hover:bg-white/[0.05]")}
    >
      <span
        className={cx(
          "grid size-6 place-items-center rounded-full text-[13px] tabular-nums",
          data === hoje ? "bg-ink font-semibold text-bg" : gastos.length ? "font-medium" : "text-muted",
        )}
      >
        {numero}
      </span>
      <span className="flex -space-x-2">
        {categorias.slice(0, ICONES_POR_DIA).map((c, i) => (
          <span key={c} className={cx("rounded-full", i === 0 && "relative z-1", i === 0 && categorias.length > 1 && "ring-2 ring-[#1a1c20]")}>
            <BolinhaCategoria categoria={c} size={24} />
          </span>
        ))}
      </span>
      {sobram > 0 && <span className="text-[11px] leading-none text-muted">+{sobram}</span>}
    </button>
  );
}

function Mes({ dados }: { dados: DadosCaixa }) {
  const { contaUnica: conta, mes: escolhido } = useFiltro();
  const hoje = diaLocal();
  const atual = mesDe(hoje);
  const mes = escolhido ?? atual;
  const [tocado, setTocado] = useState<string | null>(null);
  // Abre em hoje; ao mudar de mês, espera um toque.
  const dia = tocado && mesDe(tocado) === mes ? tocado : mes === atual ? hoje : null;

  const doMes = dados.lancamentos.filter((l) => mesDe(l.data) === mes);
  const total = resumir(doMes, conta);
  const gastos = ordenar(doMes.filter((l) => l.tipo === "gasto" && daConta(l, conta)));
  const doDia = gastos.filter((l) => l.data === dia);

  const [ano, m] = mes.split("-").map(Number);
  const vazios = (new Date(ano, m - 1, 1).getDay() + 6) % 7;
  const dias = Array.from({ length: new Date(ano, m, 0).getDate() }, (_, i) => `${mes}-${String(i + 1).padStart(2, "0")}`);

  return (
    <div className="mx-auto max-w-lg">
      <DegradeConta conta={conta} />
      <h1 className="sr-only">Calendário de gastos</h1>
      <Passador
        vidro
        titulo={nomeMes(mes)}
        anterior="Mês anterior"
        proximo="Próximo mês"
        onPasso={(n) => {
          const novo = somarMes(mes, n);
          filtrar({ mes: novo === atual ? null : novo });
        }}
      />
      <FiltroContas vidro valor={conta} onChange={(c) => filtrar({ conta: c })} />

      <dl className="cartao mt-5 grid grid-cols-2 divide-x divide-line py-4 text-center">
        <div className="min-w-0 px-2">
          <dt className="text-[13px] text-muted">Gastos totais</dt>
          <dd className={corTipo.gasto}>
            <ValorGrande centavos={total.gastou} className="mt-1 text-2xl" />
          </dd>
        </div>
        <div className="min-w-0 px-2">
          <dt className="text-[13px] text-muted">Entradas totais</dt>
          <dd className={corTipo.entrada}>
            <ValorGrande centavos={total.entrou} className="mt-1 text-2xl" />
          </dd>
        </div>
      </dl>

      <Bolhas conta={conta} categorias={gastosPorCategoria(gastos, conta)} />

      <div className="cartao mt-6 px-1.5 pt-4 pb-2">
        <div aria-hidden className="mb-2 grid grid-cols-7 text-center text-xs text-muted">
          {diasSemana.map((d) => (
            <span key={d}>{d[0].toUpperCase()}</span>
          ))}
        </div>
        <ul className="grid grid-cols-7 gap-y-1">
          {dias.map((d, i) => (
            <li key={d} style={i === 0 ? { gridColumnStart: vazios + 1 } : undefined}>
              <Dia
                data={d}
                gastos={gastos.filter((l) => l.data === d)}
                conta={conta}
                hoje={hoje}
                escolhido={d === dia}
                onEscolher={() => setTocado(d)}
              />
            </li>
          ))}
        </ul>
      </div>

      {dia ? (
        <section className="mt-6">
          <h2 className="mb-2 flex justify-between px-4 text-sm text-muted">
            {nomeDia(dia)}
            {doDia.length > 0 && (
              <span className="tabular-nums">
                <Numero valor={somar(doDia)} formato={euros} />
              </span>
            )}
          </h2>
          {doDia.length === 0 ? (
            <p className="cartao px-6 py-8 text-center text-sm text-muted">Nenhum gasto neste dia.</p>
          ) : (
            <>
              <ul className="cartao overflow-hidden">
                {doDia.map((l) => (
                  <Linha key={l.id} l={l} conta={conta} />
                ))}
              </ul>
              <DicaApagar />
            </>
          )}
        </section>
      ) : (
        <p className="mt-6 text-center text-sm text-muted">
          {gastos.length ? "Toque num dia para ver os gastos." : "Nenhum gasto neste mês."}
        </p>
      )}
    </div>
  );
}

export const Calendario = () => <ComCaixa>{(dados) => <Mes dados={dados} />}</ComCaixa>;
