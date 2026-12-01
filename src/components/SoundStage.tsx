"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { soundtrack } from "@/data/projects";
import { createMorph, isShape, SHAPE_LABEL, type ShapeId } from "./morph3d";
import { createBuddy } from "./buddy3d";

/**
 * Fundo de osciloscópio + módulo de transporte (player).
 * - Sem música: o traço "respira" com ondas sintéticas.
 * - Com música: lê a forma de onda e o espectro reais (Web Audio AnalyserNode).
 * - Um objeto 3D em traço vetorial (morph3d.ts) que se molda à seção visível (data-morph)
 *   e ao elemento sob o mouse (data-morph-hover): alto-falante, toca-discos, barras, fita,
 *   fone, envelope. No hero ele fica grande no fundo; ao rolar, voa para a faixa vazia à
 *   direita dos módulos (ou, sem espaço, para o monitor do canto). Sempre atrás do texto.
 * Fica no layout, então a música continua entre as páginas. Nunca toca sozinha.
 */
const INTERACTIVE = "a, button, input, [role='button'], .album, .led-module, .lcd, [data-morph-hover]";
const POINTS = 220;
const BANDS = 56;
const VU = 10;

export default function SoundStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const dockCanvasRef = useRef<HTMLCanvasElement>(null);
  const dockLabelRef = useRef<HTMLSpanElement>(null);
  const vuRef = useRef<HTMLSpanElement>(null);
  const graph = useRef<{ ctx: AudioContext; analyser: AnalyserNode; wave: Uint8Array; freq: Uint8Array } | null>(null);
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);

  // Só mostra o player se o arquivo existir (ele fica fora do git)
  useEffect(() => {
    fetch(soundtrack.src, { method: "HEAD" })
      .then((r) => setAvailable(r.ok))
      .catch(() => setAvailable(false));
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const toggle = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!graph.current) {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.82;
      ctx.createMediaElementSource(audio).connect(analyser);
      analyser.connect(ctx.destination);
      graph.current = {
        ctx,
        analyser,
        wave: new Uint8Array(analyser.fftSize),
        freq: new Uint8Array(analyser.frequencyBinCount),
      };
    }
    if (graph.current.ctx.state === "suspended") await graph.current.ctx.resume();
    if (audio.paused) {
      await audio.play();
      setPlaying(true);
    } else {
      audio.pause();
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    const dock = dockRef.current;
    const dockCanvas = dockCanvasRef.current;
    const mc = dockCanvas?.getContext("2d");
    if (!dock || !dockCanvas || !mc) return;
    let dockBox = { x: 0, y: 0, size: 0 };
    let label = "";
    let gutterStart = 0;
    let gutterLeft = 0;
    const buddy = createBuddy();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let energy = 0;
    let last = 0;
    let bassAvg = 0;
    let beatCooldown = 0;
    let scrollVel = 0;
    let lastScroll = window.scrollY;
    const bands = new Float32Array(BANDS);
    const morph = createMorph();
    let frame = 0;
    let sectionShape: ShapeId = "speaker";
    const pointer = { x: 0.5, y: 0.5, active: false };
    let focusEl: Element | null = null;

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX / w;
      pointer.y = e.clientY / h;
      pointer.active = true;
    };
    const onLeave = () => { pointer.active = false; };
    const onOver = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE) ?? null;
      if (el !== focusEl) {
        focusEl = el;
        if (el) morph.punch(0.35);
      }
    };
    const onDown = (e: PointerEvent) => {
      const hit = (e.target as Element | null)?.closest?.(INTERACTIVE);
      morph.punch(hit ? 1 : 0.6, true);
    };
    const onFocusIn = (e: FocusEvent) => {
      const el = (e.target as Element | null)?.closest?.(INTERACTIVE) ?? null;
      if (el && el.matches(":focus-visible")) { focusEl = el; morph.punch(0.35); }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      const r = dockCanvas.getBoundingClientRect();
      dockBox = { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width };
      dockCanvas.width = Math.round(r.width * dpr);
      dockCanvas.height = Math.round(r.height * dpr);
      mc.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const t = now / 1000;
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      const g = graph.current;
      const live = !!g && audioRef.current && !audioRef.current.paused;
      if (live) {
        g.analyser.getByteTimeDomainData(g.wave as Uint8Array<ArrayBuffer>);
        g.analyser.getByteFrequencyData(g.freq as Uint8Array<ArrayBuffer>);
      }

      // Energia dos graves (suavizada) modula brilho e amplitude
      let bass = 0;
      if (live) {
        for (let i = 2; i < 24; i++) bass += g.freq[i];
        bass /= 22 * 255;
      }
      energy += ((live ? bass : 0.08) - energy) * 0.12;

      // Batida: graves acima da média recente → pulso no falante
      let kick = 0;
      bassAvg += (bass - bassAvg) * 0.04;
      beatCooldown -= dt;
      if (live && bass > 0.28 && bass > bassAvg * 1.25 && beatCooldown <= 0) {
        kick = Math.min(1, (bass - bassAvg) * 4);
        beatCooldown = 0.28;
        morph.punch(0.4 + kick * 0.5, true);
      }

      const sy = window.scrollY;
      scrollVel += (sy - lastScroll - scrollVel) * 0.2;
      lastScroll = sy;

      c.clearRect(0, 0, w, h);

      // Grade fina de osciloscópio
      c.strokeStyle = "rgba(21,21,21,0.045)";
      c.lineWidth = 1;
      c.beginPath();
      for (let x = 0; x <= w; x += 80) { c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, h); }
      for (let y = 0; y <= h; y += 80) { c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); }
      c.stroke();

      // Traço principal (forma de onda)
      const mid = h * 0.5;
      const amp = Math.min(h * (0.06 + energy * 0.16), w * 0.22);
      const sample = (i: number) => {
        if (live) {
          // média de uma janela de amostras: traço de osciloscópio, não ruído
          const at = Math.floor((i / POINTS) * g.wave.length);
          let s = 0;
          let n = 0;
          for (let k = Math.max(0, at - 6); k < Math.min(g.wave.length, at + 6); k++) { s += g.wave[k]; n++; }
          return (s / n - 128) / 128;
        }
        const x = i / POINTS;
        return 0.55 * Math.sin(x * 9 + t * 1.3) * Math.sin(x * 2.2 - t * 0.4) + 0.2 * Math.sin(x * 31 + t * 2.1);
      };
      // Elemento em foco: centro dele na tela (some se saiu da página)
      let focus: { x: number; y: number } | null = null;
      if (focusEl && focusEl.isConnected) {
        const r = focusEl.getBoundingClientRect();
        if (r.bottom > 0 && r.top < h) focus = { x: (r.left + r.width / 2) / w, y: (r.top + r.height / 2) / h };
      } else focusEl = null;

      const hoverEl = focusEl?.closest("[data-morph-hover]") as HTMLElement | null;
      const hoverShape = hoverEl?.dataset.morphHover;

      // Forma: seção no meio da tela (a cada 8 quadros) e, por cima, o elemento sob o mouse
      if (frame++ % 8 === 0) {
        const probe = h * 0.45;
        let found: string | undefined;
        document.querySelectorAll<HTMLElement>("[data-morph]").forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top <= probe && r.bottom >= probe) found = el.dataset.morph;
        });
        sectionShape = isShape(found) ? found : location.pathname === "/" ? "speaker" : "vinyl";
        const main = document.querySelector("main");
        const mr = main?.getBoundingClientRect();
        gutterStart = mr ? mr.right - 8 : w;
        gutterLeft = mr ? mr.left + 8 : 0;
      }
      morph.setShape(isShape(hoverShape) ? hoverShape : sectionShape);

      // Hero → lateral: p = 0 com o hero na tela, 1 depois de rolar (ou fora da home)
      const hero = document.querySelector<HTMLElement>(".hero[data-morph]");
      let p = 1;
      if (hero) {
        const r = hero.getBoundingClientRect();
        p = Math.max(0, Math.min(1, -r.top / (r.height * 0.55)));
      }
      const fly = p * p * (3 - 2 * p);
      const narrow = w < 800;
      const big = {
        x: w * (narrow ? 0.5 : 0.6),
        y: h * 0.52 + Math.sin(t * 0.5) * 6,
        size: Math.min(w, h) * (narrow ? 0.42 : 0.36),
      };
      // Destino: a faixa vazia à direita dos módulos; sem espaço, o monitor do canto
      const gutter = w - gutterStart;
      const side = gutter >= 240;
      const dest = side
        ? { x: gutterStart + gutter / 2, y: h * 0.5 + Math.sin(t * 0.5) * 6, size: Math.min(gutter * 0.36, h * 0.3) }
        : { x: dockBox.x, y: dockBox.y, size: dockBox.size * 0.34 };
      const lerp = (a: number, b: number) => a + (b - a) * fly;
      const at = { x: lerp(big.x, dest.x), y: lerp(big.y, dest.y), size: lerp(big.size, dest.size) };

      morph.update({
        t,
        dt,
        bass: live ? bass : 0.04 + 0.03 * Math.sin(t * 1.7),
        kick,
        energy,
        wave: (u) => sample(Math.floor(u * POINTS)),
        band: (u) => bands[Math.min(BANDS - 1, Math.floor(u * BANDS))] ?? 0,
        pointer,
        focus,
        scrollVel,
        origin: { x: at.x / w, y: at.y / h },
      });
      // No fundo (atrás dos módulos). Na lateral o traço fica um pouco mais forte.
      morph.render(c, { cx: at.x, cy: at.y, size: at.size, ink: [21, 21, 21], gain: 1 + fly * (side ? 1.2 : 0), alpha: side ? 1 : 1 - fly });
      // Busto do Daniel na faixa da esquerda: entra junto com o objeto da direita
      if (side && gutterLeft >= 240) {
        const place = { cx: gutterLeft / 2, cy: h * 0.54, size: Math.min(gutterLeft * 0.82, h * 0.42), alpha: fly };
        const binp = {
          t,
          dt,
          bass: live ? bass : 0,
          energy: live ? energy : 0,
          music: !!live,
          shape: morph.shape,
          pointer,
          origin: { x: place.cx / w, y: place.cy / h },
        };
        buddy.update(binp);
        buddy.render(c, place, binp);
      }
      // Monitor (só quando não há lateral): traço claro sobre o display escuro
      const on = !side && p > 0.6;
      dock.classList.toggle("is-on", on);
      mc.clearRect(0, 0, dockBox.size, dockBox.size);
      if (on) {
        const s2 = dockBox.size;
        morph.render(mc, { cx: s2 / 2, cy: s2 / 2, size: s2 * 0.34, ink: [233, 230, 220], gain: 3.4, alpha: Math.min(1, (p - 0.6) / 0.4) });
      }
      const name = SHAPE_LABEL[morph.shape];
      if (name !== label && dockLabelRef.current) dockLabelRef.current.textContent = label = name;

      // Traço principal (forma de onda)
      for (const [color, width, offset] of [
        [`rgba(255,91,46,${0.16 + energy * 0.28})`, 2, 0],
        ["rgba(21,21,21,0.07)", 1, 10],
      ] as const) {
        c.strokeStyle = color;
        c.lineWidth = width;
        c.beginPath();
        for (let i = 0; i <= POINTS; i++) {
          const x = (i / POINTS) * w;
          const y = mid + offset + sample(i) * amp;
          if (i === 0) c.moveTo(x, y);
          else c.lineTo(x, y);
        }
        c.stroke();
      }

      // Espectro em dot-matrix na base da tela
      const step = w / BANDS;
      const dot = Math.max(3, Math.min(5, step * 0.22));
      const maxRows = Math.floor((h * 0.11) / (dot * 2));
      for (let b = 0; b < BANDS; b++) {
        let v: number;
        if (live) {
          // bandas em escala logarítmica (graves com mais resolução)
          const lo = Math.floor(Math.pow(b / BANDS, 2) * 400) + 1;
          const hi = Math.floor(Math.pow((b + 1) / BANDS, 2) * 400) + 2;
          let s = 0;
          for (let i = lo; i < hi; i++) s += g.freq[i];
          v = s / ((hi - lo) * 255);
        } else {
          v = 0.08 + 0.06 * Math.sin(b * 0.5 + t * 1.6) + 0.04 * Math.sin(b * 1.7 - t);
        }
        bands[b] += (v - bands[b]) * 0.25;
        const rows = Math.max(1, Math.round(bands[b] * maxRows));
        const x = b * step + step / 2;
        for (let r = 0; r < rows; r++) {
          const top = r === rows - 1 && rows > 2;
          c.fillStyle = top ? `rgba(255,91,46,${0.25 + energy * 0.3})` : "rgba(21,21,21,0.06)";
          c.fillRect(x - dot / 2, h - 14 - r * dot * 2, dot, dot);
        }
      }

      // VU do módulo de transporte
      const vu = vuRef.current;
      if (vu) {
        const lit = live ? Math.round(Math.min(1, energy * 1.15) * VU) : 0;
        for (let i = 0; i < vu.children.length; i++) vu.children[i].classList.toggle("on", i < lit);
      }
    };

    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("focusin", onFocusIn);
    if (reduced) draw(0);
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="scope-bg" aria-hidden />
      {/* Monitor: só em telas sem faixa lateral livre */}
      <div ref={dockRef} className="monitor" aria-hidden>
        <canvas ref={dockCanvasRef} className="monitor-screen" />
        <span className="monitor-label"><i className="led" /> <span ref={dockLabelRef} /></span>
      </div>
      {available && (
        <div className={`transport${playing ? " is-playing" : ""}`} role="region" aria-label="Trilha do site">
          <audio ref={audioRef} src={soundtrack.src} preload="none" loop onPause={() => setPlaying(false)} onPlay={() => setPlaying(true)} />
          <button type="button" className="transport-key" onClick={toggle} aria-label={playing ? "Pausar a música" : "Tocar a música"}>
            <i className={playing ? "icon-pause" : "icon-play"} aria-hidden />
          </button>
          <div className="transport-info">
            <span className="transport-label"><i className="led" aria-hidden /> {playing ? "Tocando" : "Trilha"}</span>
            <strong>{soundtrack.title}</strong>
            <span className="transport-artist">
              {soundtrack.artist} ·{" "}
              <a href={soundtrack.credit.url} target="_blank" rel="noreferrer">{soundtrack.credit.source}</a>
            </span>
          </div>
          <span className="transport-vu" ref={vuRef} aria-hidden>
            {Array.from({ length: VU }).map((_, i) => <i key={i} />)}
          </span>
          <input
            className="transport-vol"
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Volume"
          />
        </div>
      )}
    </>
  );
}
