"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tela de entrada da home: "DL." monta (letras sobem, ponto cai quicando),
 * abre para "Daniel Lopes." e a tela sobe revelando o site.
 *
 * - A animação é 100% CSS (sai sozinha mesmo sem JS).
 * - Um script inline no <head> (layout.tsx) marca html[data-intro]:
 *   "play" na primeira visita da sessão, "skip" nas seguintes ou com movimento reduzido.
 * - Enquanto toca, as animações do hero ficam pausadas e o scroll travado.
 * - Clique, tecla ou rolagem pulam a entrada.
 */
const KEY = "dl-intro-seen";

export default function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.intro !== "play") {
      setGone(true);
      return;
    }
    const el = ref.current;

    // A cortina começou a subir: libera o hero para animar por baixo dela
    const release = () => {
      try { sessionStorage.setItem(KEY, "1"); } catch {}
      html.dataset.intro = "done";
    };
    const finish = () => {
      release();
      setGone(true);
    };
    const skip = () => el?.classList.add("is-skipping");
    const isOut = (e: AnimationEvent) => e.target === el && e.animationName.startsWith("splash-out");
    const onStart = (e: AnimationEvent) => { if (isOut(e)) release(); };
    const onEnd = (e: AnimationEvent) => { if (isOut(e)) finish(); };

    el?.addEventListener("animationstart", onStart);
    el?.addEventListener("animationend", onEnd);
    window.addEventListener("keydown", skip);
    window.addEventListener("wheel", skip, { passive: true });
    window.addEventListener("touchmove", skip, { passive: true });
    const failsafe = setTimeout(finish, 5000);

    return () => {
      el?.removeEventListener("animationstart", onStart);
      el?.removeEventListener("animationend", onEnd);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
      clearTimeout(failsafe);
    };
  }, []);

  if (gone) return null;

  return (
    <div ref={ref} className="splash" aria-hidden onClick={() => ref.current?.classList.add("is-skipping")}>
      {/* O aparelho ligando: LED de energia, logo em dot-matrix, nome digitado e medidor de carga */}
      <div className="boot">
        <div className="module-bar">
          <span><i className="led boot-led" /> DL-00 · Power</span>
          <span className="boot-status">
            <b className="boot-status-a">boot</b>
            <b className="boot-status-b">pronto</b>
          </span>
        </div>
        <div className="boot-screen">
          <div className="boot-logo">DL<i className="boot-dot" /></div>
          <p className="boot-name">DANIEL LOPES</p>
          <div className="boot-meter">
            {Array.from({ length: 24 }).map((_, s) => (
              <i key={s} style={{ "--s": s } as React.CSSProperties} />
            ))}
          </div>
        </div>
        <div className="module-foot">
          <span>Full stack &amp; dados</span>
          <span>São Paulo</span>
        </div>
      </div>
    </div>
  );
}
