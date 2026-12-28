import type { Metadata } from "next";
import { Ajustes } from "@/components/caixa/ajustes";

export const metadata: Metadata = { title: "Ajustes" };

export default function AjustesPage() {
  return <Ajustes />;
}
