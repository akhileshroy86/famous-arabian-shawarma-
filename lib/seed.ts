import type { MenuItem } from "./types";
// PLACEHOLDER MENU. Only the Chicken Shawarma (Rumali) ₹145 comes from a public listing.
// Replace with the real menu card; availability can be toggled from /admin.
export const CATEGORIES = ["Shawarma", "Rolls & Plates", "Sides", "Drinks"] as const;
export const SEED_MENU: MenuItem[] = [
  { id: "s1", cat: "Shawarma", name: "Chicken Shawarma (Rumali)", price: 145, veg: false, desc: "Thin rumali roti, garlic mayo, pickled veg.", tag: "Bestseller", available: true },
  { id: "s2", cat: "Shawarma", name: "Chicken Shawarma (Khubus)", price: 130, veg: false, desc: "Soft pita, toum, fries inside.", available: true },
  { id: "s3", cat: "Shawarma", name: "Special Chicken Shawarma", price: 175, veg: false, desc: "Double meat, extra sauce, jalapeño.", tag: "Spicy", available: true },
  { id: "s4", cat: "Shawarma", name: "Paneer Shawarma", price: 120, veg: true, desc: "Grilled paneer, hummus, crunchy slaw.", available: true },
  { id: "r1", cat: "Rolls & Plates", name: "Shawarma Plate", price: 210, veg: false, desc: "Sliced chicken, rice, salad, garlic dip.", available: true },
  { id: "r2", cat: "Rolls & Plates", name: "Falafel Wrap", price: 110, veg: true, desc: "Chickpea falafel, tahini, pickles.", available: true },
  { id: "d1", cat: "Sides", name: "Loaded Fries", price: 99, veg: true, desc: "Crisp fries, cheese, peri-peri.", available: true },
  { id: "d2", cat: "Sides", name: "Hummus & Bread", price: 90, veg: true, desc: "Creamy hummus, olive oil, warm bread.", available: true },
  { id: "k1", cat: "Drinks", name: "Mint Lemonade", price: 60, veg: true, desc: "Fresh mint, lime, chilled.", available: true },
  { id: "k2", cat: "Drinks", name: "Soft Drink", price: 40, veg: true, desc: "Cola, lemon or orange.", available: true },
];
