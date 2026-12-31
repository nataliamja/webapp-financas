import type { Metadata } from "next";
import { Suspense } from "react";
import { Historico } from "@/components/caixa/historico";

export const metadata: Metadata = { title: "Histórico" };

export default function HistoricoPage() {
  return (
    <Suspense fallback={null}>
      <Historico />
    </Suspense>
  );
}
