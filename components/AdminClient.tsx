"use client";
import { useState, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useStream, inr } from "@/lib/useStream";
import type { MenuItem, StreamEvent } from "@/lib/types";
const json = { "Content-Type": "application/json" };

export default function AdminClient({ initialMenu }: { initialMenu: MenuItem[] }) {
  const [menu, setMenu] = useState<MenuItem[]>(initialMenu);
  useStream("/api/admin/stream", useCallback((e: StreamEvent) => {
    if (e.type === "menu") setMenu((p) => p.map((m) => (m.id === e.id ? { ...m, available: e.available } : m)));
  }, []));

  const toggle = (id: string, available: boolean) => {
    setMenu((p) => p.map((m) => (m.id === id ? { ...m, available } : m)));
    fetch("/api/admin/menu", { method: "PUT", headers: json, body: JSON.stringify({ id, available }) });
  };

  return (
    <main className="mx-auto max-w-7xl p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">Menu availability</h1>
        <Link href="/" className="rounded-full border border-pita/30 px-4 py-2 text-sm">View public menu</Link>
      </header>

      <ul className="mt-6 grid gap-3 md:grid-cols-2">
        {menu.map((m) => (
          <li key={m.id} className="flex items-center justify-between rounded-2xl bg-ember p-4">
            <div><p className="font-semibold">{m.name}</p><p className="text-sm text-pita/60">{m.cat} · {inr(m.price)}</p></div>
            <button role="switch" aria-checked={m.available} aria-label={`${m.name} available`} onClick={() => toggle(m.id, !m.available)}
              className={`relative h-7 w-12 rounded-full transition-colors ${m.available ? "bg-saffron" : "bg-char"}`}>
              <motion.span layout transition={{ type: "spring", stiffness: 700, damping: 30 }} className={`absolute top-1 h-5 w-5 rounded-full bg-garlic ${m.available ? "right-1" : "left-1"}`} />
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
