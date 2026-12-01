import type { CaseStudy } from "@/data/projects";
import Reveal from "@/components/Reveal";

/** Waterfall de uma trace: os spans crescem em sequência quando o bloco entra na tela. */
export default function TraceWaterfall({ trace }: { trace: NonNullable<CaseStudy["trace"]> }) {
  const pct = (ms: number) => `${(ms / trace.total) * 100}%`;
  const traceId = trace.log.match(/trace_id=(\w+)/)?.[1];
  const [before, after] = traceId ? trace.log.split(traceId) : [trace.log, ""];

  return (
    <Reveal className="trace" threshold={0.35}>
      <div className="trace-head mono">
        <span className="trace-method">{trace.request}</span>
        <span>{trace.total} ms</span>
      </div>

      <div className="trace-axis mono" aria-hidden>
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <span key={f} style={{ left: `${f * 100}%` }}>{Math.round(trace.total * f)}</span>
        ))}
      </div>

      <ol className="trace-spans">
        {trace.spans.map((s, i) => (
          <li key={s.name} style={{ "--i": i } as React.CSSProperties}>
            <span className="trace-name mono" style={{ paddingLeft: `${s.depth * 14}px` }}>
              {s.name}
            </span>
            <span className="trace-track">
              <span
                className={`trace-bar ${s.kind ?? ""}`}
                style={{ left: pct(s.start), width: pct(s.dur) }}
              >
                <em className="mono">{s.dur} ms</em>
              </span>
            </span>
          </li>
        ))}
      </ol>

      <div className="trace-log mono">
        <span className="trace-log-src">loki</span>
        <code>
          {before}
          {traceId && <mark>{traceId}</mark>}
          {after}
        </code>
      </div>
    </Reveal>
  );
}
