export interface MenuItem { id: string; cat: string; name: string; price: number; veg: boolean; desc: string; tag?: string; available: boolean }
export interface StreamEvent { type: "menu"; id: string; available: boolean }
