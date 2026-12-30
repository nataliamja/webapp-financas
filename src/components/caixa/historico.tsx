"use client";

import { cx } from "@/components/ui";
import { daConta, diaLocal, mesDe, nomeMes, ordenar, resumir, somarMes } from "@/lib/caixa";
import { filtrar, useFiltro, type DadosCaixa } from "@/lib/caixa-store";
import { ComCaixa, DegradeConta, FiltroContas, Passador, Transferido, euros } from "./comuns";
import { DicaApagar, Linha, nomeDia } from "./linha";

function Mes({ dados }: { dados: DadosCaixa }) {
  const { conta, mes: escolhido } = useFiltro();
  const atual = mesDe(diaLocal());
  const mes = escolhido ?? atual;
  const lista = ordenar(dados.lancamentos.filter((l) => mesDe(l.data) === mes && daConta(l, conta)));
  const dias = [...new Set(lista.map((l) => l.data))];
  const r = resumir(lista, conta);

  return (
    <div className="mx-auto max-w-lg">
      <DegradeConta conta={conta} />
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

      <dl className="mt-6 grid grid-cols-3 text-center">
        {[
          { l: "Entrou", v: r.entrou },
          { l: "Gastou", v: r.gastou },
          { l: r.sobrou < 0 ? "Faltou" : "Sobrou", v: Math.abs(r.sobrou) },
        ].map((x) => (
          <div key={x.l} className="min-w-0">
            <dt className="text-[13px] text-ink/75">{x.l}</dt>
            <dd className={cx("truncate text-[17px] font-semibold tabular-nums", x.l === "Faltou" && "text-down")}>{euros(x.v)}</dd>
          </div>
        ))}
      </dl>
      <Transferido centavos={r.transferido} className="mt-2 text-center text-[13px]" />

      {lista.length === 0 ? (
        <p className="cartao mt-6 px-6 py-10 text-center text-sm text-muted">Nada anotado neste mês.</p>
      ) : (
        <div className="mt-6 space-y-5">
          {dias.map((d) => (
            <section key={d}>
              <h2 className="mb-2 px-4 text-sm text-muted">{nomeDia(d)}</h2>
              <ul className="cartao overflow-hidden">
                {lista
                  .filter((l) => l.data === d)
                  .map((l) => (
                    <Linha key={l.id} l={l} conta={conta} />
                  ))}
              </ul>
            </section>
          ))}
          <DicaApagar />
        </div>
      )}
    </div>
  );
}

export const Historico = () => <ComCaixa>{(dados) => <Mes dados={dados} />}</ComCaixa>;
