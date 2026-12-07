"use client";
import { useCallback, useState, type PointerEvent } from "react";
import { motion, useScroll, useSpring, useMotionValue, useTransform, type Variants } from "framer-motion";
import Spit from "./Spit";
import Veg from "./Veg";
import { useStream, inr } from "@/lib/useStream";
import type { MenuItem, StreamEvent } from "@/lib/types";

const TITLE = "Famous Arabian Shawarma".split(" ");
const word: Variants = { h: { y: "110%" }, s: { y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } } };
const MARQUEE = ["Fresh off the spit", "Garlic toum", "Rumali · Khubus · Plates", "Open 5 PM – 11 PM", "Made fresh daily"];
const REVIEWS = [
  { name: "Zomato", detail: "See what guests are saying", href: "https://zomato.onelink.me/xqzv/qo3ca1mj", style: "border-[#e23744]/40 from-[#e23744]/20 to-[#e23744]/5" },
  { name: "Google Reviews", detail: "Read our latest reviews", href: "https://share.google/KZObO6xeJvIWfYfRb", style: "border-[#4285f4]/40 from-[#4285f4]/20 to-[#34a853]/5" },
];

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

export default function HomeClient({ menu: initial, cats }: { menu: MenuItem[]; cats: string[] }) {
  const [menu, setMenu] = useState(initial);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const heroY = useTransform(scrollYProgress, [0, 0.25], [0, -60]);

  useStream("/api/stream", useCallback((e: StreamEvent) => {
    if (e.type === "menu") setMenu((p) => p.map((m) => (m.id === e.id ? { ...m, available: e.available } : m)));
  }, []));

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
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="mt-4 text-pita/70">Garlic, char and warm bread. Made fresh, served with love.</motion.p>
        </motion.div>

        <motion.a href="#menu" whileTap={{ scale: 0.96 }} whileHover={{ scale: 1.04 }}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}
          className="mt-8 inline-flex rounded-full bg-saffron px-7 py-3 font-semibold text-char glow">Explore the menu</motion.a>
      </section>

      <section className="mx-auto max-w-5xl px-5 pb-8" aria-labelledby="reviews-title">
        <div className="rounded-3xl border border-saffron/30 bg-gradient-to-br from-ember via-ember to-sumac/20 p-5 shadow-[0_0_40px_rgba(242,164,19,0.12)] md:p-7">
          <div className="mb-4 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-saffron">Good food travels by word of mouth</p>
            <h2 id="reviews-title" className="mt-1 font-display text-2xl font-extrabold md:text-3xl">See what our guests say</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {REVIEWS.map((review) => (
              <a key={review.name} href={review.href} target="_blank" rel="noopener noreferrer"
                className={`group flex items-center justify-between gap-4 rounded-2xl border bg-gradient-to-r p-4 transition hover:-translate-y-0.5 hover:shadow-lg ${review.style}`}>
                <span>
                  <span className="block font-display text-xl font-extrabold">{review.name}</span>
                  <span className="mt-1 block text-sm text-pita/70">{review.detail}</span>
                </span>
                <span aria-hidden="true" className="text-2xl font-bold text-saffron transition-transform group-hover:translate-x-1">↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-y border-pita/10 bg-sumac py-3" aria-hidden>
        <div className="marquee flex gap-10 whitespace-nowrap font-display text-lg font-bold">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>

      <nav id="menu" className="sticky top-0 z-40 flex gap-2 overflow-x-auto bg-char/90 px-5 py-3 backdrop-blur scrollbar-none md:justify-center" aria-label="Menu sections">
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
        Visit us today · Open 5 PM – 11 PM
      </motion.p>
    </main>
  );
}
