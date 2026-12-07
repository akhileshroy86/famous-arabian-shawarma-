// The showpiece: a rotating shawarma spit with rising steam. Pure CSS 3D, zero JS per frame.
export default function Spit() {
  return (
    <div className="relative mx-auto h-44 w-28 [perspective:600px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="steam absolute -top-2 h-6 w-1.5 rounded-full bg-pita/40 blur-[3px]" style={{ left: `${30 + i * 20}%`, animationDelay: `${i * 1.05}s` }} />
      ))}
      <div className="spit absolute inset-0">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const w = 104 - Math.abs(i - 2.5) * 6;
          return (
            <div key={i} className="absolute rounded-full" style={{ top: 8 + i * 24, width: w, height: 22, left: `calc(50% - ${w / 2}px)`,
              background: `linear-gradient(90deg,#7a2a12,${i % 2 ? "#c9561f" : "#e08a2c"},#7a2a12)` }} />
          );
        })}
      </div>
      <div className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 rounded bg-pita/40" />
    </div>
  );
}
