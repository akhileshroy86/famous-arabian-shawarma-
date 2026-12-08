import type { MenuItem } from "./types";
export const CATEGORIES = ["Shawarmas & Breads", "Kebabs & Grilled Chicken"] as const;
export const SEED_MENU: MenuItem[] = [
  { id: "double-chicken", cat: "Shawarmas & Breads", name: "Double Chicken (Shawarma)", price: 160, veg: false, desc: "Double chicken shawarma.", available: true },
  { id: "special-chicken-shawarma", cat: "Shawarmas & Breads", name: "Special (Spl.) Chicken Shawarma", price: 110, veg: false, desc: "Special chicken shawarma.", tag: "Special", available: true },
  { id: "bbq-kebab-shawarma", cat: "Shawarmas & Breads", name: "BBQ Kebab Shawarma", price: 110, veg: false, desc: "BBQ kebab shawarma.", available: true },
  { id: "mini-shawarma", cat: "Shawarmas & Breads", name: "Mini Shawarma", price: 70, veg: false, desc: "Mini shawarma.", available: true },
  { id: "veg-shawarma", cat: "Shawarmas & Breads", name: "Veg Shawarma", price: 70, veg: true, desc: "Vegetarian shawarma.", available: true },
  { id: "rumali-roti", cat: "Shawarmas & Breads", name: "Rumali Roti", price: 15, veg: true, desc: "Fresh rumali roti.", available: true },
  { id: "big-leg-piece", cat: "Kebabs & Grilled Chicken", name: "Big Leg Piece (1 pc)", price: 110, veg: false, desc: "1 pc big leg piece.", available: true },
  { id: "wings", cat: "Kebabs & Grilled Chicken", name: "Wings (5 pcs)", price: 110, veg: false, desc: "5 pcs chicken wings.", available: true },
  { id: "zafrani-kebab", cat: "Kebabs & Grilled Chicken", name: "Zafrani Kebab / Kabab (7 pcs)", price: 70, veg: false, desc: "7 pcs zafrani kebab / kabab.", available: true },
  { id: "reshmi-kebab", cat: "Kebabs & Grilled Chicken", name: "Reshmi Kebab / Kabab (7 pcs)", price: 70, veg: false, desc: "7 pcs reshmi kebab / kabab.", available: true },
  { id: "hariyali-kebab", cat: "Kebabs & Grilled Chicken", name: "Hariyali / Haryali Kebab / Kabab (7 pcs)", price: 70, veg: false, desc: "7 pcs hariyali / haryali kebab / kabab.", available: true },
  { id: "chicken-tikka", cat: "Kebabs & Grilled Chicken", name: "Chicken Tikka (7 pcs)", price: 70, veg: false, desc: "7 pcs chicken tikka.", available: true },
  { id: "chicken-tangdi", cat: "Kebabs & Grilled Chicken", name: "Chicken Tangdi / Leg Piece (1 pc)", price: 50, veg: false, desc: "1 pc chicken tangdi / leg piece.", available: true },
];
