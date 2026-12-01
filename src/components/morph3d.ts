/**
 * Objeto 3D em traço vetorial (estilo osciloscópio/Vectrex) que se molda ao que
 * está na tela. Desenhado no canvas 2D do fundo, sem lib 3D: cada forma é um
 * conjunto de polilinhas reamostradas, e a troca de forma interpola ponto a ponto.
 *
 * Formas (ligadas por data-morph nas seções e data-morph-hover nos elementos):
 * - speaker:    alto-falante (hero)
 * - vinyl:      toca-discos (projetos são álbuns)
 * - bars:       gráfico de barras 3D com o espectro (dados)
 * - cassette:   fita cassete (experiência)
 * - headphones: fone de ouvido (sobre)
 * - computer: computador com terminal digitando (contato)
 * - mail / mail-open: envelope; abre e o papel sobe no hover do e-mail (contato)
 *
 * Reage ao som (graves, forma de onda, espectro), ao mouse, ao elemento em foco,
 * aos cliques (ondas de pressão) e à rolagem.
 */

type V3 = [number, number, number];
/** ac: 0 = tinta, 1 = laranja; a: opacidade; w: espessura */
type Line = { pts: V3[]; ac: number; a: number; w: number };

export type ShapeId = "speaker" | "vinyl" | "bars" | "cassette" | "headphones" | "computer" | "mail" | "mail-open";
const SHAPES: ShapeId[] = ["speaker", "vinyl", "bars", "cassette", "headphones", "computer", "mail", "mail-open"];
export const isShape = (s: string | undefined | null): s is ShapeId => !!s && (SHAPES as string[]).includes(s);

export type MorphInput = {
  t: number; // segundos
  dt: number; // segundos desde o último quadro
  bass: number; // 0..1 (suavizado)
  kick: number; // força de batida (0..1)
  energy: number; // energia geral suavizada
  wave: (u: number) => number; // forma de onda -1..1 em u = 0..1
  band: (u: number) => number; // espectro 0..1 em u = 0..1
  pointer: { x: number; y: number; active: boolean }; // 0..1 na tela
  focus: { x: number; y: number } | null; // centro do elemento em foco (0..1)
  scrollVel: number; // px/quadro, suavizado
  origin: { x: number; y: number }; // onde o objeto está na tela (0..1), para "olhar" a partir dali
};

/** Onde e como desenhar: o mesmo objeto vai no fundo do hero e no monitor. */
export type Placement = {
  cx: number;
  cy: number;
  size: number;
  ink: [number, number, number]; // cor do traço "tinta" (escura no fundo claro, clara no display)
  gain: number; // multiplica a opacidade (o display escuro pede traço mais forte)
  alpha: number; // fade geral
};

type Ctx = MorphInput & { ex: number; spin: number };

const P = 40; // pontos por linha depois de reamostrar
const MORPH_TIME = 0.95;

// ---------- utilitários de geometria ----------
const ink = (a: number, w = 1) => ({ ac: 0, a, w });
const acc = (a: number, w = 1.2) => ({ ac: 1, a, w });
const line = (pts: V3[], style: { ac: number; a: number; w: number }): Line => ({ pts, ...style });

const circle = (r: number, at: V3 = [0, 0, 0], n = 48, from = 0, to = Math.PI * 2): V3[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [at[0] + Math.cos(a) * r, at[1] + Math.sin(a) * r, at[2]] as V3;
  });
const rect = (x0: number, y0: number, x1: number, y1: number, z: number): V3[] => [
  [x0, y0, z], [x0, y1, z], [x1, y1, z], [x1, y0, z], [x0, y0, z],
];
const rotX = (a: number) => (p: V3): V3 => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];
const rotY = (a: number) => (p: V3): V3 => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
const mapLines = (lines: Line[], f: (p: V3) => V3) => lines.map((l) => ({ ...l, pts: l.pts.map(f) }));

/** Reamostra a polilinha em P pontos igualmente espaçados (para poder interpolar formas diferentes). */
function resample(pts: V3[]): V3[] {
  const len = [0];
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    len.push(len[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  }
  const total = len[len.length - 1];
  const out: V3[] = [];
  let j = 1;
  for (let i = 0; i < P; i++) {
    if (total === 0) { out.push(pts[0]); continue; }
    const d = (i / (P - 1)) * total;
    while (j < len.length - 1 && len[j] < d) j++;
    const seg = len[j] - len[j - 1] || 1;
    const u = (d - len[j - 1]) / seg;
    const [a, b] = [pts[j - 1], pts[j]];
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]);
  }
  return out;
}

// ---------- formas ----------
const CONE_IN = 0.27;
const CONE_OUT = 0.72;
const CONE_DEPTH = 0.34;
const coneZ = (r: number) => -CONE_DEPTH * (1 - (r - CONE_IN) / (CONE_OUT - CONE_IN));

function speaker(c: Ctx): Line[] {
  const L: Line[] = [];
  const ex = c.ex;
  L.push(line(circle(1, [0, 0, 0], 72), ink(0.16, 1.2)), line(circle(0.9, [0, 0, 0.015], 72), ink(0.16, 1.2)));
  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2 + Math.PI / 8;
    L.push(line(circle(0.022, [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0.005], 10), ink(0.16)));
  }
  // suspensão
  for (let k = 0; k <= 4; k++) {
    const u = k / 4;
    L.push(line(circle(0.88 - u * (0.88 - CONE_OUT), [0, 0, 0.07 * Math.sin(Math.PI * u) + ex * u], 72), acc(0.14 + c.energy * 0.35, 1)));
  }
  // cone ondulando com a forma de onda
  for (let k = 0; k <= 9; k++) {
    const r = CONE_OUT - (k / 9) * (CONE_OUT - CONE_IN);
    const pts: V3[] = [];
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const rr = r * (1 + c.wave(((i / 72) + k * 0.07) % 1) * 0.035 * (0.3 + k / 9));
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr, coneZ(r) + ex]);
    }
    L.push(line(pts, ink(0.095)));
  }
  for (let s = 0; s < 24; s++) {
    const a = (s / 24) * Math.PI * 2;
    L.push(line([CONE_OUT, CONE_IN].map((r) => [Math.cos(a) * r, Math.sin(a) * r, coneZ(r) + ex] as V3), ink(0.095)));
  }
  // calota
  for (let k = 0; k < 4; k++) {
    const r = Math.max(CONE_IN * (1 - k / 4), 0.03);
    L.push(line(circle(r, [0, 0, -CONE_DEPTH + 0.13 * Math.sqrt(1 - (r / CONE_IN) ** 2) + ex * 1.05]), acc(0.22 + c.energy * 0.5, 1.4)));
  }
  // traseira: cesta e ímã
  L.push(line(circle(0.42, [0, 0, -0.58]), ink(0.06)), line(circle(0.42, [0, 0, -0.82]), ink(0.06)));
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2 + Math.PI / 6;
    const [x, y] = [Math.cos(a), Math.sin(a)];
    L.push(line([[x, y, 0], [x * 0.8, y * 0.8, -0.32], [x * 0.42, y * 0.42, -0.58], [x * 0.42, y * 0.42, -0.82]], ink(0.06)));
  }
  return L;
}

function vinyl(c: Ctx): Line[] {
  const L: Line[] = [];
  const o: V3 = [-0.12, 0, 0];
  L.push(line(circle(1, o, 72), ink(0.17, 1.2)), line(circle(1, [o[0], 0, -0.05], 72), ink(0.07)));
  for (let k = 0; k < 7; k++) {
    const r = 0.43 + k * 0.08;
    const pts: V3[] = circle(r, o, 72).map((p, i) => {
      const w = 1 + c.wave((i / 72 + k * 0.13) % 1) * 0.012;
      return [o[0] + (p[0] - o[0]) * w, p[1] * w, 0] as V3;
    });
    L.push(line(pts, ink(0.075)));
  }
  L.push(line(circle(0.33, o, 60), acc(0.3 + c.energy * 0.45, 1.4)), line(circle(0.035, o, 12), ink(0.2)));
  // marcas do selo girando (33⅓ rpm, mais rápido com foco)
  for (const off of [0, Math.PI * 0.85]) {
    const a = c.spin + off;
    L.push(line([[o[0] + Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.005], [o[0] + Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.005]], acc(0.4 + c.energy * 0.4, 1.4)));
  }
  // braço com cápsula
  L.push(line(circle(0.08, [1.02, 0.82, 0.04], 16), ink(0.16)));
  L.push(line([[1.02, 0.82, 0.08], [0.98, 0.1, 0.08], [0.66, -0.12, 0.04], [0.6, -0.08, 0.02]], ink(0.18, 1.3)));
  const lift = Math.max(0, c.ex) * 0.4;
  return mapLines(L, (p) => rotX(-0.95)([p[0], p[1], p[2] + (p[0] > 0.55 ? lift : 0)]));
}

function bars(c: Ctx): Line[] {
  const L: Line[] = [];
  const cols = 8;
  const rows = 3;
  const base = -0.55;
  for (let j = rows - 1; j >= 0; j--) {
    for (let i = 0; i < cols; i++) {
      const x0 = (i - cols / 2) * 0.24 + 0.04;
      const x1 = x0 + 0.16;
      const z0 = (j - 1) * 0.3;
      const z1 = z0 - 0.18;
      const v = c.band((i + j * 0.33) / cols);
      const top = base + Math.min(1.35, 0.12 + v * 2.4 * (1 - j * 0.22) + c.ex * 0.5);
      const front = j === 0;
      L.push(line(rect(x0, base, x1, top, z0), front ? ink(0.14, 1.1) : ink(0.07)));
      L.push(line([[x0, top, z0], [x0, top, z1], [x1, top, z1], [x1, top, z0]], front ? acc(0.3 + c.energy * 0.5, 1.4) : acc(0.12)));
    }
  }
  L.push(line([[-1.05, base, 0.12], [1.05, base, 0.12], [1.05, base, -0.8], [-1.05, base, -0.8], [-1.05, base, 0.12]], ink(0.1)));
  return mapLines(L, (p) => rotX(0.38)(rotY(-0.35)([p[0], p[1] + 0.1, p[2] + 0.3])));
}

function cassette(c: Ctx): Line[] {
  const L: Line[] = [];
  const W = 0.95;
  const H = 0.6;
  L.push(line(rect(-W, -H, W, H, 0.07), ink(0.17, 1.2)), line(rect(-W, -H, W, H, -0.07), ink(0.07)));
  for (const [x, y] of [[-W, -H], [-W, H], [W, H], [W, -H]]) L.push(line([[x, y, 0.07], [x, y, -0.07]], ink(0.07)));
  // etiqueta
  L.push(line(rect(-0.8, -0.1, 0.8, 0.48, 0.075), acc(0.22 + c.energy * 0.35)));
  L.push(line([[-0.68, 0.36, 0.075], [0.3, 0.36, 0.075]], ink(0.12)), line([[-0.68, 0.26, 0.075], [0.55, 0.26, 0.075]], ink(0.08)));
  // janela e bobinas girando
  L.push(line(rect(-0.5, -0.3, 0.5, 0.06, 0.075), ink(0.12)));
  for (const x of [-0.32, 0.32]) {
    L.push(line(circle(0.14, [x, -0.12, 0.075], 32), ink(0.16)));
    L.push(line(circle(0.05, [x, -0.12, 0.075], 16), ink(0.16)));
    for (let s = 0; s < 3; s++) {
      const a = -c.spin * 1.6 + (s / 3) * Math.PI * 2;
      L.push(line([[x + Math.cos(a) * 0.05, -0.12 + Math.sin(a) * 0.05, 0.075], [x + Math.cos(a) * 0.13, -0.12 + Math.sin(a) * 0.13, 0.075]], acc(0.35 + c.energy * 0.4)));
    }
  }
  // fita passando embaixo
  L.push(line([[-0.46, -0.16, 0.075], [-0.5, -0.5, 0.075], [0.5, -0.5, 0.075], [0.46, -0.16, 0.075]], acc(0.2 + c.energy * 0.3)));
  L.push(line([[-0.6, -H, 0.075], [-0.5, -0.4, 0.075], [0.5, -0.4, 0.075], [0.6, -H, 0.075]], ink(0.1)));
  for (const [x, y] of [[-0.86, 0.52], [0.86, 0.52], [-0.86, -0.52], [0.86, -0.52], [0, -0.52]]) L.push(line(circle(0.025, [x, y, 0.075], 10), ink(0.15)));
  const s = 1 + c.ex * 0.25;
  return mapLines(L, (p) => rotX(0.12)([p[0] * s, p[1] * s, p[2]]));
}

function headphones(c: Ctx): Line[] {
  const L: Line[] = [];
  // arco
  for (const z of [-0.07, 0.07]) L.push(line(circle(0.82, [0, -0.12, z], 48, 0.12 * Math.PI, 0.88 * Math.PI), ink(0.17, 1.2)));
  L.push(line(circle(0.74, [0, -0.12, 0], 48, 0.2 * Math.PI, 0.8 * Math.PI), acc(0.18 + c.energy * 0.3)));
  // conchas (anéis no plano yz), almofada pulsa com os graves
  const cup = (r: number, x: number, z0 = 0) =>
    Array.from({ length: 41 }, (_, i) => {
      const a = (i / 40) * Math.PI * 2;
      return [x, -0.38 + Math.cos(a) * r * 1.2, z0 + Math.sin(a) * r] as V3;
    });
  const pump = 1 + c.ex * 0.6;
  for (const side of [-1, 1]) {
    L.push(line(cup(0.3, side * 0.95), ink(0.17, 1.2)));
    L.push(line(cup(0.33, side * 0.87), ink(0.12)));
    L.push(line(cup(0.27 * pump, side * 0.77), acc(0.25 + c.energy * 0.45, 1.3)));
    L.push(line(cup(0.12, side * 0.96), ink(0.1)));
    // garfo ligando o arco à concha
    L.push(line([[side * 0.78, 0.17, 0], [side * 0.92, 0.0, 0], [side * 0.92, -0.04, 0]], ink(0.14)));
  }
  return mapLines(L, rotY(0.55));
}

function computer(c: Ctx): Line[] {
  const L: Line[] = [];
  const W = 0.86;
  const top = 0.68;
  const bot = -0.3;
  // gabinete do monitor (frente e fundo) e a tela
  L.push(line(rect(-W, bot, W, top, 0.06), ink(0.18, 1.3)), line(rect(-W, bot, W, top, -0.12), ink(0.07)));
  for (const [x, y] of [[-W, bot], [-W, top], [W, top], [W, bot]]) L.push(line([[x, y, 0.06], [x, y, -0.12]], ink(0.07)));
  L.push(line(rect(-0.74, -0.16, 0.74, 0.57, 0.065), ink(0.13)));
  // terminal: prompt + linhas digitando, cursor piscando
  const rows = [0.44, 0.3, 0.16, 0.02];
  const cycle = (c.t * 0.45) % 1;
  rows.forEach((y, k) => {
    const len = [0.9, 1.15, 0.7, 0][k];
    const shown = Math.max(0, Math.min(1, cycle * 4 - k));
    L.push(line([[-0.64, y, 0.07], [-0.56, y - 0.04, 0.07], [-0.64, y - 0.08, 0.07]], acc(0.4 + c.energy * 0.3)));
    // sempre a mesma quantidade de linhas (a troca de forma interpola linha a linha)
    if (len > 0) L.push(line([[-0.48, y - 0.04, 0.07], [-0.48 + Math.max(0.01, len * shown), y - 0.04, 0.07]], ink(shown > 0 ? (k === 1 ? 0.16 : 0.11) : 0, 1.1)));
  });
  const blink = Math.sin(c.t * 6) > 0 ? 0.55 : 0.05;
  L.push(line(rect(-0.47, -0.07, -0.38, 0.04, 0.07), acc(blink)));
  // pé e base
  L.push(line([[-0.12, bot, -0.03], [-0.2, -0.56, -0.03], [0.2, -0.56, -0.03], [0.12, bot, -0.03]], ink(0.12)));
  L.push(line([[-0.42, -0.56, 0.18], [0.42, -0.56, 0.18], [0.42, -0.56, -0.24], [-0.42, -0.56, -0.24], [-0.42, -0.56, 0.18]], ink(0.12)));
  // teclado na frente, teclas batem com os graves
  const kz = 0.42;
  const ky = -0.62;
  L.push(line([[-0.8, ky, kz + 0.28], [0.8, ky, kz + 0.28], [0.8, ky, kz - 0.06], [-0.8, ky, kz - 0.06], [-0.8, ky, kz + 0.28]], ink(0.14, 1.1)));
  for (let r = 0; r < 3; r++) {
    const z = kz + 0.2 - r * 0.1;
    const press = r === 1 ? c.ex * 0.04 : 0;
    L.push(line([[-0.7, ky + 0.02 - press, z], [0.7, ky + 0.02 - press, z]], r === 1 ? acc(0.18 + c.energy * 0.35) : ink(0.08)));
  }
  // LED de energia
  L.push(line(circle(0.025, [0.74, -0.23, 0.065], 10), acc(0.5)));
  return mapLines(L, (p) => rotX(0.22)(rotY(-0.3)([p[0], p[1] + 0.05, p[2]])));
}

function mail(c: Ctx, open: boolean): Line[] {
  const L: Line[] = [];
  const W = 0.85;
  const H = 0.52;
  // papel (sobe quando abre)
  const rise = open ? 0.62 + Math.sin(c.t * 2) * 0.03 : 0;
  const pa = open ? 1 : 0;
  L.push(line(rect(-0.72, -0.4, 0.72, 0.36 + rise, -0.02), ink(0.15 * pa, 1.1)));
  for (let k = 0; k < 3; k++) {
    const y = 0.22 + rise - k * 0.12;
    L.push(line([[-0.58, y, -0.02], [0.58 - k * 0.22, y, -0.02]], k === 0 ? acc(0.4 * pa, 1.4) : ink(0.1 * pa)));
  }
  // corpo do envelope
  L.push(line(rect(-W, -H, W, H, 0), ink(0.18, 1.3)), line(rect(-W, -H, W, H, -0.05), ink(0.07)));
  L.push(line([[-W, -H, 0.005], [0, 0.04, 0.005], [W, -H, 0.005]], ink(0.12)));
  // aba: gira em torno da borda de cima
  const th = open ? 2.55 : 0.04 + c.ex * 0.3;
  const tip: V3 = [0, H - 0.62 * Math.cos(th), 0.62 * Math.sin(th) + 0.01];
  L.push(line([[-W, H, 0.01], tip, [W, H, 0.01]], acc(0.32 + c.energy * 0.45, 1.5)));
  // selo
  L.push(line(circle(0.06, [tip[0], tip[1] + (open ? 0 : 0.08), tip[2] + 0.005], 14), acc(open ? 0 : 0.45)));
  // linhas de "envio" saindo pela direita
  for (let k = 0; k < 3; k++) {
    const u = (c.t * 0.8 + k / 3) % 1;
    const y = -0.2 + k * 0.18;
    L.push(line([[W + 0.08 + u * 0.4, y, 0], [W + 0.2 + u * 0.4, y, 0]], acc((open ? 0.35 : 0.15) * Math.sin(Math.PI * u))));
  }
  // aberto, o conjunto desce um pouco para o papel caber no visor
  return open ? mapLines(L, (p) => [p[0], p[1] - 0.24, p[2]]) : L;
}

const BUILD: Record<ShapeId, (c: Ctx) => Line[]> = {
  speaker,
  vinyl,
  bars,
  cassette,
  headphones,
  computer,
  mail: (c) => mail(c, false),
  "mail-open": (c) => mail(c, true),
};

const ease = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);

/** Nome de cada forma no visor */
export const SHAPE_LABEL: Record<ShapeId, string> = {
  speaker: "Falante",
  vinyl: "Toca-discos",
  bars: "Espectro",
  cassette: "Fita",
  headphones: "Fone",
  computer: "Terminal",
  mail: "Envelope",
  "mail-open": "Enviando",
};

export function createMorph(initial: ShapeId = "speaker") {
  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  let ex = 0; // excursão (mola): cone, almofadas, abas
  let exV = 0;
  let spin = 0;
  let shape: ShapeId = initial;
  let snapshot: Line[] | null = null;
  let m = 1;
  let shown: Line[] = [];
  const pulses: { age: number; power: number }[] = [];

  const setShape = (id: ShapeId) => {
    if (id === shape) return;
    snapshot = shown.length ? shown : null; // parte do que está na tela, mesmo no meio de outra troca
    shape = id;
    m = 0;
    exV += 1.2;
  };

  const punch = (power: number, wave = false) => {
    exV += power * 2.2;
    if (wave && pulses.length < 6) pulses.push({ age: 0, power });
  };

  const step = (inp: MorphInput) => {
    const dt = Math.min(inp.dt, 0.05);
    let ty = Math.sin(inp.t * 0.23) * 0.35;
    let tp = Math.sin(inp.t * 0.31 + 1) * 0.18;
    const target = inp.focus ?? (inp.pointer.active ? inp.pointer : null);
    if (target) {
      ty = Math.max(-1, Math.min(1, (target.x - inp.origin.x) * 1.5));
      tp = Math.max(-0.7, Math.min(0.7, -(target.y - inp.origin.y) * 1.1));
    }
    const k = 1 - Math.pow(0.04, dt);
    yaw += (ty - yaw) * k;
    pitch += (tp - pitch) * k;
    roll += (Math.max(-0.5, Math.min(0.5, inp.scrollVel * 0.012)) - roll) * k;

    exV += (-260 * ex - 14 * exV + inp.bass * 18 + inp.kick * 120) * dt;
    ex += exV * dt;
    spin += dt * (3.49 + (inp.focus ? 4 : 0) + inp.energy * 6); // ~33⅓ rpm

    m = Math.min(1, m + dt / MORPH_TIME);
    for (const p of pulses) p.age += dt * (0.55 + p.power * 0.3);
    while (pulses.length && pulses[0].age > 1) pulses.shift();
  };

  /** Interpola duas listas de linhas; a que sobra aparece/some (opacidade 0). */
  const blend = (from: Line[], to: Line[]): Line[] => {
    const n = Math.max(from.length, to.length);
    const out: Line[] = [];
    for (let i = 0; i < n; i++) {
      const a = from[i] ?? { ...from[i % from.length], a: 0 };
      const b = to[i] ?? { ...to[i % to.length], a: 0 };
      // escalonado: as linhas trocam em onda, não todas juntas
      const u = ease(Math.max(0, Math.min(1, m * 1.6 - (i / n) * 0.6)));
      const burst = 1 + Math.sin(Math.PI * u) * 0.18;
      out.push({
        pts: a.pts.map((p, j) => {
          const q = b.pts[j];
          return [(p[0] + (q[0] - p[0]) * u) * burst, (p[1] + (q[1] - p[1]) * u) * burst, (p[2] + (q[2] - p[2]) * u) * burst] as V3;
        }),
        ac: a.ac + (b.ac - a.ac) * u,
        a: a.a + (b.a - a.a) * u,
        w: a.w + (b.w - a.w) * u,
      });
    }
    return out;
  };

  /** Avança física e forma (1x por quadro). */
  const update = (inp: MorphInput) => {
    step(inp);
    const ctx: Ctx = { ...inp, ex, spin };
    const target = BUILD[shape](ctx).map((l) => ({ ...l, pts: resample(l.pts) }));
    shown = snapshot && m < 1 ? blend(snapshot, target) : target;
    if (m >= 1) snapshot = null;
  };

  /** Desenha o estado atual num contexto, na posição dada. */
  const render = (c: CanvasRenderingContext2D, place: Placement) => {
    if (place.alpha < 0.01) return;
    const { cx, cy, size } = place;
    const dist = 3.4;
    const twist = Math.sin(Math.PI * m) * 0.9; // gira durante a troca de forma
    const [cyw, syw] = [Math.cos(yaw + twist), Math.sin(yaw + twist)];
    const [cp, sp] = [Math.cos(pitch), Math.sin(pitch)];
    const [cr, sr] = [Math.cos(roll), Math.sin(roll)];

    const project = (p: V3): [number, number, number] => {
      let [x, y, z] = p;
      [x, y] = [x * cr - y * sr, x * sr + y * cr];
      [x, z] = [x * cyw + z * syw, -x * syw + z * cyw];
      [y, z] = [y * cp - z * sp, y * sp + z * cp];
      const s = dist / (dist - z);
      return [cx + x * size * s, cy - y * size * s, z];
    };

    const stroke = (pts: V3[], ac: number, a: number, width: number) => {
      if (a < 0.004) return;
      let zSum = 0;
      c.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const [x, y, z] = project(pts[i]);
        zSum += z;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      const depth = Math.max(0.25, Math.min(1, 0.75 + (zSum / pts.length) * 0.9));
      const [ir, ig, ib] = place.ink;
      const r = Math.round(ir + (255 - ir) * ac);
      const g = Math.round(ig + (91 - ig) * ac);
      const b = Math.round(ib + (46 - ib) * ac);
      c.strokeStyle = `rgba(${r},${g},${b},${Math.min(1, a * depth * place.gain) * place.alpha})`;
      c.lineWidth = width;
      c.stroke();
    };

    c.lineJoin = "round";
    for (const l of shown) stroke(l.pts, l.ac, l.a, l.w);
    // ondas de pressão saindo da frente
    for (const p of pulses) {
      stroke(circle(0.3 + p.age * 1.6, [0, 0, 0.1 + p.age * 0.9], 48), 1, (1 - p.age) ** 2 * (0.25 + p.power * 0.3), 1.5);
    }
  };

  return { update, render, punch, setShape, get shape() { return shape; } };
}
