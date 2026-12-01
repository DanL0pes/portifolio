import { SILHOUETTE_PATH, SILHOUETTE_VIEWBOX } from "./silhouette";

/**
 * Disco de vinil com a silhueta do Daniel no selo e os projetos como faixas do lado A.
 * Gira devagar; o reflexo de luz fica parado por cima (como num disco de verdade).
 * Passar o mouse pausa o giro para ler as faixas.
 */
export default function Vinyl({ tracks, year }: { tracks: { title: string; detail: string }[]; year: string }) {
  return (
    <div className="vinyl-wrap">
      <div
        className="vinyl"
        role="img"
        aria-label={`Disco de vinil com a silhueta do Daniel e os projetos como faixas: ${tracks.map((t) => t.title).join(", ")}.`}
      >
        <div className="vinyl-disc" aria-hidden>
          <div className="vinyl-label">
            <svg className="vinyl-sil" viewBox={SILHOUETTE_VIEWBOX} preserveAspectRatio="xMinYMax meet" fill="currentColor">
              <path d={SILHOUETTE_PATH} />
            </svg>
            <div className="vinyl-title">
              <strong>Daniel</strong>
              <span>LOPES</span>
            </div>
            <span className="vinyl-cat">DL-{year} · A</span>
            <ol className="vinyl-tracks">
              {tracks.map((t, i) => (
                <li key={t.title}>
                  <b>{i + 1}. {t.title.toUpperCase()}</b>
                  <small>({t.detail})</small>
                </li>
              ))}
            </ol>
            <span className="vinyl-credits">
              Produzido em São Paulo
              <br />P. {year} Full stack &amp; dados
            </span>
            <i className="vinyl-hole" />
          </div>
        </div>
        <i className="vinyl-sheen" aria-hidden />
      </div>
      <div className="tonearm" aria-hidden>
        <i className="tonearm-base" />
        <i className="tonearm-bar" />
      </div>
    </div>
  );
}
