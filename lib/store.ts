// In-memory store: O(1) Map lookups, push updates via SSE (no polling), debounced disk persistence.
// Single-instance only. For multi-instance/serverless, swap persist/broadcast for Postgres + Redis pub/sub.
import fs from "node:fs";
import path from "node:path";
import { SEED_MENU } from "./seed";
import type { MenuItem, Order, OrderInput, OrderLine, Status, StreamEvent } from "./types";

export interface Subscriber { table?: string; send: (msg: string) => void }
interface State { menu: Map<string, MenuItem>; orders: Map<string, Order>; subs: Set<Subscriber>; seq: number; timer: ReturnType<typeof setTimeout> | null }
interface Saved { menu?: MenuItem[]; orders?: Order[]; seq?: number }

const FILE = path.join(process.cwd(), ".data.json");
function load(): Saved | null { try { return JSON.parse(fs.readFileSync(FILE, "utf8")) as Saved; } catch { return null; } }
function init(): State {
  const saved = load();
  return {
    menu: new Map((saved?.menu ?? SEED_MENU).map((m) => [m.id, m])),
    orders: new Map((saved?.orders ?? []).map((o) => [o.id, o])),
    subs: new Set(), seq: saved?.seq ?? 0, timer: null,
  };
}
const g = globalThis as unknown as { __shawarma?: State };
const S: State = (g.__shawarma ??= init());

function persist(): void {
  if (S.timer) clearTimeout(S.timer);
  S.timer = setTimeout(() => {
    const data = JSON.stringify({ menu: [...S.menu.values()], orders: [...S.orders.values()].slice(-2000), seq: S.seq });
    fs.writeFile(FILE, data, () => {});
  }, 300);
}

export function broadcast(evt: StreamEvent): void {
  const msg = `data: ${JSON.stringify(evt)}\n\n`;
  for (const sub of S.subs) {
    // menu events go to everyone; order events go to admins (no table) and the matching table
    if (sub.table === undefined || evt.type === "menu" || sub.table === evt.order.table) {
      try { sub.send(msg); } catch { S.subs.delete(sub); }
    }
  }
}
export function subscribe(sub: Subscriber): () => void { S.subs.add(sub); return () => { S.subs.delete(sub); }; }

export const getMenu = (): MenuItem[] => [...S.menu.values()];
export const getOrders = (): Order[] => [...S.orders.values()].sort((a, b) => b.createdAt - a.createdAt);
export const ordersForTable = (t: string | number): Order[] =>
  getOrders().filter((o) => o.table === String(t) && o.status !== "served").slice(0, 10);

export function setAvailability(id: string, available: boolean): MenuItem | null {
  const m = S.menu.get(id); if (!m) return null;
  m.available = available; persist(); broadcast({ type: "menu", id, available });
  return m;
}

export const STATUSES: readonly Status[] = ["new", "preparing", "ready", "served"];

export function createOrder({ table, items, note }: OrderInput): Order {
  // Never trust client prices: rebuild every line from the server menu.
  const lines: OrderLine[] = []; let total = 0;
  for (const { id, qty } of items) {
    const m = S.menu.get(id);
    const q = Math.min(Math.max(Math.trunc(Number(qty)) || 0, 0), 20);
    if (!m || !m.available || !q) throw new Error(`Item unavailable: ${m?.name ?? id}`);
    lines.push({ id, name: m.name, price: m.price, qty: q }); total += m.price * q;
  }
  if (!lines.length) throw new Error("Empty order");
  const order: Order = { id: `O${++S.seq}`, table: String(table), items: lines, total, note: String(note ?? "").slice(0, 200), status: "new", createdAt: Date.now() };
  S.orders.set(order.id, order); persist(); broadcast({ type: "order", order });
  return order;
}

export function setStatus(id: string, status: string): Order | null {
  const o = S.orders.get(id);
  if (!o || !(STATUSES as readonly string[]).includes(status)) return null;
  o.status = status as Status; persist(); broadcast({ type: "order", order: o });
  return o;
}
