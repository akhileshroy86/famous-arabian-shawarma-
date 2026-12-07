"use client";
import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence, animate } from "framer-motion";
import { useStream, inr } from "@/lib/useStream";
import type { MenuItem, Order, Status, StreamEvent } from "@/lib/types";

const COLS: [Status, string][] = [["new", "New"], ["preparing", "On the spit"], ["ready", "Ready"], ["served", "Served"]];
const NEXT: Partial<Record<Status, Status>> = { new: "preparing", preparing: "ready", ready: "served" };
const NEXT_LABEL: Partial<Record<Status, string>> = { new: "Start", preparing: "Mark ready", ready: "Mark served" };
const json = { "Content-Type": "application/json" };

// Counts up smoothly when sales change.
function Money({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null); const prev = useRef(0);
  useEffect(() => {
    const c = animate(prev.current, value, { duration: 0.8, onUpdate: (v) => { if (ref.current) ref.current.textContent = inr(Math.round(v)); } });
    prev.current = value; return () => c.stop();
  }, [value]);
  return <span ref={ref}>{inr(0)}</span>;
}
const ago = (t: number) => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? "just now" : `${m} min`; };

export default function AdminClient({ initialOrders, initialMenu }: { initialOrders: Order[]; initialMenu: MenuItem[] }) {
  const [orders, setOrders] = useState<Map<string, Order>>(() => new Map(initialOrders.map((o) => [o.id, o])));
  const [menu, setMenu] = useState<MenuItem[]>(initialMenu);
  const [tab, setTab] = useState<"orders" | "menu">("orders");
  const [sound, setSound] = useState(true);
  const soundRef = useRef(true); soundRef.current = sound;
  const ctx = useRef<AudioContext | null>(null);

  const beep = () => {
    try {
      ctx.current ??= new AudioContext();
      const c = ctx.current, o = c.createOscillator(), g = c.createGain();
      o.connect(g); g.connect(c.destination); o.frequency.value = 880; g.gain.value = 0.15; o.start(); o.stop(c.currentTime + 0.25);
    } catch { /* audio blocked until first interaction */ }
  };

  useStream("/api/admin/stream", useCallback((e: StreamEvent) => {
    if (e.type === "order") setOrders((p) => { const n = new Map(p); if (!p.has(e.order.id) && soundRef.current) beep(); n.set(e.order.id, e.order); return n; });
    if (e.type === "menu") setMenu((p) => p.map((m) => (m.id === e.id ? { ...m, available: e.available } : m)));
  }, []));

  const move = (id: string, status: Status) => {
    setOrders((p) => { const o = p.get(id); if (!o) return p; const n = new Map(p); n.set(id, { ...o, status }); return n; }); // optimistic
    fetch(`/api/admin/orders/${id}`, { method: "PATCH", headers: json, body: JSON.stringify({ status }) });
  };
  const toggle = (id: string, available: boolean) => {
    setMenu((p) => p.map((m) => (m.id === id ? { ...m, available } : m)));
    fetch("/api/admin/menu", { method: "PUT", headers: json, body: JSON.stringify({ id, available }) });
  };

  const all = useMemo(() => [...orders.values()].sort((a, b) => b.createdAt - a.createdAt), [orders]);
  const stats = useMemo(() => {
    const day = new Date().setHours(0, 0, 0, 0); let revenue = 0, n = 0, open = 0;
    for (const o of all) { if (o.createdAt >= day) { revenue += o.total; n++; } if (o.status !== "served") open++; }
    return { revenue, n, open };
  }, [all]);

  return (
    <main className="mx-auto max-w-7xl p-4 md:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">Kitchen</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          {(["orders", "menu"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className="relative rounded-full px-4 py-2 font-semibold capitalize">
              {tab === t && <motion.span layoutId="tab" className="absolute inset-0 rounded-full bg-pita" />}
              <span className={`relative ${tab === t ? "text-char" : ""}`}>{t}</span>
            </button>
          ))}
          <Link href="/admin/qr" className="rounded-full border border-pita/30 px-4 py-2">Table QR codes</Link>
          <button onClick={() => setSound(!sound)} className="rounded-full border border-pita/30 px-4 py-2">{sound ? "Sound on" : "Sound off"}</button>
        </div>
      </header>

      <dl className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-ember p-4"><dt className="text-sm text-pita/60">Today’s sales</dt><dd className="font-display text-3xl font-extrabold text-saffron"><Money value={stats.revenue} /></dd></div>
        <div className="rounded-2xl bg-ember p-4"><dt className="text-sm text-pita/60">Orders today</dt><dd className="font-display text-3xl font-extrabold text-saffron">{stats.n}</dd></div>
        <div className="rounded-2xl bg-ember p-4"><dt className="text-sm text-pita/60">Open now</dt><dd className="font-display text-3xl font-extrabold text-saffron">{stats.open}</dd></div>
      </dl>

      {tab === "orders" ? (
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          {COLS.map(([key, label]) => {
            const list = all.filter((o) => o.status === key).slice(0, key === "served" ? 15 : 100);
            const next = NEXT[key];
            return (
              <section key={key} className="rounded-2xl bg-ember/60 p-3">
                <h2 className="mb-3 flex justify-between font-display font-bold">{label}<span className="text-pita/50">{list.length}</span></h2>
                <div className="space-y-3">
                  <AnimatePresence initial={false}>
                    {list.map((o) => (
                      <motion.article key={o.id} layout initial={{ opacity: 0, scale: 0.9, y: -20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ type: "spring", stiffness: 500, damping: 35 }} className="rounded-xl bg-char p-3">
                        <div className="flex items-baseline justify-between"><b className="font-display text-xl">Table {o.table}</b><span className="text-xs text-pita/50">{o.id} · {ago(o.createdAt)}</span></div>
                        <ul className="mt-2 text-sm">{o.items.map((i) => <li key={i.id}>{i.qty} × {i.name}</li>)}</ul>
                        {o.note && <p className="mt-2 rounded bg-sumac/20 p-2 text-sm">“{o.note}”</p>}
                        <div className="mt-3 flex items-center justify-between">
                          <span className="font-semibold text-saffron">{inr(o.total)}</span>
                          {next && <motion.button whileTap={{ scale: 0.94 }} onClick={() => move(o.id, next)} className="rounded-full bg-saffron px-4 py-1.5 text-sm font-semibold text-char">{NEXT_LABEL[key]}</motion.button>}
                        </div>
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>
              </section>
            );
          })}
        </div>
      ) : (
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
      )}
    </main>
  );
}
