"use client";

import { useEffect, useRef, useState } from "react";

/** Conta de 0 até o valor quando aparece na tela. Valores não numéricos aparecem direto. */
export default function CountUp({ value, duration = 1200 }: { value: string; duration?: number }) {
  const target = Number(value);
  const numeric = Number.isFinite(target);
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(numeric ? "0" : value);

  useEffect(() => {
    const el = ref.current;
    if (!numeric || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - t0) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setShown(String(Math.round(target * eased)));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [numeric, target, value, duration]);

  return <strong ref={ref}>{shown}</strong>;
}
