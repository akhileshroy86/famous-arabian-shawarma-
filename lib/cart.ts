"use client";
import { create } from "zustand";
interface CartState { qty: Record<string, number>; add: (id: string) => void; sub: (id: string) => void; clear: () => void }
export const useCart = create<CartState>((set) => ({
  qty: {}, // { itemId: n } -> O(1) updates
  add: (id) => set((s) => ({ qty: { ...s.qty, [id]: Math.min((s.qty[id] ?? 0) + 1, 20) } })),
  sub: (id) => set((s) => { const q = { ...s.qty }; if ((q[id] ?? 0) <= 1) delete q[id]; else q[id] -= 1; return { qty: q }; }),
  clear: () => set({ qty: {} }),
}));
