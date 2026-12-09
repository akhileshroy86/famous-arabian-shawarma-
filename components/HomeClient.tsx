"use client";
import { useCallback, useEffect, useState, type PointerEvent } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useMotionValue, useTransform, type Variants } from "framer-motion";
import Spit from "./Spit";
import Veg from "./Veg";
import { useStream, inr } from "@/lib/useStream";
import type { GoogleReview, GoogleReviewsResponse, MenuItem, StreamEvent } from "@/lib/types";

const TITLE = "Famous Arabian Shawarma".split(" ");
const word: Variants = { h: { y: "110%" }, s: { y: 0, transition: { type: "spring", stiffness: 260, damping: 22 } } };
const MARQUEE = ["Fresh off the spit", "Garlic toum", "Rumali · Khubus · Plates", "Open 5 PM – 11 PM", "Made fresh daily"];
const GOOGLE_REVIEWS_URL = "https://www.google.com/maps/place/Famous+Arabian+Shawarma/@17.4499892,78.4293388,17z/data=!4m8!3m7!1s0x3bcb911fd9ea1ddf:0x52061bbdbe27fa62!8m2!3d17.4499892!4d78.4293388!9m1!1b1!16s%2Fg%2F11cky01_gn";
const REVIEWS = [
  { name: "Zomato", detail: "See what guests are saying", href: "https://zomato.onelink.me/xqzv/qo3ca1mj", style: "border-[#e23744]/40 from-[#e23744]/20 to-[#e23744]/5" },
  { name: "Google Reviews", detail: "Latest reviews and guest-posted photos", href: GOOGLE_REVIEWS_URL, style: "border-[#4285f4]/40 from-[#4285f4]/20 to-[#34a853]/5" },
  { name: "Instagram", detail: "Follow shaw.armalover7 for updates", href: "https://www.instagram.com/shaw.armalover7?evlk=b3IweG56bWF5eDU3", style: "border-[#e1306c]/40 from-[#833ab4]/20 via-[#fd1d1d]/10 to-[#fcb045]/5" },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isGoogleReview(value: unknown): value is GoogleReview {
  return isRecord(value)
    && typeof value.id === "string"
    && typeof value.author === "string"
    && (value.rating === null || typeof value.rating === "number")
    && (value.date === null || typeof value.date === "string")
    && typeof value.text === "string"
    && Array.isArray(value.images)
    && value.images.every((image) => typeof image === "string");
}

function isGoogleReviewsResponse(value: unknown): value is GoogleReviewsResponse {
  return isRecord(value)
    && (value.rating === null || typeof value.rating === "number")
    && (value.reviewCount === null || typeof value.reviewCount === "number")
    && Array.isArray(value.reviews)
    && value.reviews.every(isGoogleReview);
}

function createReviewSummary(data: GoogleReviewsResponse): string {
  const ratedReviews = data.reviews.filter((review) => review.rating !== null);
  if (ratedReviews.length === 0) {
    return `Google returned ${data.reviews.length} recent reviews${data.reviewCount ? ` from ${data.reviewCount.toLocaleString()} total reviews` : ""}. Browse the latest comments and guest photos below.`;
  }

  const average = ratedReviews.reduce((sum, review) => sum + (review.rating ?? 0), 0) / ratedReviews.length;
  const positiveCount = ratedReviews.filter((review) => (review.rating ?? 0) >= 4).length;
  const photoReviewCount = data.reviews.filter((review) => review.images.length > 0).length;
  const profileRating = data.rating === null ? "" : ` The overall Google rating is ${data.rating.toFixed(1)} out of 5${data.reviewCount ? ` across ${data.reviewCount.toLocaleString()} reviews` : ""}.`;
  const photoSummary = photoReviewCount > 0
    ? `${photoReviewCount} of these reviews include guest-posted photos.`
    : "No photos were attached to these recent reviews.";

  return `The ${ratedReviews.length} recent reviews shown average ${average.toFixed(1)} out of 5 stars, with ${positiveCount} rated four stars or higher. ${photoSummary}${profileRating}`;
}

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
  const [googleReviews, setGoogleReviews] = useState<GoogleReviewsResponse | null>(null);
  const [googleReviewsError, setGoogleReviewsError] = useState<string | null>(null);
  const [typedReviewSummary, setTypedReviewSummary] = useState("");
  const prefersReducedMotion = useReducedMotion();
  const reviewSummary = googleReviews ? createReviewSummary(googleReviews) : "";
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  const heroY = useTransform(scrollYProgress, [0, 0.25], [0, -60]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReviews() {
      try {
        const response = await fetch("/api/reviews", { signal: controller.signal });
        const payload: unknown = await response.json();
        if (!response.ok) {
          throw new Error(isRecord(payload) && typeof payload.error === "string" ? payload.error : "Unable to load Google reviews.");
        }
        if (!isGoogleReviewsResponse(payload)) throw new Error("Google reviews returned an unexpected response.");
        setGoogleReviews(payload);
      } catch (error) {
        if (controller.signal.aborted) return;
        setGoogleReviewsError(error instanceof Error ? error.message : "Unable to load Google reviews.");
      }
    }

    void loadReviews();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!reviewSummary) {
      setTypedReviewSummary("");
      return;
    }
    if (prefersReducedMotion) {
      setTypedReviewSummary(reviewSummary);
      return;
    }

    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTypedReviewSummary(reviewSummary.slice(0, index));
      if (index >= reviewSummary.length) window.clearInterval(timer);
    }, 22);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, reviewSummary]);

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
            <h2 id="reviews-title" className="mt-1 font-display text-2xl font-extrabold md:text-3xl">Google reviews from our guests</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
          {googleReviews && (
            <>
              <p className="mt-5 text-sm font-semibold text-pita/80">
                Google rating: {googleReviews.rating === null ? "Not available" : `${googleReviews.rating.toFixed(1)} / 5`}
                {googleReviews.reviewCount !== null && ` · ${googleReviews.reviewCount.toLocaleString()} reviews`}
              </p>
              {googleReviews.reviews.length > 0 ? (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {googleReviews.reviews.map((review) => (
                    <article key={review.id} className="flex flex-col rounded-2xl border border-pita/10 bg-char/50 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-semibold">{review.author}</h3>
                        {review.rating !== null && (
                          <span className="shrink-0 text-sm font-bold text-saffron" aria-label={`${review.rating.toFixed(1)} out of 5 stars`}>
                            <span aria-hidden="true">★★★★★</span> {review.rating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      {review.date && <p className="mt-1 text-xs text-pita/50">{review.date}</p>}
                      {review.text && <p className="mt-3 text-sm leading-relaxed text-pita/80">“{review.text}”</p>}
                      {review.images.length > 0 && (
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {review.images.slice(0, 4).map((image, index) => (
                            <a key={`${review.id}-${index}`} href={image} target="_blank" rel="noopener noreferrer">
                              <img
                                src={image}
                                alt={`Photo ${index + 1} shared by ${review.author} in a Google review`}
                                loading="lazy"
                                decoding="async"
                                className="aspect-square w-full rounded-xl object-cover"
                              />
                            </a>
                          ))}
                        </div>
                      )}
                      {!review.text && review.images.length === 0 && <p className="mt-3 text-sm text-pita/60">Star rating only</p>}
                      <p className="mt-auto pt-3 text-xs text-pita/50">Google review</p>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-pita/70">No individual Google reviews were returned. Open Google to see the latest reviews.</p>
              )}
            </>
          )}
          {!googleReviews && !googleReviewsError && <p className="mt-5 text-sm text-pita/60" aria-live="polite">Loading the latest Google reviews…</p>}
          {googleReviewsError && (
            <p className="mt-5 text-sm text-red-300" role="alert">
              {googleReviewsError}{" "}
              <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="underline">Open Google reviews</a>
            </p>
          )}
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-full border border-pita/20 px-4 py-2 text-sm font-semibold text-pita/80 transition hover:border-saffron hover:text-saffron">
            Read all Google reviews ↗
          </a>
          <div className="mt-4 rounded-2xl border border-pita/10 bg-char/50 p-4 md:p-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-saffron">AI-style review snapshot</p>
            <p className="mt-2 min-h-6 leading-relaxed text-pita/85" aria-label={reviewSummary || "Summary of the latest Google reviews"}>
              {reviewSummary ? (
                <>
                  <span aria-hidden="true">{typedReviewSummary}</span>
                  {!prefersReducedMotion && typedReviewSummary.length < reviewSummary.length && (
                    <span aria-hidden="true" className="typing-caret ml-0.5 inline-block h-5 border-r-2 border-saffron align-middle" />
                  )}
                </>
              ) : (
                <span aria-live="polite">{googleReviewsError ? "The review summary will appear when Google reviews are available." : "Preparing a summary of the latest reviews…"}</span>
              )}
            </p>
            <p className="mt-2 text-xs text-pita/50">Auto-generated from the latest Google review ratings and posted photos. Ratings and reviews may change; open Google for the latest.</p>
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
