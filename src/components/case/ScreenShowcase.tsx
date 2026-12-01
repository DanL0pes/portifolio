"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type Screen = { title: string; caption: string; src?: string };

const INTERVAL = 5000;

/** Galeria de telas: troca sozinha (pausa no hover/foco), com abas e barra de progresso. */
export default function ScreenShowcase({ screens, project }: { screens: Screen[]; project: string }) {
  const items = screens.filter((s) => s.src);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (paused || reduced || items.length < 2) return;
    const id = setTimeout(() => setActive((i) => (i + 1) % items.length), INTERVAL);
    return () => clearTimeout(id);
  }, [active, paused, reduced, items.length]);

  if (!items.length) return null;
  const current = items[active];

  return (
    <div
      className="showcase"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="showcase-tabs mono" role="tablist" aria-label={`Telas do ${project}`}>
        {items.map((s, i) => (
          <button
            key={s.title}
            role="tab"
            aria-selected={i === active}
            className="showcase-tab"
            onClick={() => setActive(i)}
          >
            <span>{String(i + 1).padStart(2, "0")}</span> {s.title}
            {i === active && !reduced && (
              <i
                key={`${active}-${paused}`}
                className="showcase-progress"
                style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: paused ? "paused" : "running" }}
                aria-hidden
              />
            )}
          </button>
        ))}
      </div>

      <div className="screen showcase-frame">
        <div className="screen-bar" aria-hidden>
          <i /><i /><i />
          <span className="mono">stockflow / {current.title.toLowerCase()}</span>
        </div>
        <div className="showcase-stage">
          {items.map((s, i) => (
            <Image
              key={s.src}
              src={s.src!}
              alt={`${project}: tela de ${s.title}`}
              width={2880}
              height={1800}
              sizes="(max-width: 1240px) 100vw, 1144px"
              className="showcase-img"
              data-active={i === active || undefined}
              priority={i === 0}
            />
          ))}
        </div>
      </div>
      <p className="showcase-caption" aria-live="polite">
        <strong>{current.title}.</strong> {current.caption}
      </p>
    </div>
  );
}
