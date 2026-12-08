import type { MenuItem } from "./types";
export const CATEGORIES = ["Shawarma", "Sides"] as const;
export const SEED_MENU: MenuItem[] = [
  { id: "double-chicken", cat: "Shawarma", name: "Double Chicken", price: 160, veg: false, desc: "Double chicken shawarma.", available: true },
  { id: "bbq-kebab-shawarma", cat: "Shawarma", name: "BBQ Kebab Shawarma", price: 110, veg: false, desc: "BBQ kebab shawarma.", available: true },
  { id: "special-chicken-shawarma", cat: "Shawarma", name: "Special Chicken Shawarma", price: 110, veg: false, desc: "Special chicken shawarma.", tag: "Special", available: true },
  { id: "mini-shawarma", cat: "Shawarma", name: "Mini Shawarma", price: 70, veg: false, desc: "Mini shawarma.", available: true },
  { id: "rumali-roti", cat: "Sides", name: "Rumali Roti", price: 15, veg: true, desc: "Fresh rumali roti.", available: true },
];
