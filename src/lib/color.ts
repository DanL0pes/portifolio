// Cores derivadas do acento de cada projeto, calculadas para passar no contraste WCAG AA.
// --accent continua igual (preenchimentos, LEDs, displays escuros);
// --accent-ink é o acento para TEXTO sobre o chassi/módulo claros;
// --on-accent é a cor de texto em cima de um fundo do acento.

const CHASSIS = "#dcdbd6"; // pior caso entre --bg e --panel
const INK = "#151515";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const luminance = (hex: string) =>
  rgb(hex)
    .map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Escurece a cor até ter contraste `min` sobre o chassi. */
export function inkFor(hex: string, min = 4.5) {
  for (let t = 0; t <= 1; t += 0.01) {
    const c = toHex(rgb(hex).map((v) => v * (1 - t)));
    if (contrast(c, CHASSIS) >= min) return c;
  }
  return INK;
}

/** Branco ou tinta, o que contrastar mais sobre o acento. */
export const onColor = (hex: string) => (contrast("#ffffff", hex) >= contrast(INK, hex) ? "#ffffff" : INK);

/** Variáveis CSS de um acento, para o `style` do elemento. */
export const accentVars = (accent: string) =>
  ({ "--accent": accent, "--accent-ink": inkFor(accent), "--on-accent": onColor(accent) }) as React.CSSProperties;
