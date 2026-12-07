// In-memory store: O(1) Map lookups, push updates via SSE (no polling), debounced disk persistence.
// Single-instance only. For multi-instance/serverless, swap persist/broadcast for Postgres + Redis pub/sub.
import fs from "node:fs";
import path from "node:path";
import { SEED_MENU } from "./seed";
import type { MenuItem, StreamEvent } from "./types";

export interface Subscriber { send: (msg: string) => void }
interface State { menu: Map<string, MenuItem>; subs: Set<Subscriber>; timer: ReturnType<typeof setTimeout> | null }
interface Saved { menu?: MenuItem[] }

const FILE = path.join(process.cwd(), ".data.json");
function load(): Saved | null { try { return JSON.parse(fs.readFileSync(FILE, "utf8")) as Saved; } catch { return null; } }
function init(): State {
  const saved = load();
  return {
    menu: new Map((saved?.menu ?? SEED_MENU).map((m) => [m.id, m])),
    subs: new Set(), timer: null,
  };
}
const g = globalThis as unknown as { __shawarma?: State };
const S: State = (g.__shawarma ??= init());

function persist(): void {
  if (S.timer) clearTimeout(S.timer);
  S.timer = setTimeout(() => {
    const data = JSON.stringify({ menu: [...S.menu.values()] });
    fs.writeFile(FILE, data, () => {});
  }, 300);
}

export function broadcast(evt: StreamEvent): void {
  const msg = `data: ${JSON.stringify(evt)}\n\n`;
  for (const sub of S.subs) {
    try { sub.send(msg); } catch { S.subs.delete(sub); }
  }
}
export function subscribe(sub: Subscriber): () => void { S.subs.add(sub); return () => { S.subs.delete(sub); }; }

export const getMenu = (): MenuItem[] => [...S.menu.values()];

export function setAvailability(id: string, available: boolean): MenuItem | null {
  const m = S.menu.get(id); if (!m) return null;
  m.available = available; persist(); broadcast({ type: "menu", id, available });
  return m;
}
