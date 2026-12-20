import { CheckCircle2, Circle, Lightbulb } from "lucide-react";
import { Avatar, Badge, Card, Progress, cx } from "./ui";
import { dimensoes, nomeDono, type Meta } from "@/lib/data";
import { date } from "@/lib/format";

const dias = ["S", "T", "Q", "Q", "S", "S", "D"];

export function MetaCard({ meta }: { meta: Meta }) {
  const d = dimensoes.find((x) => x.id === meta.dimensao)!;
  return (
    <Card>
      <div className="flex items-start gap-3">
        <Avatar dono={meta.dono} size={26} />
        <div className="flex-1">
          <p className="font-medium">{meta.titulo}</p>
          <p className="mt-0.5 text-xs text-muted">{meta.metrica}</p>
        </div>
        <Badge color={d.cor}>{meta.horizonte}</Badge>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-muted">Resultado</span>
            <span>{meta.progresso}%</span>
          </div>
          <Progress value={meta.progresso} color={d.cor} />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-muted">Consistência das ações</span>
            <span>{meta.consistencia}%</span>
          </div>
          <Progress value={meta.consistencia} color="#e9f57a" />
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <p className="text-xs text-faint">Resultados-chave (OKR)</p>
        {meta.resultadosChave.map((kr) => (
          <div key={kr.texto} className="flex items-center justify-between text-sm">
            <span className="text-muted">{kr.texto}</span>
            <span className="tabular-nums">
              {kr.unidade === "€" ? "€ " : ""}
              {kr.atual.toLocaleString("pt-BR")} / {kr.alvo.toLocaleString("pt-BR")}
              {kr.unidade && kr.unidade !== "€" ? ` ${kr.unidade}` : ""}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex gap-2 rounded-xl border border-violet/25 bg-violet/[0.06] p-3 text-xs leading-relaxed">
        <Lightbulb size={14} className="mt-0.5 shrink-0 text-violet" />
        <span>
          <span className="text-muted">Intenção de implementação: </span>
          {meta.intencao}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        {meta.habitos.map((h) => (
          <div key={h.nome}>
            <p className="mb-1.5 text-xs text-faint">{h.nome} · esta semana</p>
            <div className="flex gap-1">
              {h.semana.map((ok, i) => (
                <span
                  key={i}
                  className={cx("grid size-6 place-items-center rounded-md text-[10px]", ok ? "bg-kiwi text-black" : "bg-white/[0.05] text-faint")}
                >
                  {dias[i]}
                </span>
              ))}
            </div>
          </div>
        ))}
        <p className="text-xs text-faint">
          {nomeDono(meta.dono)} · prazo {date(meta.prazo)}
        </p>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-xs">
        {meta.marcos.map((m) => (
          <li key={m.texto} className={cx("flex items-center gap-1", m.feito ? "text-ink" : "text-faint")}>
            {m.feito ? <CheckCircle2 size={12} className="text-kiwi" /> : <Circle size={12} />}
            {m.texto}
          </li>
        ))}
      </ul>
    </Card>
  );
}
