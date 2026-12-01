"use client";

import { useEffect, useRef, useState } from "react";

/** Marca o bloco com data-in quando entra na tela; o CSS cuida da animação. */
export default function Reveal({
  children,
  className = "",
  as: Tag = "div",
  threshold = 0.2,
  id,
  morph,
}: {
  id?: string;
  /** forma do objeto 3D do fundo enquanto a seção está no meio da tela */
  morph?: string;
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "figure";
  threshold?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return (
    // @ts-expect-error ref genérico para as tags permitidas
    <Tag ref={ref} id={id} className={`reveal ${className}`} data-in={inView || undefined} data-morph={morph}>
      {children}
    </Tag>
  );
}
