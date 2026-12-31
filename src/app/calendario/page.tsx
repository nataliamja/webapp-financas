import type { Metadata } from "next";
import { Calendario } from "@/components/caixa/calendario";

export const metadata: Metadata = { title: "Calendário" };

export default function CalendarioPage() {
  return <Calendario />;
}
