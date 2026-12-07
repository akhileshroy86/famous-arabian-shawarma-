"use client";
import { useCallback, useState, type PointerEvent } from "react";
import { useRouter } from "next/navigation";
import { motion, useScroll, useSpring, useMotionValue, useTransform, type Variants } from "framer-motion";
import Spit from "./Spit";
import Veg from "./Veg";
import { useStream, inr } from "@/lib/useStream";
import type { MenuItem, StreamEvent } from "@/lib/types";

const TITLE = "Famous Arabian Shawarma".split(" ");
const word: Variants = { h: { y: "110%" }, s: { y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } } };
const MARQUEE = ["Fresh off the spit", "Garlic toum", "Rumali · Khubus · Plates", "Open 5 PM – 11 PM", "Scan · Order · Eat"];

// 3D tilt follows the pointer: transforms only, so it stays on the GPU.
function MenuCard({ m }: { m: MenuItem }) {
  const x = useMotionValue(0), y = useMotionValue(0);
  const rotateX = useTransform(y, [-0.5, 0.5], [7, -7]);
  const rotateY = useTransform(x, [-0.5, 0.5], [-7, 7]);
  const move = (e: PointerEvent<HTMLLIElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5); y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => { x.set(0); y.set(0); };
  return (
    <motion.li
      initial={{ opacity: 0, y: 40, scale: 0.96 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 180, damping: 22 }}
      style={{ rotateX, rotateY, transformPerspective: 700 }} onPointerMove={move} onPointerLeave={reset}
      className={`rounded-2xl bg-ember p-5 ${m.available ? "" : "opacity-50"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Veg veg={m.veg} />
        <h3 className="font-display text-xl font-bold">{m.name}</h3>
        {m.tag && <span className="rounded bg-sumac px-1.5 py-0.5 text-[11px] font-semibold">{m.tag}</span>}
      </div>
      <p className="mt-1 text-sm text-pita/60">{m.desc}</p>
      <p className="mt-3 font-display text-2xl font-extrabold text-saffron">{m.available ? inr(m.price) : "Sold out"}</p>
    </motion.li>
  );
}

export default function HomeClient({ menu: initial, cats, tables }: { menu: MenuItem[]; cats: string[]; tables: number }) {
  const [menu, setMenu] = useState(initial);
  const [table, setTable] = useState("");
  const router = useRouter();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const heroY = useTransform(scrollYProgress, [0, 0.25], [0, -60]);

  useStream("/api/stream?table=0", useCallback((e: StreamEvent) => {
    if (e.type === "menu") setMenu((p) => p.map((m) => (m.id === e.id ? { ...m, available: e.available } : m)));
  }, []));

  const go = () => { const n = parseInt(table, 10); if (n >= 1 && n <= tables) router.push(`/t/${n}`); };
  const valid = (() => { const n = parseInt(table, 10); return n >= 1 && n <= tables; })();

  return (
    <main className="pb-24">
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-saffron" />

      <section className="relative overflow-hidden px-5 pb-10 pt-12 text-center">
        <motion.div style={{ y: heroY }}>
          <Spit />
          <h1 className="mx-auto mt-5 flex max-w-xl flex-wrap justify-center gap-x-3 font-display text-5xl font-extrabold leading-none md:text-7xl" aria-label="Famous Arabian Shawarma">
            {TITLE.map((w, i) => (
              <span key={i} className="overflow-hidden pb-1" aria-hidden>
                <motion.span className="inline-block" variants={word} initial="h" animate="s" transition={{ delay: 0.2 + i * 0.12 }}>{w}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="mt-4 text-pita/70">Garlic, char and warm bread. Order straight from your table.</motion.p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mx-auto mt-8 flex max-w-sm gap-2">
          <label className="sr-only" htmlFor="tbl">Table number</label>
          <input id="tbl" inputMode="numeric" value={table} onChange={(e) => setTable(e.target.value.replace(/\D/g, "").slice(0, 3))} onKeyDown={(e) => e.key === "Enter" && go()}
            placeholder={`Table 1–${tables}`} className="min-w-0 flex-1 rounded-full bg-ember px-5 py-3 text-center outline-none ring-1 ring-pita/20 focus:ring-saffron" />
          <motion.button whileTap={{ scale: 0.94 }} whileHover={{ scale: 1.04 }} onClick={go} disabled={!valid}
            className={`rounded-full bg-saffron px-6 py-3 font-semibold text-char disabled:opacity-40 ${valid ? "glow" : ""}`}>Order</motion.button>
        </motion.div>
      </section>

      <div className="overflow-hidden border-y border-pita/10 bg-sumac py-3" aria-hidden>
        <div className="marquee flex gap-10 whitespace-nowrap font-display text-lg font-bold">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>

      <nav className="sticky top-0 z-40 flex gap-2 overflow-x-auto bg-char/90 px-5 py-3 backdrop-blur scrollbar-none md:justify-center" aria-label="Menu sections">
        {cats.map((c) => (
          <motion.a key={c} href={`#${encodeURIComponent(c)}`} whileTap={{ scale: 0.94 }} whileHover={{ y: -2 }} className="whitespace-nowrap rounded-full bg-ember px-4 py-2 text-sm font-semibold">{c}</motion.a>
        ))}
      </nav>

      <div className="mx-auto max-w-5xl space-y-12 px-5 pt-8">
        {cats.map((c) => (
          <section key={c} id={encodeURIComponent(c)} className="scroll-mt-20">
            <motion.h2 initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="mb-4 font-display text-3xl font-extrabold">{c}</motion.h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {menu.filter((m) => m.cat === c).map((m) => <MenuCard key={m.id} m={m} />)}
            </ul>
          </section>
        ))}
      </div>

      <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-16 px-5 text-center text-pita/60">
        Hungry? Pick your table above, or scan the QR on it.
      </motion.p>
    </main>
  );
}
