import type { Metadata } from "next";
import { SimuladorAposentadoria } from "@/components/simulador-aposentadoria";
import { Disclaimer, PageHeader } from "@/components/ui";
import { ativos } from "@/lib/data";

export const metadata: Metadata = { title: "Aposentadoria e independência financeira" };

export default function Aposentadoria() {
  const investido = ativos.filter((a) => a.grupo === "Investimentos").reduce((s, a) => s + a.valor, 0);
  return (
    <>
      <PageHeader
        eyebrow="Planejamento"
        title="Aposentadoria e independência financeira"
        description="Quando o patrimônio de vocês pode sustentar o estilo de vida desejado — em três cenários, com as premissas à vista."
      />
      <SimuladorAposentadoria patrimonioInvestido={investido} />
      <Disclaimer>
        <strong className="text-ink">Estas projeções não são garantias.</strong> Usam rentabilidade real constante (já descontada a inflação),
        aportes constantes e uma taxa de retirada fixa — a vida real tem anos bons e ruins, mudanças de renda e de gastos. A pensão pública
        segue uma versão simplificada das regras da Seguridad Social espanhola (50% da base com 15 anos cotizados até 100% com 37; idade
        legal de 67, ou 65 com 38,5 anos cotizados; 14 pagamentos/ano; teto aproximado), sem coeficientes redutores, complementos ou
        mudanças futuras na lei. Confirmem os números com o simulador oficial da Seguridad Social (Tu Seguridad Social) e, para decisões
        importantes, com um profissional habilitado.
      </Disclaimer>
    </>
  );
}
