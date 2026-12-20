import type { Metadata } from "next";
import { Perfil } from "@/components/perfil";
import { pessoas } from "@/lib/data";

export const metadata: Metadata = { title: pessoas.a.nome };

export default function Page() {
  return <Perfil pessoa="a" />;
}
