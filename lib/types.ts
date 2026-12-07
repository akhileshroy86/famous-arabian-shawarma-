export type Status = "new" | "preparing" | "ready" | "served";
export interface MenuItem { id: string; cat: string; name: string; price: number; veg: boolean; desc: string; tag?: string; available: boolean }
export interface OrderLine { id: string; name: string; price: number; qty: number }
export interface Order { id: string; table: string; items: OrderLine[]; total: number; note: string; status: Status; createdAt: number }
export type StreamEvent =
  | { type: "order"; order: Order }
  | { type: "menu"; id: string; available: boolean };
export interface OrderInput { table: string | number; items: { id: string; qty: number }[]; note?: string }
