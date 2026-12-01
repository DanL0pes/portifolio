"use client";

import { useEffect, useRef, useState } from "react";

type Link = { label: string; href: string };

/**
 * Computador do contato: monitor com um terminal que "roda" quando entra na tela.
 * O conteúdo vem do `profile` (projects.ts); campos vazios não aparecem.
 * Sem movimento reduzido, a sessão é digitada linha a linha; com ele, aparece pronta.
 */
export default function ContactComputer({ email, linkedin, github }: { email?: string; linkedin?: string; github: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const rig = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [clock, setClock] = useState("--:--");

  const short = (href: string) => href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const fields: (Link & { key: string })[] = [
    email ? { key: "email", label: email, href: `mailto:${email}` } : null,
    linkedin ? { key: "linkedin", label: short(linkedin).replace("linkedin.com/", ""), href: linkedin } : null,
    { key: "github", label: short(github).replace("github.com/", ""), href: github },
  ].filter(Boolean) as (Link & { key: string })[];

  // linhas da sessão: cada passo revela uma
  const total = 4;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStep(total);
      return;
    }
    let timer: number | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        let s = 0;
        const tick = () => {
          s += 1;
          setStep(s);
          if (s < total) timer = window.setTimeout(tick, s === 1 ? 700 : 900);
        };
        timer = window.setTimeout(tick, 400);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  // o monitor gira de leve na direção do mouse
  useEffect(() => {
    const el = rig.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)));
        el.style.setProperty("--ry", `${-16 + dx * 12}deg`);
        el.style.setProperty("--rx", `${8 - dy * 6}deg`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // hora de São Paulo no rodapé da tela
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    const update = () => setClock(fmt.format(new Date()));
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, []);

  const prompt = <span className="term-prompt" aria-hidden>daniel@sp:~$ </span>;

  return (
    <div className="computer" ref={ref}>
      <div className="computer-rig" ref={rig}>
      <div className="computer-monitor">
        {/* gabinete: fundo e laterais para o monitor ter volume */}
        <span className="cm-face cm-back" aria-hidden />
        <span className="cm-face cm-left" aria-hidden />
        <span className="cm-face cm-right" aria-hidden />
        <span className="cm-face cm-top" aria-hidden />
        <span className="cm-face cm-bottom" aria-hidden />
        <div className="computer-bar mono" aria-hidden>
          <span><i className="led" />Terminal</span>
          <span>DL-06</span>
        </div>
        <div className="computer-screen">
          <div className="term" role="group" aria-label="Contato em formato de terminal">
            <p className="term-line" data-on={step >= 1 || undefined}>
              {prompt}<span className="term-cmd">whoami</span>
            </p>
            <p className="term-out" data-on={step >= 1 || undefined}>Daniel Lopes · dev full stack · São Paulo, BR</p>

            <p className="term-line" data-on={step >= 2 || undefined}>
              {prompt}<span className="term-cmd">cat contato.json</span>
            </p>
            <div className="term-out term-json" data-on={step >= 3 || undefined}>
              <span>{"{"}</span>
              {fields.map((f, n) => (
                <span key={f.key} className="term-field">
                  {"  "}<b>&quot;{f.key}&quot;</b>: <a href={f.href} {...(f.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>&quot;{f.label}&quot;</a>
                  ,
                </span>
              ))}
              <span className="term-field">{"  "}<b>&quot;stack&quot;</b>: [&quot;Java Spring&quot;, &quot;Node.js&quot;, &quot;Python&quot;]</span>
              <span>{"}"}</span>
            </div>

            <p className="term-line" data-on={step >= 4 || undefined}>
              {prompt}<span className="term-caret" aria-hidden />
            </p>
          </div>
          <div className="computer-status mono" aria-hidden>
            <span>São Paulo {clock}</span>
            <span>UTF-8 · pt-BR</span>
          </div>
        </div>
        <div className="computer-chin" aria-hidden>
          <i className="computer-power" />
          <span className="computer-vents" />
        </div>
      </div>
      <div className="computer-stand" aria-hidden />
      <div className="computer-base" aria-hidden />
      </div>
      <div className="computer-shadow" aria-hidden />
    </div>
  );
}
