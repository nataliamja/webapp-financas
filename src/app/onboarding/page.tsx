import type { Metadata } from "next";
import { Onboarding } from "@/components/onboarding";
import { Disclaimer, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Questionários" };

export default function OnboardingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Avaliação inicial · ~15 minutos por pessoa"
        title="Questionários"
        description="Cada um responde o seu, em cinco etapas curtas: personalidade, hábitos, relação com dinheiro, vida e números. Dá para parar e continuar depois."
      />
      <Onboarding />
      <Disclaimer>
        Com login, as respostas ficam na sua conta e só você as acessa; sem login, só neste navegador. Os resultados são para autoconhecimento — não substituem avaliação
        psicológica nem aconselhamento financeiro profissional.
      </Disclaimer>
    </>
  );
}
