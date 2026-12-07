"use client";
import { useMemo, useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence, LayoutGroup } from "framer-motion";
import Spit from "./Spit";
import Veg from "./Veg";
import { useCart } from "@/lib/cart";
import { useStream, inr } from "@/lib/useStream";
import type { MenuItem, Order, Status, StreamEvent } from "@/lib/types";

const STEPS: Status[] = ["new", "preparing", "ready", "served"];
const LABEL: Record<Status, string> = { new: "Received", preparing: "On the spit", ready: "Ready", served: "Served" };
const spring = { type: "spring", stiffness: 500, damping: 32 } as const;

function Qty({ id, available }: { id: string; available: boolean }) {
  const n = useCart((s) => s.qty[id] ?? 0);
  const add = useCart((s) => s.add), sub = useCart((s) => s.sub);
  if (!available) return <span className="text-sm text-pita/50">Sold out</span>;
  return (
    <LayoutGroup>
      <AnimatePresence mode="popLayout" initial={false}>
        {n === 0 ? (
          <motion.button key="a" layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
            whileTap={{ scale: 0.92 }} onClick={() => add(id)} className="rounded-full bg-saffron px-5 py-2 font-semibold text-char">Add</motion.button>
        ) : (
          <motion.div key="q" layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
            className="flex items-center gap-1 rounded-full bg-saffron text-char">
            <button aria-label="Remove one" onClick={() => sub(id)} className="h-9 w-9 text-xl font-bold">−</button>
            <motion.span key={n} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-5 text-center font-bold">{n}</motion.span>
            <button aria-label="Add one" onClick={() => add(id)} className="h-9 w-9 text-xl font-bold">+</button>
          </motion.div>
        )}
      </AnimatePresence>
    </LayoutGroup>
  );
}

function Tracker({ order }: { order: Order }) {
  const idx = STEPS.indexOf(order.status);
  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="rounded-2xl bg-ember p-4">
      <div className="flex justify-between text-sm"><b>Order {order.id}</b><span>{inr(order.total)}</span></div>
      <div className="mt-3 flex gap-1">
        {STEPS.map((s, i) => (
          <div key={s} className="flex-1">
            <motion.div className="h-1.5 rounded-full" animate={{ backgroundColor: i <= idx ? "#F2A413" : "#3a2d24" }} />
            <p className={`mt-1 text-[11px] ${i === idx ? "text-saffron" : "text-pita/40"}`}>{LABEL[s]}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

interface Props { table: string; cats: string[]; initialMenu: MenuItem[]; initialOrders: Order[] }

export default function MenuClient({ table, cats, initialMenu, initialOrders }: Props) {
  const [menu, setMenu] = useState<MenuItem[]>(initialMenu);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [cat, setCat] = useState<string>(cats[0]);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const qty = useCart((s) => s.qty);
  const clear = useCart((s) => s.clear);

  const byId = useMemo(() => new Map(menu.map((m) => [m.id, m])), [menu]);
  const { count, total } = useMemo(() => {
    let c = 0, t = 0;
    for (const id in qty) { const m = byId.get(id); if (m) { c += qty[id]; t += qty[id] * m.price; } }
    return { count: c, total: t };
  }, [qty, byId]);

  useStream(`/api/stream?table=${table}`, useCallback((e: StreamEvent) => {
    if (e.type === "order") setOrders((p) => [e.order, ...p.filter((o) => o.id !== e.order.id)].filter((o) => o.status !== "served"));
    if (e.type === "menu") setMenu((p) => p.map((m) => (m.id === e.id ? { ...m, available: e.available } : m)));
  }, []));

  const submit = async () => {
    setBusy(true); setErr("");
    const items = Object.entries(qty).map(([id, q]) => ({ id, qty: q }));
    const r = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ table, items, note }) });
    const j = (await r.json()) as Order & { error?: string };
    setBusy(false);
    if (!r.ok) {
      setErr(j.error ?? "Could not place order. Try again.");
      fetch("/api/menu").then((x) => x.json() as Promise<MenuItem[]>).then(setMenu);
      return;
    }
    clear(); setNote(""); setOpen(false);
    setOrders((p) => [j, ...p.filter((o) => o.id !== j.id)]);
  };

  const list = menu.filter((m) => m.cat === cat);

  return (
    <main className="mx-auto max-w-lg pb-32">
      <header className="px-5 pb-2 pt-8 text-center">
        <Link href="/" className="text-sm text-pita/60">← Full menu</Link>
        <div className="mt-2"><Spit /></div>
        <motion.h1 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="mt-4 font-display text-4xl font-extrabold leading-none">Famous Arabian Shawarma</motion.h1>
        <p className="mt-2 text-pita/70">Table {table} · Open 5 PM – 11 PM</p>
      </header>

      {orders.length > 0 && (
        <section className="space-y-3 px-5 pt-4" aria-label="Your orders">
          <AnimatePresence>{orders.map((o) => <Tracker key={o.id} order={o} />)}</AnimatePresence>
        </section>
      )}

      <nav className="sticky top-0 z-20 mt-4 flex gap-2 overflow-x-auto bg-char/90 px-5 py-3 backdrop-blur scrollbar-none">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className="relative whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold">
            {cat === c && <motion.span layoutId="chip" transition={spring} className="absolute inset-0 rounded-full bg-pita" />}
            <span className={`relative ${cat === c ? "text-char" : "text-pita/80"}`}>{c}</span>
          </button>
        ))}
      </nav>

      <motion.ul key={cat} initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.04 } } }} className="space-y-3 px-5 pt-2">
        {list.map((m) => (
          <motion.li key={m.id} variants={{ h: { opacity: 0, x: -16 }, s: { opacity: 1, x: 0 } }}
            className={`flex items-center justify-between gap-3 rounded-2xl bg-ember p-4 ${m.available ? "" : "opacity-50"}`}>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Veg veg={m.veg} />
                <h3 className="font-display text-lg font-bold">{m.name}</h3>
                {m.tag && <span className="rounded bg-sumac px-1.5 py-0.5 text-[11px] font-semibold">{m.tag}</span>}
              </div>
              <p className="mt-1 text-sm text-pita/60">{m.desc}</p>
              <p className="mt-2 font-semibold text-saffron">{inr(m.price)}</p>
            </div>
            <div className="shrink-0"><Qty id={m.id} available={m.available} /></div>
          </motion.li>
        ))}
      </motion.ul>

      <AnimatePresence>
        {count > 0 && !open && (
          <motion.button initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} transition={spring} onClick={() => setOpen(true)}
            className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-lg items-center justify-between rounded-2xl bg-sumac px-5 py-4 font-semibold shadow-2xl">
            <span>{count} item{count > 1 ? "s" : ""}</span><span>View order · {inr(total)}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/60" />
            <motion.div role="dialog" aria-label="Your order" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={spring}
              drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => { if (i.offset.y > 120) setOpen(false); }}
              className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-lg rounded-t-3xl bg-garlic p-5 text-char">
              <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-char/20" />
              <h2 className="font-display text-2xl font-extrabold">Table {table} order</h2>
              <ul className="mt-3 max-h-[40dvh] space-y-2 overflow-y-auto">
                {Object.entries(qty).map(([id, q]) => {
                  const m = byId.get(id);
                  return m ? <motion.li layout key={id} className="flex items-center justify-between"><span>{q} × {m.name}</span><span className="font-semibold">{inr(q * m.price)}</span></motion.li> : null;
                })}
              </ul>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Notes (less spicy, no onion…)" className="mt-3 w-full rounded-xl border border-char/20 bg-white p-3 text-sm" rows={2} />
              {err && <p role="alert" className="mt-2 text-sm font-semibold text-sumac">{err}</p>}
              <button disabled={busy} onClick={submit} className="mt-3 w-full rounded-2xl bg-char py-4 font-semibold text-pita disabled:opacity-60">
                {busy ? "Sending…" : `Place order · ${inr(total)}`}
              </button>
              <p className="mt-2 text-center text-xs text-char/60">Pay at the counter when your order is ready.</p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
