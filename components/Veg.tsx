export default function Veg({ veg }: { veg: boolean }) {
  return <span className={`h-3 w-3 shrink-0 rounded-sm border-2 ${veg ? "border-green-500" : "border-sumac"}`} role="img" aria-label={veg ? "Veg" : "Non-veg"} />;
}
