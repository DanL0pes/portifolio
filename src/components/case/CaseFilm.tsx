"use client";

import { Fragment, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { Film, FilmIcon, FilmScene } from "@/data/projects";

/**
 * Filme de apresentação (motion graphics) no lugar do encarte.
 * Cada cena é texto + uma "tela" do app redesenhada em HTML/CSS e animada (nada de vídeo: nítido em qualquer
 * tamanho, leve e acessível). Tudo escala com a largura do palco (unidades `cqw`), como um vídeo.
 * O relógio da cena só anda quando o filme está tocando e visível; CSS e números pausam juntos.
 */

type Clock = { now: () => number; still: boolean };
const ClockCtx = createContext<Clock>({ now: () => 0, still: true });
const MarkCtx = createContext<Film["mark"]>("box");

const MARKS: Record<Film["mark"], string> = {
  box: "M20 8.5 31 14.5v11L20 31.5 9 25.5v-11Z M9 14.5 20 20.5 31 14.5 M20 20.5v11",
  play: "M16.5 13.5v13l11-6.5Z",
  screen: "M10.5 12h19v12.5h-19Z M16 29h8 M20 24.5v4.5 M13 18.5h3.5l1.5-3 2.5 6 1.5-3H27",
  heart: "M20 30.5S9.5 24 9.5 16.8a5.3 5.3 0 0 1 10.5-1 5.3 5.3 0 0 1 10.5 1C30.5 24 20 30.5 20 30.5Z M20 13.5v9 M16.5 17h7",
};

const ICONS: Record<FilmIcon, ReactNode> = {
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2" pathLength={1} /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" pathLength={1} /></>,
  trace: <path d="M3 5h18 M6 10h12 M9 15h5 M12 20h7" pathLength={1} />,
  cloud: <><rect x="3" y="6" width="8" height="12" rx="2" pathLength={1} /><rect x="13" y="6" width="8" height="12" rx="2" pathLength={1} /></>,
  edge: <><circle cx="12" cy="12" r="8.5" pathLength={1} /><path d="M3.5 12h17 M12 3.5c2.6 2.4 2.6 14.6 0 17 M12 3.5c-2.6 2.4-2.6 14.6 0 17" pathLength={1} /></>,
  tenant: <><rect x="3" y="4" width="18" height="5" rx="1.5" pathLength={1} /><rect x="3" y="10.5" width="18" height="4" rx="1.5" pathLength={1} /><rect x="3" y="16" width="18" height="4" rx="1.5" pathLength={1} /></>,
  steps: <path d="M4 19h5v-5h5V9h6 M17 6l3 3-3 3" pathLength={1} />,
  funnel: <path d="M4 5h16l-6 7.5v5.5l-4 2v-7.5Z" pathLength={1} />,
  agents: <><circle cx="5" cy="12" r="2.5" pathLength={1} /><circle cx="12" cy="12" r="2.5" pathLength={1} /><circle cx="19" cy="12" r="2.5" pathLength={1} /><path d="M7.5 12h2 M14.5 12h2" pathLength={1} /></>,
  chart: <path d="M4 4v16h16 M7 15l4-4 3 3 6-7" pathLength={1} />,
  users: <path d="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M3.5 19a5.5 5.5 0 0 1 11 0 M16 11a2.5 2.5 0 1 0 0-5 M17.5 14a4.5 4.5 0 0 1 3.5 4.5" pathLength={1} />,
  angle: <path d="M4 19h16 M4 19 17 6 M10.5 19a6.5 6.5 0 0 0-1.9-4.6" pathLength={1} />,
  bolt: <path d="M13 3 5 13.5h6L10 21l8-10.5h-6Z" pathLength={1} />,
};
const WEEK = ["D", "S", "T", "Q", "Q", "S", "S"];
/** Pseudoaleatório determinístico (mesmo desenho no servidor e no cliente). */
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function Stars({ value, start, step = 0.1 }: { value: number; start: number; step?: number }) {
  return (
    <span className="f-stars" aria-label={`nota ${String(value).replace(".", ",")} de 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} className={value >= i + 1 ? "on" : value > i ? "half" : undefined} style={at(start + i * step)}>★</i>
      ))}
    </span>
  );
}

const at = (s: number) => ({ "--at": s }) as CSSProperties;
const brl = (cents: number) =>
  "R$ " + (Math.round(cents) / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmt = {
  int: (v: number) => Math.round(v).toLocaleString("pt-BR"),
  dec1: (v: number) => v.toFixed(1).replace(".", ","),
  dec2: (v: number) => v.toFixed(2).replace(".", ","),
  signed: (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(Math.round(v)),
  brl,
};

/** Número que conta de `from` até `to`, começando em `start` segundos da cena. */
function Num({ to, from = 0, start, dur = 0.9, as = "int" }: { to: number; from?: number; start: number; dur?: number; as?: keyof typeof fmt }) {
  const ref = useRef<HTMLSpanElement>(null);
  const clock = useContext(ClockCtx);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const t = clock.still ? 1 : Math.min(1, Math.max(0, (clock.now() / 1000 - start) / dur));
      const e = 1 - Math.pow(1 - t, 3);
      if (ref.current) ref.current.textContent = fmt[as](from + (to - from) * e);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [clock, to, from, start, dur, as]);
  return <span ref={ref}>{fmt[as](clock.still ? to : from)}</span>;
}

function Words({ text, start }: { text: string; start: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          <span className="f-word" style={at(start + i * 0.07)}>
            <span>{w}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

function Mark({ start = 0 }: { start?: number }) {
  const mark = useContext(MarkCtx);
  return (
    <svg className="f-mark" viewBox="0 0 40 40" aria-hidden style={at(start)}>
      <circle cx="20" cy="20" r="19" />
      <path pathLength={1} d={MARKS[mark]} />
    </svg>
  );
}

function Brand({ brand, start = 0 }: { brand: [string, string]; start?: number }) {
  return (
    <span className="f-brand">
      <Mark start={start} />
      <span className="f-wordmark" style={at(start + 0.35)}>
        {brand[0]}<b>{brand[1]}</b>
      </span>
    </span>
  );
}

type Chart = NonNullable<Extract<FilmScene, { kind: "kpis" }>["chart"]>;

/** Colunas por mês, crescendo uma a uma; séries lado a lado. */
function Columns({ chart, start }: { chart: Chart; start: number }) {
  const max = Math.max(...chart.series.flatMap((s) => s.values));
  return (
    <div className="f-panel f-in" style={at(start)}>
      <p className="f-panel-title">
        {chart.heading} {chart.note && <span className="f-dim">{chart.note}</span>}
      </p>
      <div className="f-legend">
        {chart.series.map((s) => <span key={s.label}><i style={{ background: s.color }} />{s.label}</span>)}
      </div>
      <div className="f-cols">
        {chart.months.map((m, mi) => (
          <div key={m}>
            <span className="f-col-bars">
              {chart.series.map((s) => (
                <s
                  key={s.label}
                  style={{ ...at(start + 0.3 + mi * 0.12), "--h": s.values[mi] / max, background: s.color } as CSSProperties}
                />
              ))}
            </span>
            <span className="f-dim">{m}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Telas de cada cena ---------- */

function Visual({ scene, brand }: { scene: FilmScene; brand: [string, string] }) {
  switch (scene.kind) {
    case "title":
      return null;

    case "before":
      return (
        <div className={`f-paper f-in${scene.style === "csv" ? " is-csv" : ""}`} style={at(0.15)}>
          <p className="f-paper-head">{scene.note}</p>
          <ul>
            {scene.lines.map((l, i) => (
              <li key={l} style={at(0.45 + i * (scene.style === "csv" ? 0.22 : 0.32))}>
                <span>{l}</span>
                {scene.style !== "csv" && <i style={at(2.2 + i * 0.12)} aria-hidden />}
              </li>
            ))}
          </ul>
          <span className="f-paper-stamp" style={at(2.7)}>
            → <Brand brand={brand} start={2.7} />
          </span>
        </div>
      );

    case "kpis": {
      const f = scene.format ?? "int";
      const late = scene.alert ? 1.9 : 1.1; // com alerta, o resto entra depois dele
      return (
        <div className="f-ui">
          {scene.alert && (
            <div className="f-alert f-drop" style={at(1.9)}>
              <span>⚠ {scene.alert}</span>
            </div>
          )}
          <div className={`f-kpis${f === "brl" ? " is-brl" : ""}`} style={{ "--n": scene.items.length } as CSSProperties}>
            {scene.items.map((k, i) => (
              <div key={k.label} className={`f-card f-pop tone-${k.tone}`} style={at(0.2 + i * 0.12)}>
                <span className="f-card-label">{k.label}</span>
                <strong><Num to={k.value} start={0.45 + i * 0.12} dur={f === "brl" ? 1.3 : 0.9} as={f} /></strong>
                <span className="f-card-note">{k.note}</span>
              </div>
            ))}
          </div>
          {scene.rows && (
            <div className="f-table f-in" style={at(late + 0.4)}>
              <div className="f-tr f-th"><span>Produto</span><span>Atual</span><span>Mínimo</span><span>Status</span></div>
              {scene.rows.map((r, i) => (
                <div key={r.product} className="f-tr f-in" style={at(late + 0.6 + i * 0.16)}>
                  <span>{r.product}</span>
                  <span className="f-n">{r.current}</span>
                  <span className="f-n">{r.min}</span>
                  <span><em className="f-badge amber">Estoque baixo</em></span>
                </div>
              ))}
            </div>
          )}
          {scene.chart && <Columns chart={scene.chart} start={late} />}
        </div>
      );
    }

    case "ledger": {
      const row = (r: typeof scene.added, cls = "") => (
        <div className={`f-tr f-ledger ${cls}`}>
          <span>{r.product}<small>{r.category}</small></span>
          <span><em className={`f-badge ${r.qty > 0 ? "blue" : "red"}`}>{r.qty > 0 ? "+ Entrada" : "− Saída"}</em></span>
          <span className={`f-n ${r.qty > 0 ? "blue" : "red"}`}>{fmt.signed(r.qty)}</span>
          <span className="f-n f-dim">{r.from} → <b>{r.from + r.qty}</b></span>
          <span className="f-dim f-note">{r.note}</span>
        </div>
      );
      const a = scene.added;
      return (
        <div className="f-ui">
          <div className="f-toolbar f-in" style={at(0.15)}>
            <span className="f-search">Buscar por produto…</span>
            <span className="f-btn-wrap">
              <span className="f-btn">+ {scene.button}</span>
              <span className="f-cursor" aria-hidden><i /></span>
            </span>
          </div>
          <div className="f-table f-in" style={at(0.35)}>
            <div className="f-tr f-ledger f-th"><span>Produto</span><span>Tipo</span><span>Qtd</span><span>Estoque</span><span>Observação</span></div>
            <div className="f-grow" style={at(2)}>
              <div>
                <div className="f-tr f-ledger is-new">
                  <span>{a.product}<small>{a.category}</small></span>
                  <span><em className="f-badge blue">+ Entrada</em></span>
                  <span className="f-n blue">+<Num to={a.qty} start={2.2} dur={0.6} /></span>
                  <span className="f-n f-dim">{a.from} → <b><Num from={a.from} to={a.from + a.qty} start={2.4} dur={1} /></b></span>
                  <span className="f-dim f-note">{a.note}</span>
                </div>
              </div>
            </div>
            {scene.rows.map((r) => <div key={r.product}>{row(r)}</div>)}
          </div>
        </div>
      );
    }

    case "quote": {
      const total = scene.items.reduce((s, x) => s + x.qty * x.cents, 0);
      const end = 0.7 + scene.items.length * 0.45;
      return (
        <div className="f-ui">
          <div className="f-quote-head f-pop" style={at(0.15)}>
            <div>
              <span className="f-cap">Orçamento</span>
              <strong className="f-quote-num">{scene.number}</strong>
              <span className="f-dim">{scene.client}</span>
            </div>
            <div className="f-quote-total">
              <em className="f-badge amber">{scene.status}</em>
              <span className="f-cap">Total</span>
              <strong><Num to={total} start={0.7} dur={end - 0.4} as="brl" /></strong>
            </div>
          </div>
          <div className="f-table f-in" style={at(0.4)}>
            <div className="f-tr f-quote f-th"><span>Produto</span><span>Qtd</span><span>Preço unit.</span><span>Subtotal</span></div>
            {scene.items.map((x, i) => (
              <div key={x.name} className="f-tr f-quote f-slide" style={at(0.7 + i * 0.45)}>
                <span>{x.name}</span>
                <span className="f-n">{x.qty}</span>
                <span className="f-n f-dim">{brl(x.cents)}</span>
                <span className="f-n"><b>{brl(x.qty * x.cents)}</b></span>
              </div>
            ))}
            <div className="f-tr f-quote f-sum f-in" style={at(end + 0.2)}>
              <span /><span /><span>Total</span><span className="f-n"><b>{brl(total)}</b></span>
            </div>
          </div>
          <span className="f-print f-pop" style={at(end + 0.7)}>⎙ Imprimir</span>
        </div>
      );
    }

    case "bars": {
      const max = scene.unit === "%" ? 100 : Math.max(...scene.items.map((x) => x.value));
      return (
        <div className="f-ui">
          <div className="f-panel f-in" style={at(0.15)}>
            <p className="f-panel-title">{scene.heading} {scene.note && <span className="f-dim">{scene.note}</span>}</p>
            <ul className="f-bars">
              {scene.items.map((x, i) => (
                <li key={x.label} className="f-in" style={at(0.35 + i * 0.14)}>
                  <span>{x.label}</span>
                  <b className="f-n"><Num to={x.value} start={0.5 + i * 0.14} dur={1.1} />{scene.unit}</b>
                  <i><s style={{ ...at(0.5 + i * 0.14), "--w": x.value / max } as CSSProperties} /></i>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    case "phone": {
      const cells = [...Array(scene.firstWeekday).fill(0), ...Array.from({ length: scene.days }, (_, i) => i + 1)];
      return (
        <div className="f-phones">
          <div className="f-phone f-pop" style={at(0.2)}>
            <p className="f-phone-title">Agenda</p>
            <p className="f-phone-month">{scene.month}</p>
            <div className="f-cal">
              {WEEK.map((d, i) => <b key={i}>{d}</b>)}
              {cells.map((d, i) => (
                <span key={i} className={d === scene.today ? "is-today" : undefined} style={at(0.4 + i * 0.015)}>
                  {d || ""}
                  {scene.marked.includes(d) && <i />}
                </span>
              ))}
            </div>
            <div className="f-event f-in" style={at(1.6)}>
              <span className="f-cap">Hoje</span>
              <strong>{scene.event.name}</strong>
              <span className="f-dim">{scene.event.time} · {scene.event.place}</span>
            </div>
          </div>
          <div className="f-phone f-phone-2 f-pop" style={at(2.4)}>
            <p className="f-phone-title">Devocional</p>
            <div className="f-verse">
              <span className="f-cap">Versículo do dia</span>
              <p><Words text={scene.verse.text} start={2.8} /></p>
              <span className="f-verse-ref f-in" style={at(3.6)}><i />{scene.verse.ref}</span>
              <span className="f-btn-wrap f-in" style={at(3.8)}>
                <span className="f-btn f-share">{scene.verse.button}</span>
                <span className="f-tap" aria-hidden />
              </span>
            </div>
          </div>
        </div>
      );
    }

    case "pipeline":
      return (
        <div className="f-ui f-pipeline">
          <ol style={{ "--steps": scene.steps.length } as CSSProperties}>
            {scene.steps.map((st, i) => (
              <li key={st.name} className="f-slide" style={at(0.25 + i * 0.2)}>
                <span className="f-check" style={at(1.4 + i * 0.6)} aria-hidden>
                  <svg viewBox="0 0 16 16"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" pathLength={1} /></svg>
                </span>
                <span>
                  <strong>{st.name}</strong>
                  <span className="f-dim">{st.detail}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="f-shipped f-pop" style={at(1.4 + scene.steps.length * 0.6)}>
            <i aria-hidden /> {scene.result}
          </p>
        </div>
      );

    case "forecast": {
      // Regressão linear (mínimos quadrados) sobre o histórico, projetada `days` à frente
      const h = scene.history;
      const n = h.length;
      const mx = (n - 1) / 2;
      const my = h.reduce((a, b) => a + b, 0) / n;
      const sxx = h.reduce((a, _, x) => a + (x - mx) ** 2, 0);
      const slope = h.reduce((a, y, x) => a + (x - mx) * (y - my), 0) / sxx;
      const fit = (x: number) => my + slope * (x - mx);
      const sd = Math.sqrt(h.reduce((a, y, x) => a + (y - fit(x)) ** 2, 0) / (n - 2));
      // Intervalo de previsão (~95%): abre conforme se afasta dos dados
      const err = (x: number) => 2 * sd * Math.sqrt(1 + 1 / n + (x - mx) ** 2 / sxx);
      const last = n - 1 + scene.days;
      const cross = Math.ceil((scene.limit - fit(0)) / slope) - (n - 1); // dias até cruzar o limite
      const lo = Math.floor(Math.min(...h) - 4);
      const hi = Math.ceil(Math.max(scene.limit, fit(last) + err(last)) + 3);
      const W = 200, H = 90;
      const X = (x: number) => (x / last) * W;
      const Y = (y: number) => H - ((y - lo) / (hi - lo)) * H;
      const line = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(" ");
      const future = Array.from({ length: scene.days + 1 }, (_, i) => n - 1 + i);
      const band = line(future.map((x) => [x, fit(x) + err(x)])) + " " + line(future.slice().reverse().map((x) => [x, fit(x) - err(x)])).replace("M", "L") + " Z";
      const pct = (v: number) => v.toFixed(1).replace(".", ",");
      return (
        <div className="f-ui">
          <div className="f-panel f-in" style={at(0.15)}>
            <p className="f-panel-title">{scene.label} <span className="f-dim">{scene.method}</span></p>
            <div className="f-chips">
              <span className="f-chip f-pop" style={at(2.6)}>tendência <b>+{pct(slope)}% ao dia</b></span>
              <span className="f-chip is-warn f-pop" style={at(3.4)}>limite de {scene.limit}% em <b>~{cross} dias</b></span>
            </div>
            <svg className="f-forecast" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
              <line className="f-limit" x1="0" x2={W} y1={Y(scene.limit)} y2={Y(scene.limit)} />
              <g className="f-wipe-late" style={at(0.5)}>
                <path className="f-hist" d={line(h.map((y, x) => [x, y]))} />
              </g>
              <g className="f-wipe-late" style={at(1.7)}>
                <path className="f-band" d={band} />
                <path className="f-proj" d={line(future.map((x) => [x, fit(x)]))} />
              </g>
            </svg>
            <div className="f-axis f-dim"><span>14 dias</span><span>hoje</span><span>+{scene.days} dias</span></div>
          </div>
        </div>
      );
    }

    case "reports": {
      const stars = (k: number, start: number) => (
        <span className="f-stars" aria-label={`${k} de 5`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={i < k ? "on" : undefined} style={at(start + i * 0.08)}>★</i>
          ))}
        </span>
      );
      const row = (r: typeof scene.added) => (
        <div className="f-tr f-rep">
          <span className="f-dim">{r.period}</span>
          <span><b>{r.title}</b><small>{r.summary}</small></span>
          {stars(r.stars, 0)}
        </div>
      );
      const a = scene.added;
      return (
        <div className="f-ui">
          <div className="f-rep-top">
            <div className="f-card f-pop" style={at(0.15)}>
              <span className="f-card-label">{scene.count.label}</span>
              <strong><Num from={scene.count.from} to={scene.count.to} start={3.4} dur={0.4} /></strong>
            </div>
            <div className="f-card f-pop" style={at(0.25)}>
              <span className="f-card-label">{scene.score.label}</span>
              <strong><Num from={scene.score.from} to={scene.score.to} start={3.6} dur={0.8} as="dec2" /></strong>
            </div>
            <span className="f-btn-wrap f-pop" style={at(0.35)}>
              <span className="f-btn">+ {scene.button}</span>
              <span className="f-cursor" aria-hidden><i /></span>
            </span>
          </div>
          <div className="f-agents">
            {scene.agents.map((ag, i) => (
              <Fragment key={ag}>
                {i > 0 && <span className="f-dim" aria-hidden>→</span>}
                <span className="f-agent" style={at(1.9 + i * 0.45)}><i />{ag}</span>
              </Fragment>
            ))}
          </div>
          <div className="f-table f-in" style={at(0.45)}>
            <div className="f-grow" style={at(3.2)}>
              <div>
                <div className="f-tr f-rep is-new">
                  <span className="f-dim">{a.period}</span>
                  <span><b>{a.title}</b><small className="f-type" style={at(3.5)}>{a.summary}</small></span>
                  {stars(a.stars, 4.1)}
                </div>
              </div>
            </div>
            {scene.rows.map((r) => <div key={r.title}>{row(r)}</div>)}
          </div>
        </div>
      );
    }

    case "matrix": {
      const cells = Array.from({ length: scene.cols * scene.rows }, (_, i) => rnd(i) < scene.fill);
      return (
        <div className="f-ui">
          <div className="f-panel f-in" style={at(0.15)}>
            <p className="f-panel-title">usuário × filme <span className="f-dim">amostra · cada ponto aceso é uma nota</span></p>
            <div className="f-matrix" style={{ "--cols": scene.cols } as CSSProperties}>
              {cells.map((on, i) => (
                <i key={i} className={on ? "on" : undefined} style={on ? at(0.7 + rnd(i + 999) * 2.2) : undefined} />
              ))}
            </div>
          </div>
          <div className="f-kpis" style={{ "--n": scene.stats.length } as CSSProperties}>
            {scene.stats.map((st, i) => (
              <div key={st.label} className="f-card f-pop tone-plain" style={at(0.4 + i * 0.15)}>
                <strong><Num to={st.value} start={0.6 + i * 0.15} dur={1.2} as={st.format ?? "int"} />{st.suffix}</strong>
                <span className="f-card-label">{st.label}</span>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "ratings":
      return (
        <div className="f-ui">
          <div className="f-panel f-in" style={at(0.15)}>
            <p className="f-panel-title"><code className="f-endpoint">{scene.endpoint}</code> <span className="f-dim">notas de 0 a 5</span></p>
            <ul className="f-ratings">
              {scene.items.map((x, i) => (
                <li key={x.title} className="f-slide" style={at(0.4 + i * 0.3)}>
                  <span>{x.title}</span>
                  <Stars value={x.rating} start={0.6 + i * 0.3} step={0.06} />
                  <b className="f-n">{String(x.rating).replace(".", ",")}</b>
                </li>
              ))}
            </ul>
          </div>
          <p className="f-shipped f-pop" style={at(2.6)}><i aria-hidden /> {scene.items.length} notas enviadas</p>
        </div>
      );

    case "neighbors": {
      // Pontos em espiral; os `count` mais próximos do centro são os vizinhos
      const pts = Array.from({ length: scene.total }, (_, i) => {
        const r = 0.22 + rnd(i + 7) * 0.78;
        const a = i * 2.39996;
        return { i, r, x: 100 + Math.cos(a) * r * 88, y: 60 + Math.sin(a) * r * 50 };
      });
      const near = new Set(pts.slice().sort((p, q) => p.r - q.r).slice(0, scene.count).map((p) => p.i));
      const order = pts.filter((p) => near.has(p.i)).sort((p, q) => p.r - q.r);
      return (
        <div className="f-ui">
          <div className="f-panel f-in" style={at(0.15)}>
            <p className="f-panel-title">{scene.count} vizinhos mais parecidos <span className="f-dim">{scene.caption}</span></p>
            <svg className="f-graph" viewBox="0 0 200 120" aria-hidden>
              {order.map((p, k) => (
                <line key={p.i} pathLength={1} x1="100" y1="60" x2={p.x} y2={p.y} style={at(1.5 + k * 0.16)} />
              ))}
              {pts.map((p) => (
                <circle key={p.i} className={near.has(p.i) ? "is-near" : undefined} cx={p.x} cy={p.y} r="3.2" style={at(near.has(p.i) ? 1.5 + order.indexOf(p) * 0.16 : 0.4 + p.i * 0.03)} />
              ))}
              <circle className="f-you" cx="100" cy="60" r="7" style={at(0.3)} />
              <text x="100" y="75" textAnchor="middle">{scene.you}</text>
            </svg>
          </div>
        </div>
      );
    }

    case "ranking":
      return (
        <div className="f-ui">
          <div className="f-panel f-in" style={at(0.15)}>
            <p className="f-panel-title">
              <em className="f-badge green">{scene.status}</em>{" "}
              <b className="f-n"><Num to={scene.latency} start={0.3} dur={0.6} as="dec2" /> s</b>{" "}
              <span className="f-dim">{scene.note}</span>
            </p>
            <ol className="f-rank">
              {scene.items.map((t, i) => (
                <li key={t} className="f-slide" style={at(0.9 + i * 0.18)}>
                  <span className="f-n">{String(i + 1).padStart(2, "0")}</span><span className="f-rank-t">{t}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      );

    case "pillars": {
      return (
        <div className="f-ui f-pillars">
          {scene.items.map((x, i) => (
            <div key={x.title} className="f-pillar f-pop" style={at(0.3 + i * 0.25)}>
              <span className="f-icon" style={at(0.5 + i * 0.25)}><svg viewBox="0 0 24 24">{ICONS[x.icon]}</svg></span>
              <strong>{x.title}</strong>
              <span className="f-dim">{x.text}</span>
            </div>
          ))}
          <div className="f-signoff f-in" style={at(3.6)}>
            <Brand brand={brand} start={3.6} />
            <span className="f-dim">{scene.signoff.split(" · ").slice(1).join(" · ")}</span>
          </div>
        </div>
      );
    }
  }
}

function Scene({ scene, index, brand, out }: { scene: FilmScene; index: number; brand: [string, string]; out?: boolean }) {
  const isTitle = scene.kind === "title";
  return (
    <div className={`f-scene is-${scene.kind}${out ? " is-out" : ""}`} aria-hidden={out || undefined}>
      <div className="f-copy">
        {isTitle && (
          <div className="f-title-brand">
            <Brand brand={brand} start={0.2} />
          </div>
        )}
        <p className="f-chapter f-in" style={at(isTitle ? 1.2 : 0.1)}>
          <span>{String(index + 1).padStart(2, "0")}</span> {scene.chapter}
        </p>
        <h3><Words text={scene.title} start={isTitle ? 1.35 : 0.2} /></h3>
        <p className="f-text f-in" style={at(isTitle ? 2 : 0.75)}>{scene.text}</p>
        {scene.kind === "title" && <p className="f-sub f-in" style={at(2.4)}>{scene.subtitle}</p>}
      </div>
      {!isTitle && (
        <div className="f-visual">
          <div className="f-camera">
            <Visual scene={scene} brand={brand} />
          </div>
        </div>
      )}
    </div>
  );
}

const STILL: Clock = { now: () => Infinity, still: true };
const clock = (s: number) => {
  const t = Math.floor(s);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export default function CaseFilm({ film, project }: { film: Film; project: string }) {
  const { scenes } = film;
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLElement>(null);
  const elapsed = useRef(0);
  const bars = useRef<(HTMLElement | null)[]>([]);
  const time = useRef<HTMLSpanElement>(null);
  const [live] = useState<Clock>(() => ({ now: () => elapsed.current, still: false }));

  const offsets = scenes.map((_, i) => scenes.slice(0, i).reduce((s, x) => s + x.seconds, 0));
  const total = offsets[offsets.length - 1] + scenes[scenes.length - 1].seconds;

  const [take, setTake] = useState(0); // remonta a cena (reinicia as animações) ao voltar para ela
  const go = useCallback(
    (i: number) => {
      if (i !== index) setPrev(index);
      setIndex(i);
      setTake((t) => t + 1);
      elapsed.current = 0;
    },
    [index],
  );

  useEffect(() => {
    const r = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(r);
    if (r) setPlaying(false);
    const io = new IntersectionObserver((entries) => setVisible(entries[entries.length - 1].isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, []);

  // Saída da cena anterior: fica sobreposta só durante a transição
  useEffect(() => {
    if (prev === null) return;
    const id = setTimeout(() => setPrev(null), 700);
    return () => clearTimeout(id);
  }, [prev, index]);

  const running = playing && visible && !reduced;

  useEffect(() => {
    const paint = () => {
      const dur = scenes[index].seconds;
      bars.current.forEach((b, i) => b?.style.setProperty("--p", String(i < index ? 1 : i > index ? 0 : Math.min(1, elapsed.current / 1000 / dur))));
      if (time.current) time.current.textContent = clock(offsets[index] + Math.min(dur, elapsed.current / 1000));
    };
    paint();
    if (!running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += Math.min(100, now - last);
      last = now;
      paint();
      if (elapsed.current >= scenes[index].seconds * 1000) go((index + 1) % scenes.length);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // offsets deriva de scenes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, index, scenes, go]);

  return (
    <figure
      ref={root}
      className={`film${running ? "" : " is-paused"}${reduced ? " is-still" : ""}`}
      style={{ "--film": film.color } as CSSProperties}
      aria-label={`Apresentação animada do ${project}`}
    >
      <MarkCtx.Provider value={film.mark}>
      <div className="f-stage" onClick={() => !reduced && setPlaying((p) => !p)}>
        {prev !== null && (
          <ClockCtx.Provider value={STILL}>
            <Scene key={`out-${prev}`} scene={scenes[prev]} index={prev} brand={film.brand} out />
          </ClockCtx.Provider>
        )}
        <ClockCtx.Provider value={reduced ? STILL : live}>
          <Scene key={`${index}-${take}`} scene={scenes[index]} index={index} brand={film.brand} />
        </ClockCtx.Provider>
      </div>

      </MarkCtx.Provider>

      <div className="f-transport">
        {!reduced && (
          <button
            type="button"
            className="f-play"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pausar apresentação" : "Tocar apresentação"}
          >
            {playing ? <svg viewBox="0 0 12 12" aria-hidden><path d="M3 2h2v8H3zM7 2h2v8H7z" /></svg> : <svg viewBox="0 0 12 12" aria-hidden><path d="M3 1.5v9l7.5-4.5z" /></svg>}
          </button>
        )}
        <ol className="f-chapters">
          {scenes.map((s, i) => (
            <li key={s.chapter} style={{ flexGrow: s.seconds }}>
              <button
                type="button"
                className={i === index ? "is-on" : undefined}
                aria-current={i === index ? "step" : undefined}
                onClick={() => go(i)}
                ref={(el) => { bars.current[i] = el; }}
              >
                <i aria-hidden />
                <span>{s.chapter}</span>
              </button>
            </li>
          ))}
        </ol>
        <span className="f-time" aria-hidden>
          <span ref={time}>00:00</span> / {clock(Math.round(total))}
        </span>
      </div>
    </figure>
  );
}

