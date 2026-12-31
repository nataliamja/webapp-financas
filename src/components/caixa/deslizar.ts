"use client";

import { useEffect, useLayoutEffect, useRef, type MouseEvent, type PointerEvent } from "react";

const DURACAO_MS = 380;
/** Quanto o dedo anda antes de sabermos se o gesto é para o lado ou para baixo. */
const DECIDIR_PX = 6;
/** Arrastar mais que esta parte da largura troca, mesmo devagar. */
const PARTE_PARA_TROCAR = 0.3;
/** Um peteleco (px por ms) troca, mesmo curto. */
const VELOCIDADE_PARA_TROCAR = 0.3;
const RODA_PARA_TROCAR = 40;

type Gesto = { id: number; x: number; y: number; base: number; pos: number; largura: number; ativo: boolean; ultimoX: number; ultimoT: number; vel: number };

/**
 * Trilho de telas lado a lado, movido por nós em vez da rolagem com encaixe do navegador: no iPhone ela para no meio
 * quando algo muda na página durante o gesto. O dedo mexe direto no `transform`, sem passar pelo React, e `onTrocar`
 * só é chamado quando o movimento termina: foto, fundo e lista nunca são refeitos com o trilho andando.
 */
export function useDeslizar({ indice, total, onTrocar, onMover }: { indice: number; total: number; onTrocar: (i: number) => void; onMover: () => void }) {
  const area = useRef<HTMLDivElement>(null);
  const trilho = useRef<HTMLDivElement>(null);
  /** Onde o trilho está ou para onde está indo. */
  const alvo = useRef(0);
  const gesto = useRef<Gesto | null>(null);
  const trocar = useRef<number | undefined>(undefined);
  const arrastou = useRef(false);
  const roda = useRef({ soma: 0, ultimaT: 0, ultimoAbs: 0, cauda: false });

  // Mudou por fora do gesto (outra tela): alinha sem animar.
  useLayoutEffect(() => {
    const t = trilho.current;
    if (!t || alvo.current === indice) return;
    alvo.current = indice;
    t.style.transition = "none";
    t.style.transform = `translateX(${-indice * 100}%)`;
  }, [indice]);

  const irPara = (i: number) => {
    const t = trilho.current;
    if (!t) return;
    onMover();
    const semAnimar = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.style.transition = semAnimar ? "none" : `transform ${DURACAO_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
    t.style.transform = `translateX(${-i * 100}%)`;
    alvo.current = i;
    window.clearTimeout(trocar.current);
    trocar.current = window.setTimeout(() => onTrocar(i), semAnimar ? 0 : DURACAO_MS);
  };

  const aoTocar = (e: PointerEvent) => {
    if (e.pointerType === "mouse" || gesto.current) return;
    arrastou.current = false;
    gesto.current = { id: e.pointerId, x: e.clientX, y: e.clientY, base: 0, pos: 0, largura: 0, ativo: false, ultimoX: e.clientX, ultimoT: e.timeStamp, vel: 0 };
  };

  const aoMover = (e: PointerEvent) => {
    const g = gesto.current;
    const t = trilho.current;
    if (!g || !t || e.pointerId !== g.id) return;
    if (!g.ativo) {
      const dx = Math.abs(e.clientX - g.x);
      const dy = Math.abs(e.clientY - g.y);
      if (Math.max(dx, dy) < DECIDIR_PX) return;
      if (dy > dx) {
        gesto.current = null; // é a página rolando
        return;
      }
      g.ativo = true;
      window.clearTimeout(trocar.current); // pegou de novo antes de terminar: a troca fica para quando soltar
      arrastou.current = true;
      g.x = e.clientX;
      g.largura = t.offsetWidth;
      // Se ainda estava animando, pega o trilho onde ele está.
      g.base = new DOMMatrix(getComputedStyle(t).transform).m41;
      t.style.transition = "none";
      onMover();
    }
    const parado = -alvo.current * g.largura;
    let pos = Math.min(parado + g.largura, Math.max(parado - g.largura, g.base + e.clientX - g.x));
    // Nas pontas não há para onde ir: resiste, como um elástico.
    const fim = -(total - 1) * g.largura;
    if (pos > 0) pos *= 0.3;
    else if (pos < fim) pos = fim + (pos - fim) * 0.3;
    g.pos = pos;
    t.style.transform = `translateX(${pos}px)`;
    const dt = e.timeStamp - g.ultimoT;
    if (dt > 0) g.vel = 0.7 * ((e.clientX - g.ultimoX) / dt) + 0.3 * g.vel;
    g.ultimoX = e.clientX;
    g.ultimoT = e.timeStamp;
  };

  const aoSoltar = (e: PointerEvent) => {
    const g = gesto.current;
    if (!g || e.pointerId !== g.id) return;
    gesto.current = null;
    if (!g.ativo) return;
    const andou = g.pos + alvo.current * g.largura; // negativo = para a próxima
    // Segurou parado antes de soltar, ou o sistema tomou o gesto: vale só a posição.
    const vel = e.type === "pointercancel" || e.timeStamp - g.ultimoT > 80 ? 0 : g.vel;
    const rapido = Math.abs(vel) > VELOCIDADE_PARA_TROCAR;
    const troca = rapido ? Math.sign(vel) === Math.sign(andou) : Math.abs(andou) > g.largura * PARTE_PARA_TROCAR;
    irPara(Math.min(total - 1, Math.max(0, alvo.current - (troca ? Math.sign(andou) : 0))));
  };

  /** Soltar o dedo em cima de um botão depois de arrastar não é um toque nele. (`detail` 0 é o teclado.) */
  const aoClicar = (e: MouseEvent) => {
    if (!arrastou.current || e.detail === 0) return;
    arrastou.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  // O React registra estes dois como passivos, e aí não dá para impedir a página de rolar junto.
  useEffect(() => {
    const a = area.current;
    if (!a) return;
    const segurarPagina = (e: TouchEvent) => {
      if (gesto.current?.ativo && e.cancelable) e.preventDefault();
    };
    const aoRodar = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const r = roda.current;
      const dx = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      const nova = e.timeStamp - r.ultimaT > 150;
      // O trackpad segue mandando movimento depois do gesto: isso não pode trocar de novo.
      const embalo = r.cauda && !nova && Math.abs(dx) <= r.ultimoAbs + 6;
      r.ultimaT = e.timeStamp;
      r.ultimoAbs = Math.abs(dx);
      if (embalo) return;
      if (nova || r.cauda) r.soma = 0;
      r.cauda = false;
      r.soma += dx;
      if (Math.abs(r.soma) < RODA_PARA_TROCAR) return;
      r.cauda = true;
      const i = alvo.current + Math.sign(r.soma);
      if (i >= 0 && i < total) irPara(i);
    };
    a.addEventListener("touchmove", segurarPagina, { passive: false });
    a.addEventListener("wheel", aoRodar, { passive: false });
    return () => {
      a.removeEventListener("touchmove", segurarPagina);
      a.removeEventListener("wheel", aoRodar);
    };
  });

  return {
    area,
    trilho,
    irPara,
    gestos: { onPointerDown: aoTocar, onPointerMove: aoMover, onPointerUp: aoSoltar, onPointerCancel: aoSoltar, onClickCapture: aoClicar },
  };
}
