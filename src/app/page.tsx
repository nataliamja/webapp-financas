import type { Metadata } from "next";
import { Caixa } from "@/components/caixa/caixa";

export const metadata: Metadata = { title: "Caixa" };

export default function CaixaPage() {
  return <Caixa />;
}
