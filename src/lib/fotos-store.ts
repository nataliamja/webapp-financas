"use client";

/** Fotos de perfil, reduzidas. Com login ficam no Supabase, com uma cópia neste aparelho. */
import { useSyncExternalStore } from "react";
import { contaAtual } from "./conta-store";
import type { PessoaId } from "./data";
import { supabase } from "./supabase";

type Fotos = Partial<Record<PessoaId, string>>;

const CHAVE = "kiwi:fotos";
/** Marca que as fotos que já estavam no aparelho foram enviadas uma vez. */
const ENVIADAS = "kiwi:fotos:enviadas";
const LADO = 256;
const vazio: Fotos = {};
const ouvintes = new Set<() => void>();
let cache: Fotos | null = null;

const fotoValida = (f: unknown) => (typeof f === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(f) ? f : undefined);

function ler(): Fotos {
  if (cache) return cache;
  cache = vazio;
  try {
    const d = JSON.parse(localStorage.getItem(CHAVE) ?? "{}") as Record<string, unknown> | null;
    cache = { a: fotoValida(d?.a), b: fotoValida(d?.b) };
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

function gravarAqui(novo: Fotos): boolean {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(novo));
  } catch {
    return false;
  }
  cache = novo;
  ouvintes.forEach((f) => f());
  return true;
}

/** Aumenta a cada troca, para uma leitura antiga do banco não desfazer a foto nova. */
let trocas = 0;

async function gravar(pessoa: PessoaId, foto: string | undefined): Promise<boolean> {
  if (supabase && contaAtual().fase === "dentro") {
    const fotos = supabase.from("fotos");
    trocas++;
    const { error } = await (foto ? fotos.upsert({ pessoa, imagem: foto }) : fotos.delete().eq("pessoa", pessoa));
    trocas++;
    if (error) return false;
  }
  return gravarAqui({ ...ler(), [pessoa]: foto });
}

export async function sincronizarFotos(banco: NonNullable<typeof supabase>) {
  const antes = trocas;
  const { data } = await banco.from("fotos").select("pessoa, imagem").throwOnError();
  const novo: Fotos = {};
  for (const f of data as { pessoa: PessoaId; imagem: string }[]) novo[f.pessoa] = fotoValida(f.imagem);
  if (!localStorage.getItem(ENVIADAS)) {
    for (const pessoa of ["a", "b"] as const) {
      const imagem = ler()[pessoa];
      if (!imagem || novo[pessoa]) continue;
      await banco.from("fotos").upsert({ pessoa, imagem }).throwOnError();
      novo[pessoa] = imagem;
    }
    localStorage.setItem(ENVIADAS, "1");
  }
  const atual = ler();
  if (antes === trocas && (atual.a !== novo.a || atual.b !== novo.b)) gravarAqui(novo);
}

export function esquecerFotos() {
  try {
    localStorage.removeItem(CHAVE);
    localStorage.removeItem(ENVIADAS);
  } catch {}
  cache = null;
  ouvintes.forEach((f) => f());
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
    return await gravar(pessoa, canvas.toDataURL("image/jpeg", 0.85));
  } catch {
    return false;
  }
}
