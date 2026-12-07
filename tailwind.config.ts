import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { char: "#16110E", ember: "#241A14", pita: "#F4E4C1", sumac: "#C9341F", saffron: "#F2A413", garlic: "#FFF8EA" },
    fontFamily: { display: ["var(--font-display)"], body: ["var(--font-body)"] },
  } },
};
export default config;
