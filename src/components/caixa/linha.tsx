"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { cx } from "@/components/ui";
import { diaLocal, movimento, type FiltroConta, type Lancamento } from "@/lib/caixa";
import { apagarLancamento } from "@/lib/caixa-store";
import { date } from "@/lib/format";
import { BolinhaCategoria, euros, nomeConta } from "./comuns";
import { FotoPessoa } from "./perfil-foto";
import { Numero } from "./numero";

export function nomeDia(data: string) {
  if (data === diaLocal()) return "Hoje";
  if (data === diaLocal(-1)) return "Ontem";
  return date(data);
}

/** Tocar edita; arrastar para o lado revela Apagar. */
export function Linha({ l, conta, comData }: { l: Lancamento; conta: FiltroConta; comData?: boolean }) {
  const transf = l.tipo === "transferencia";
  const mov = movimento(l);
  // Numa conta só, o que passa de uma para outra entra ou sai; olhando tudo, é neutro.
  const sinal =
    l.tipo === "entrada" || mov?.para === conta ? "+ " : l.tipo === "gasto" || mov?.de === conta ? "− " : "";
  const onde = mov ? `${nomeConta(mov.de)} → ${nomeConta(mov.para)}` : nomeConta(l.conta);
  const titulo = l.descricao || l.categoria;
  const apagar = () => {
    if (!apagarLancamento(l.id)) window.alert("O navegador não deixou apagar neste aparelho.");
  };
  return (
    <li className="deslizar">
      <Link
        href={`/novo?id=${l.id}`}
        prefetch={false}
        draggable={false}
        className="flex min-h-[4.5rem] w-full shrink-0 snap-start items-center gap-3.5 px-4 py-2 hover:bg-white/[0.04]"
      >
        <span className="relative">
          <BolinhaCategoria categoria={l.categoria} />
          <span className="absolute -right-1 -bottom-1 flex rounded-full ring-2 ring-[#1a1c20]">
            <FotoPessoa pessoa={l.pessoa} size={17} />
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-medium">{titulo}</span>
          <span className="block truncate text-[13px] text-muted">
            {comData && `${nomeDia(l.data)} · `}
            {onde}
            {!comData && l.descricao && !transf && ` · ${l.categoria}`}
          </span>
        </span>
        <span className={cx("text-base tabular-nums", sinal === "+ " ? "text-up" : sinal === "" && "text-muted")}>
          {sinal}
          <Numero valor={l.centavos} formato={euros} />
        </span>
      </Link>
      <button
        onClick={apagar}
        aria-label={`Apagar ${titulo}, ${euros(l.centavos)}`}
        className="flex w-24 shrink-0 snap-end flex-col items-center justify-center gap-1 bg-[#d63b34] text-xs font-medium text-white"
      >
        <Trash2 size={18} /> Apagar
      </button>
    </li>
  );
}

export const DicaApagar = () => <p className="px-4 pt-2 pb-3 text-center text-xs text-muted lg:hidden">Arraste para o lado para apagar</p>;
