"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Brain,
  CalendarCheck,
  ChevronLeft,
  ClipboardList,
  CreditCard,
  Flag,
  Hourglass,
  Landmark,
  LayoutGrid,
  Menu,
  PieChart,
  Target,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { KiwiLogo } from "./kiwi-logo";
import { cx } from "./ui";
import { pessoas } from "@/lib/data";

type NavItem = { href: string; label: string; icon: typeof LayoutGrid; badge?: string };

export const nav: { section: string; items: NavItem[] }[] = [
  { section: "Visão geral", items: [{ href: "/", label: "Dashboard", icon: LayoutGrid }] },
  {
    section: "Finanças",
    items: [
      { href: "/financas", label: "Indicadores", icon: BarChart3 },
      { href: "/financas/transacoes", label: "Receitas e despesas", icon: ArrowLeftRight },
      { href: "/financas/cartoes", label: "Cartões", icon: CreditCard, badge: "1" },
      { href: "/financas/contas", label: "Contas", icon: Wallet },
      { href: "/financas/patrimonio", label: "Patrimônio", icon: Landmark },
    ],
  },
  {
    section: "Planejamento",
    items: [
      { href: "/planejamento", label: "Planos e cenários", icon: PieChart },
      { href: "/planejamento/aposentadoria", label: "Aposentadoria", icon: Hourglass },
    ],
  },
  {
    section: "Vida a dois",
    items: [
      { href: "/evolucao", label: "Evolução", icon: Target },
      { href: "/perfis/a", label: pessoas.a.nome, icon: User },
      { href: "/perfis/b", label: pessoas.b.nome, icon: User },
      { href: "/casal", label: "Casal", icon: Users },
      { href: "/analise", label: "Análise", icon: Brain, badge: "Beta" },
    ],
  },
  {
    section: "Acompanhamento",
    items: [
      { href: "/revisoes", label: "Revisões", icon: CalendarCheck },
      { href: "/onboarding", label: "Questionários", icon: ClipboardList },
    ],
  },
];

export function findNav(pathname: string) {
  const all = nav.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section })));
  return all.filter((i) => (i.href === "/" ? pathname === "/" : pathname.startsWith(i.href))).sort((a, b) => b.href.length - a.href.length)[0];
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const active = findNav(pathname)?.href;
  return (
    <nav className="space-y-6">
      {nav.map((s) => (
        <div key={s.section}>
          <p className="mb-2 px-3 text-xs text-faint">{s.section}</p>
          <ul className="space-y-1">
            {s.items.map((i) => {
              const on = i.href === active;
              return (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    onClick={onNavigate}
                    className={cx(
                      "flex items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-[15px] transition-colors",
                      on ? "nav-active text-ink" : "text-muted hover:bg-white/[0.03] hover:text-ink",
                    )}
                  >
                    <i.icon size={18} strokeWidth={1.6} />
                    <span className="flex-1">{i.label}</span>
                    {i.badge && (
                      <span
                        className={cx(
                          "rounded-md px-1.5 py-0.5 text-[11px]",
                          i.badge === "Beta" ? "bg-violet/25 text-violet" : "bg-white/10 text-ink",
                        )}
                      >
                        {i.badge}
                      </span>
                    )}
                    {on && <span className="h-4 w-0.5 rounded bg-ink" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <KiwiLogo size={38} />
      <div className="leading-tight">
        <p className="font-medium">Kiwi</p>
        <p className="text-xs text-faint">Vida e finanças a dois</p>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* barra superior no celular */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/90 px-4 py-3 backdrop-blur lg:hidden">
        <Brand />
        <button onClick={() => setOpen(true)} className="rounded-lg border border-line p-2" aria-label="Abrir menu">
          <Menu size={18} />
        </button>
      </div>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="h-full w-72 overflow-y-auto border-r border-line bg-panel p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-8">
              <Brand />
            </div>
            <NavLinks onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {/* lateral no desktop */}
      <aside
        className={cx(
          "sticky top-0 hidden h-screen shrink-0 flex-col overflow-y-auto border-r border-line bg-panel/80 px-4 py-6 backdrop-blur lg:flex",
          collapsed ? "w-[76px]" : "w-72",
        )}
      >
        <div className="mb-6 flex items-center justify-between px-1">
          {collapsed ? <KiwiLogo size={38} /> : <Brand />}
          {!collapsed && (
            <button
              onClick={() => setCollapsed(true)}
              className="rounded-lg border border-line p-1.5 text-muted hover:text-ink"
              aria-label="Recolher menu"
            >
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        {collapsed ? (
          <button onClick={() => setCollapsed(false)} className="mx-auto mt-2 rounded-lg border border-line p-2 text-muted" aria-label="Expandir menu">
            <Menu size={16} />
          </button>
        ) : (
          <>
            <div className="mb-6 border-y border-line px-1 py-5">
              <p className="text-2xl leading-tight font-medium tracking-tight">
                Olá, {pessoas.a.nome}
                <br />e {pessoas.b.nome}
              </p>
              <p className="mt-2 text-xs text-faint">Última revisão semanal: 14 dez 2026</p>
            </div>
            <NavLinks />
            <div className="mt-auto pt-8">
              <div className="card flex items-center gap-3 p-3 text-xs text-muted">
                <Flag size={16} className="text-kiwi" />
                Revisão anual em 7 dias
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
