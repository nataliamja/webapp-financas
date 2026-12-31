"use client";

import { Avatar } from "@/components/ui";
import type { Dono, PessoaId } from "@/lib/data";
import { useFotos } from "@/lib/fotos-store";

/** Foto redonda da pessoa; sem foto, a inicial na cor dela. */
export function FotoPessoa({ pessoa, size }: { pessoa: PessoaId; size: number }) {
  const foto = useFotos()[pessoa];
  if (!foto) return <Avatar dono={pessoa} size={size} />;
  return (
    <span
      className="block shrink-0 rounded-full bg-cover bg-center"
      style={{ width: size, height: size, backgroundImage: `url("${foto}")` }}
    />
  );
}

/** Casa = os dois; individual = a foto da pessoa. */
export function FotoConta({ conta, size }: { conta: Dono; size: number }) {
  if (conta === "a" || conta === "b") return <FotoPessoa pessoa={conta} size={size} />;
  return (
    <span className="flex">
      <FotoPessoa pessoa="a" size={size} />
      <span className="-ml-3 rounded-full ring-2 ring-black/60">
        <FotoPessoa pessoa="b" size={size} />
      </span>
    </span>
  );
}
