import type { CaseStudy } from "@/data/projects";
import Reveal from "@/components/Reveal";

/** Console com uma chamada real à API: notas enviadas à esquerda, recomendações devolvidas à direita. */
export default function ApiConsole({ demo }: { demo: NonNullable<CaseStudy["apiDemo"]> }) {
  return (
    <Reveal className="console" threshold={0.25}>
      <div className="console-head">
        <span className="console-method">{demo.method}</span>
        <code>{demo.path}</code>
        <span className="console-status"><i className="led" aria-hidden /> 200 OK · {demo.latency}</span>
      </div>
      <div className="console-body">
        <div className="lcd console-pane">
          <p className="console-label">Entrada · notas do usuário novo</p>
          <ol className="console-in">
            {demo.input.map((f, i) => (
              <li key={f.id} style={{ "--i": i } as React.CSSProperties}>
                <span className="console-title">{f.title}</span>
                <span className="console-stars" aria-label={`${f.rating} de 5`}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <i key={s} className={s < Math.floor(f.rating) ? "on" : s < f.rating ? "half" : undefined} />
                  ))}
                </span>
                <code className="console-id">id {f.id}</code>
              </li>
            ))}
          </ol>
        </div>
        <div className="lcd console-pane">
          <p className="console-label">Saída · recomendações</p>
          <ol className="console-out">
            {demo.output.map((t, i) => (
              <li key={t} style={{ "--i": i } as React.CSSProperties}>
                <strong>{String(i + 1).padStart(2, "0")}</strong>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="data-note">{demo.note}</p>
    </Reveal>
  );
}
