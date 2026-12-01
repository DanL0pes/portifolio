import { SILHOUETTE_PATH, SILHOUETTE_VIEWBOX } from "./silhouette";
import type { ShapeId } from "./morph3d";

/**
 * Busto do Daniel em dot-matrix 3D, na faixa vazia à esquerda dos módulos.
 * Os pontos vêm da silhueta (silhouette.ts) rasterizada numa grade; a profundidade
 * de cada ponto é a distância até a borda (vira um relevo arredondado), então o
 * busto pode girar um pouco em 3D sem lib nenhuma.
 *
 * Reage a:
 * - mouse: vira a cabeça para o cursor (ou para o conteúdo, parado);
 * - música: balança no ritmo, os pontos acendem com os graves e ganha fones;
 * - seção: fones no "Sobre", balão "..." no "Contato" (e no hover do e-mail).
 */

type Dot = { x: number; y: number; z: number };

export type BuddyInput = {
  t: number;
  dt: number;
  bass: number;
  energy: number;
  music: boolean;
  shape: ShapeId;
  pointer: { x: number; y: number; active: boolean };
  origin: { x: number; y: number };
};

export type BuddyPlace = { cx: number; cy: number; size: number; alpha: number };

const COLS = 36;

function buildDots() {
  const [, , vw, vh] = SILHOUETTE_VIEWBOX.split(" ").map(Number);
  const scale = COLS / vw;
  const rows = Math.ceil(vh * scale);
  const cv = document.createElement("canvas");
  cv.width = COLS;
  cv.height = rows;
  const ctx = cv.getContext("2d")!;
  ctx.scale(scale, scale);
  ctx.fill(new Path2D(SILHOUETTE_PATH));
  const data = ctx.getImageData(0, 0, COLS, rows).data;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < COLS && y < rows && data[(y * COLS + x) * 4 + 3] > 110;

  // distância até a borda (BFS em grade) → relevo
  const dist = new Int16Array(COLS * rows).fill(-1);
  const queue: number[] = [];
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < COLS; x++) {
      if (!inside(x, y)) continue;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      if (edge) {
        dist[y * COLS + x] = 1;
        queue.push(y * COLS + x);
      }
    }
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q];
    const [x, y] = [i % COLS, Math.floor(i / COLS)];
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (!inside(nx, ny) || dist[ny * COLS + nx] !== -1) continue;
      dist[ny * COLS + nx] = dist[i] + 1;
      queue.push(ny * COLS + nx);
    }
  }

  // normaliza: altura total = 2 (de -1 a 1), centro no meio
  const dots: Dot[] = [];
  const u = 2 / rows;
  let top = rows;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < COLS; x++) {
      const d = dist[y * COLS + x];
      if (d < 0) continue;
      top = Math.min(top, y);
      dots.push({ x: (x - COLS / 2) * u, y: (rows / 2 - y) * u, z: Math.sqrt(d) * u * 1.6 });
    }

  // cabeça: linhas do topo até ~38% da altura da figura
  const headRows = dots.filter((p) => p.y > 1 - (top * u) - 0.78);
  const xs = headRows.map((p) => p.x);
  const head = {
    cx: xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length),
    top: 1 - top * u,
    halfW: (Math.max(...xs) - Math.min(...xs)) / 2,
  };
  return { dots, head };
}

export function createBuddy() {
  let model: ReturnType<typeof buildDots> | null = null;
  let yaw = 0.3;
  let pitch = 0;
  let nod = 0;
  let phones = 0; // 0..1, fones aparecendo
  let bubble = 0; // 0..1, balão aparecendo

  const update = (inp: BuddyInput) => {
    if (!model) model = buildDots();
    const dt = Math.min(inp.dt, 0.05);
    const k = 1 - Math.pow(0.05, dt);
    // parado, olha para o conteúdo (à direita); com mouse, para o cursor
    let ty = 0.32 + Math.sin(inp.t * 0.4) * 0.06;
    let tp = 0;
    if (inp.pointer.active) {
      ty = Math.max(-0.5, Math.min(0.55, (inp.pointer.x - inp.origin.x) * 1.2));
      tp = Math.max(-0.25, Math.min(0.25, -(inp.pointer.y - inp.origin.y) * 0.5));
    }
    yaw += (ty - yaw) * k;
    pitch += (tp - pitch) * k;
    // balança no ritmo
    nod += ((inp.music ? Math.sin(inp.t * 7.5) * (0.04 + inp.bass * 0.12) : 0) - nod) * 0.25;
    const wantPhones = inp.music || inp.shape === "headphones";
    const wantBubble = inp.shape === "computer" || inp.shape === "mail" || inp.shape === "mail-open";
    phones += ((wantPhones ? 1 : 0) - phones) * k;
    bubble += ((wantBubble ? 1 : 0) - bubble) * k;
  };

  const render = (c: CanvasRenderingContext2D, place: BuddyPlace, inp: BuddyInput) => {
    if (!model || place.alpha < 0.01) return;
    const { cx, cy, size } = place;
    const s = size / 2;
    const dist = 3.2;
    const [cyw, syw] = [Math.cos(yaw), Math.sin(yaw)];
    const p = pitch + nod;
    const [cp, sp] = [Math.cos(p), Math.sin(p)];
    const proj = (x: number, y: number, z: number): [number, number, number] => {
      // gira em torno do pescoço (um pouco abaixo da cabeça)
      const py = y - 0.1;
      let [X, Z] = [x * cyw + z * syw, -x * syw + z * cyw];
      let Y = py * cp - Z * sp;
      Z = py * sp + Z * cp;
      Y += 0.1;
      const f = dist / (dist - Z);
      return [cx + X * s * f, cy - Y * s * f, Z];
    };

    const r = Math.max(1.1, (s / COLS) * 1.05);
    const scanY = 1 - ((inp.t * 0.35) % 1.4) * 2; // faixa clara descendo
    for (const d of model.dots) {
      const [x, y, z] = proj(d.x, d.y, d.z);
      const lit = Math.max(0, 1 - Math.abs(d.y - scanY) * 6);
      const a = (0.1 + z * 0.12 + inp.energy * 0.18 + lit * 0.25) * place.alpha;
      c.fillStyle = lit > 0.1 ? `rgba(255,91,46,${Math.min(0.85, a + lit * 0.2)})` : `rgba(21,21,21,${Math.min(0.5, a)})`;
      c.beginPath();
      c.arc(x, y, r * (0.8 + z * 0.35), 0, Math.PI * 2);
      c.fill();
    }

    const { head } = model;
    const accent = (alpha: number) => `rgba(255,91,46,${alpha * place.alpha})`;
    // fones: arco de pontos por cima da cabeça + conchas
    if (phones > 0.02) {
      const R = head.halfW * 1.12;
      const hy = head.top - R * 0.95;
      c.fillStyle = accent(0.55 * phones);
      for (let i = 0; i <= 22; i++) {
        const a = Math.PI * (i / 22);
        const [x, y] = proj(head.cx + Math.cos(a) * R, hy + Math.sin(a) * R * (0.6 + 0.4 * phones), 0.12);
        c.beginPath();
        c.arc(x, y, r * 1.1, 0, Math.PI * 2);
        c.fill();
      }
      for (const side of [-1, 1]) {
        for (let k = 0; k < 9; k++) {
          const [x, y] = proj(head.cx + side * R * 1.02, hy - 0.04 - (k % 3) * 0.07, 0.1 + Math.floor(k / 3) * 0.06);
          c.beginPath();
          c.arc(x, y, r * 1.25, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    // balão "..." ao lado da cabeça
    if (bubble > 0.02) {
      const bx = head.cx + head.halfW * 1.9;
      const by = head.top - 0.05;
      c.strokeStyle = accent(0.5 * bubble);
      c.lineWidth = 1.4;
      const [x0, y0] = proj(bx - 0.28, by + 0.17, 0.2);
      const [x1, y1] = proj(bx + 0.28, by - 0.17, 0.2);
      c.beginPath();
      c.roundRect(x0, y0, x1 - x0, y1 - y0, 8);
      c.stroke();
      for (let i = 0; i < 3; i++) {
        const on = Math.floor(inp.t * 3) % 3 >= i;
        const [x, y] = proj(bx - 0.13 + i * 0.13, by, 0.2);
        c.fillStyle = accent((on ? 0.8 : 0.25) * bubble);
        c.beginPath();
        c.arc(x, y, r * 1.3, 0, Math.PI * 2);
        c.fill();
      }
    }
  };

  return { update, render };
}
