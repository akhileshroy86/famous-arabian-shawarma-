"use client";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
export default function QR() {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const n = 20; // keep equal to TABLE_COUNT
  return (
    <main className="p-6">
      <h1 className="font-display text-3xl font-extrabold print:hidden">Table QR codes</h1>
      <button onClick={() => window.print()} className="my-4 rounded-full bg-saffron px-5 py-2 font-semibold text-char print:hidden">Print</button>
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {Array.from({ length: n }, (_, i) => i + 1).map((t) => (
          <figure key={t} className="break-inside-avoid rounded-2xl bg-white p-4 text-center text-black">
            {origin && <QRCodeSVG value={`${origin}/t/${t}`} size={160} className="mx-auto" />}
            <figcaption className="mt-2 font-display text-xl font-bold">Table {t}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
