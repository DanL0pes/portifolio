import { SILHOUETTE_PATH, SILHOUETTE_VIEWBOX } from "./silhouette";

/**
 * Assinatura do hero: a silhueta do Daniel acesa num painel de LED.
 * Três camadas de pontos no mesmo grid: apagados (fundo), acesos (máscara da silhueta)
 * e uma faixa mais clara que varre o painel, como um scan.
 */
const STEP = 14;

export default function HeroPortrait() {
  const [, , w, h] = SILHOUETTE_VIEWBOX.split(" ").map(Number);
  const pad = 40;
  const W = w + pad * 2;
  const H = h + pad;
  const dots = (id: string, fill: string, r: number) => (
    <pattern id={id} width={STEP} height={STEP} patternUnits="userSpaceOnUse">
      <circle cx={STEP / 2} cy={STEP / 2} r={r} fill={fill} />
    </pattern>
  );

  return (
    <figure className="portrait led-module intro" style={{ "--d": 3 } as React.CSSProperties}>
      <div className="module-bar">
        <span><i className="led" aria-hidden /> Display</span>
        <span>DL-00</span>
      </div>
      <div className="led-screen">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Silhueta do Daniel Lopes em um painel de LED">
          <defs>
            {dots("led-off", "#2b2a26", 4.2)}
            {dots("led-on", "#ff5b2e", 5)}
            {dots("led-hot", "#ffd9c9", 5.4)}
            <mask id="led-sil" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
              <path d={SILHOUETTE_PATH} fill="#fff" transform={`translate(${pad} ${pad})`} />
            </mask>
            <mask id="led-scan" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
              <rect className="led-scan-band" x="0" y="-60" width={W} height="56" fill="#fff" />
            </mask>
          </defs>
          <rect width={W} height={H} fill="#151512" />
          <rect width={W} height={H} fill="url(#led-off)" />
          <g mask="url(#led-sil)">
            <rect width={W} height={H} fill="url(#led-on)" />
            <rect width={W} height={H} fill="url(#led-hot)" mask="url(#led-scan)" />
          </g>
        </svg>
      </div>
      <figcaption className="module-foot">
        <span>Daniel Lopes</span>
        <span>São Paulo</span>
      </figcaption>
    </figure>
  );
}
