"use client";
import { useEffect, useRef } from "react";
import type { StreamEvent } from "./types";
export function useStream(url: string, onEvent: (e: StreamEvent) => void): void {
  const cb = useRef(onEvent); cb.current = onEvent;
  useEffect(() => {
    const es = new EventSource(url); // auto-reconnects on drops
    es.onmessage = (e: MessageEvent<string>) => cb.current(JSON.parse(e.data) as StreamEvent);
    return () => es.close();
  }, [url]);
}
export const inr = (n: number): string => "₹" + n.toLocaleString("en-IN");
