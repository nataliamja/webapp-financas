import type { Metadata } from "next";
import { Suspense } from "react";
import { LancamentoForm } from "@/components/caixa/lancamento-form";

export const metadata: Metadata = { title: "Novo lançamento" };

export default function NovoPage() {
  return (
    <Suspense fallback={<div className="card h-56" />}>
      <LancamentoForm />
    </Suspense>
  );
}
