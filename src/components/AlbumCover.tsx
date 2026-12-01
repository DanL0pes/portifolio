/**
 * Capas de álbum originais, uma por projeto: cores chapadas, sem degradê,
 * cada uma com um conceito ligado ao que o projeto faz. Títulos vêm dos dados.
 */
const INK = "#111";
const CREAM = "#f4ede2";
const sans = { fontFamily: "var(--font-sans), sans-serif" };
const serif = { fontFamily: "var(--font-serif), Georgia, serif", fontStyle: "italic" as const };

/** StockFlow: caixas de estoque empilhadas como um gráfico de níveis. */
function StockFlow({ title, client }: { title: string; client: string }) {
  const stacks = [2, 4, 3, 6, 1, 5, 3];
  return (
    <>
      <rect width="600" height="600" fill="#ff5b2e" />
      <text x="40" y="122" fontSize="104" fontWeight="800" letterSpacing="-5" fill={INK} style={sans}>
        {title.toLowerCase()}
      </text>
      <text x="46" y="162" fontSize="19" fontWeight="600" letterSpacing="1" fill={INK} style={sans}>
        estoque · aws · observabilidade
      </text>
      {stacks.map((n, col) =>
        Array.from({ length: n }).map((_, k) => (
          <rect
            key={`${col}-${k}`}
            x={46 + col * 74}
            y={496 - k * 50}
            width="60"
            height="44"
            rx="3"
            fill={col === 3 && k === n - 1 ? CREAM : INK}
          />
        )),
      )}
      <rect x="40" y="546" width="520" height="5" fill={INK} />
      <text x="556" y="584" textAnchor="end" fontSize="14" fontWeight="700" letterSpacing="3" fill={INK} style={sans}>
        {client.toUpperCase()}
      </text>
    </>
  );
}

/** Athus App: 11 arcos de igreja, um para cada módulo em produção. */
function Athus({ title }: { title: string }) {
  const w = 86;
  const h = 100;
  const r = w / 2;
  const arch = (x: number, y: number) => `M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`;
  return (
    <>
      <rect width="600" height="600" fill="#e5243b" />
      <text x="40" y="150" fontSize="132" fill={CREAM} style={serif}>
        {title.split(" ")[0]}
      </text>
      <text x="48" y="190" fontSize="18" fontWeight="600" letterSpacing="1" fill={CREAM} style={sans}>
        gestão ministerial · em produção
      </text>
      {Array.from({ length: 12 }).map((_, i) => {
        const x = 92 + (i % 4) * 108;
        const y = 228 + Math.floor(i / 4) * 116;
        if (i === 11) return <circle key={i} cx={x + r} cy={y + h - 26} r="26" fill={INK} />;
        const solid = i % 3 === 0;
        return (
          <path
            key={i}
            d={arch(x, y)}
            fill={i === 5 ? INK : solid ? CREAM : "none"}
            stroke={i === 5 ? INK : CREAM}
            strokeWidth="5"
          />
        );
      })}
    </>
  );
}

/** Black Screen: a grade de máquinas monitoradas, uma em alerta. */
function BlackScreen({ title }: { title: string }) {
  const green = "#14b87a";
  const [first, ...rest] = title.toUpperCase().split(" ");
  return (
    <>
      <rect width="600" height="600" fill="#0c0c0c" />
      <text x="48" y="72" fontSize="15" fontWeight="600" letterSpacing="4" fill="#8a8a8a" style={sans}>
        MONITORAMENTO · IA
      </text>
      {Array.from({ length: 40 }).map((_, i) => {
        const fill = i === 22 ? "#ff5b2e" : (i * 7) % 5 === 0 ? green : "#1f1f1f";
        return (
          <rect key={i} x={48 + (i % 8) * 58} y={104 + Math.floor(i / 8) * 58} width="44" height="44" rx="6" fill={fill} />
        );
      })}
      <text x="42" y="478" fontSize="86" fontWeight="800" letterSpacing="-3" fill={green} style={sans}>
        {first}
      </text>
      <text x="42" y="558" fontSize="86" fontWeight="800" letterSpacing="-3" fill={green} style={sans}>
        {rest.join(" ")}
        <tspan className="album-cursor">_</tspan>
      </text>
    </>
  );
}

/** RecomendaFilme: película de cinema e a matriz de notas usuário × filme. */
function Recomenda({ title }: { title: string }) {
  const strip = (y: number) => (
    <g>
      <rect y={y} width="600" height="56" fill={INK} />
      {Array.from({ length: 15 }).map((_, i) => (
        <rect key={i} x={18 + i * 40} y={y + 21} width="22" height="14" rx="3" fill={CREAM} />
      ))}
    </g>
  );
  const [head, tail] = [title.slice(0, 9), title.slice(9)];
  return (
    <>
      <rect width="600" height="600" fill="#9b6bff" />
      {strip(0)}
      {strip(544)}
      <text x="40" y="170" fontSize="104" fill={INK} style={serif}>{head}</text>
      <text x="48" y="218" fontSize="38" fontWeight="800" letterSpacing="12" fill={INK} style={sans}>
        {tail.toUpperCase()}
      </text>
      {Array.from({ length: 45 }).map((_, i) => {
        const c = i % 9;
        const row = Math.floor(i / 9);
        const picked = i === 12 || i === 29 || i === 40;
        return (
          <circle
            key={i}
            cx={70 + c * 58}
            cy={276 + row * 54}
            r={picked ? 18 : 4 + ((c * 3 + row * 5) % 5) * 3.5}
            fill={picked ? CREAM : INK}
            stroke={picked ? INK : "none"}
            strokeWidth="3"
          />
        );
      })}
    </>
  );
}

const ARTS: Record<string, (p: { title: string; client: string }) => React.ReactNode> = {
  stockflow: StockFlow,
  "igreja-athus": Athus,
  "black-screen": BlackScreen,
  "recomenda-filme": Recomenda,
};

export default function AlbumCover({ slug, title, client }: { slug: string; title: string; client: string }) {
  const Art = ARTS[slug];
  return (
    <svg className="album-art" viewBox="0 0 600 600" role="img" aria-label={`Capa do projeto ${title}`}>
      {Art ? <Art title={title} client={client} /> : <rect width="600" height="600" fill={INK} />}
    </svg>
  );
}
