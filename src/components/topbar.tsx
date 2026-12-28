"use client";

import { Home, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { findNav } from "./sidebar";

export function Breadcrumb() {
  const item = findNav(usePathname());
  return (
    <div className="flex items-center gap-3 text-[15px]">
      <Link href="/dashboard" className="text-muted hover:text-ink" aria-label="Início">
        <Home size={20} strokeWidth={1.5} />
      </Link>
      <span className="text-muted">{item?.section ?? "Kiwi"}</span>
      <span className="text-faint">/</span>
      <span>{item?.label ?? ""}</span>
    </div>
  );
}

export function SearchBox() {
  return (
    <label className="hidden items-center gap-2 rounded-xl border border-line bg-white/[0.02] px-3 py-2 text-sm text-muted sm:flex">
      <Search size={15} />
      <input placeholder="Buscar..." className="w-40 bg-transparent outline-none placeholder:text-muted" />
    </label>
  );
}
