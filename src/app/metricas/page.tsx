import type { Metadata } from "next";
import { Metricas } from "@/components/caixa/metricas";

export const metadata: Metadata = { title: "Métricas" };

export default function MetricasPage() {
  return <Metricas />;
}
