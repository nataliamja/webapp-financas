"use client";

/** Fotos de perfil, reduzidas e guardadas só neste aparelho (separadas dos lançamentos). */
import { useSyncExternalStore } from "react";
import type { PessoaId } from "./data";

type Fotos = Partial<Record<PessoaId, string>>;

const CHAVE = "kiwi:fotos";
const LADO = 256;
const vazio: Fotos = {};
const ouvintes = new Set<() => void>();
let cache: Fotos | null = null;

function ler(): Fotos {
  if (cache) return cache;
  cache = vazio;
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE) ?? "{}") as Record<string, unknown> | null;
    const foto = (p: PessoaId) => {
      const f = d?.[p];
      return typeof f === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f) ? f : undefined;
    };
    cache = { a: foto("a"), b: foto("b") };
  } catch {}
  return cache;
}

export const useFotos = () =>
  useSyncExternalStore(
    (f) => {
      ouvintes.add(f);
      return () => ouvintes.delete(f);
    },
    ler,
    () => vazio,
  );

function gravar(pessoa: PessoaId, foto: string | undefined): boolean {
  const novo = { ...ler(), [pessoa]: foto };
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {
    return false;
  }
  cache = novo;
  ouvintes.forEach((f) => f());
  return true;
}

export const removerFoto = (pessoa: PessoaId) => gravar(pessoa, undefined);

/** Recorta o centro em quadrado e reduz. Devolve false se não for uma imagem ou não couber. */
export async function salvarFoto(pessoa: PessoaId, arquivo: File): Promise<boolean> {
  try {
    const img = await createImageBitmap(arquivo);
    const lado = Math.min(img.width, img.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = LADO;
    canvas.getContext("2d")!.drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, LADO, LADO);
    img.close();
    return gravar(pessoa, canvas.toDataURL("image/jpeg", 0.85));
  } catch {
    return false;
  }
}
