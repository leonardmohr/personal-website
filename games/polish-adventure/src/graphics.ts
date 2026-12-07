// Graphics: character sprites, tiles, objects, creatures.
import { drawText, measure } from '../../shared/src/font';
import type { Ctx } from '../../shared/src/types';

export function mkCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d')!; x.imageSmoothingEnabled = false;
  return [c, x];
}
export function hash2(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const R = (ctx: Ctx, x: number, y: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
export const P = (ctx: Ctx, x: number, y: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };

// ---------- Characters ----------
const CH_FRONT = [
  "................",
  "....oooooooo....",
  "...ohhhhhhhho...",
  "..ohhhhhhhhhho..",
  "..ohhhhhhhhhho..",
  "..ohhssssssHho..",
  "..ohsessssesho..",
  "..ohsessssesho..",
  "...osssssssso...",
  "....oossssoo....",
  "...occcssccco...",
  "..occcccccccco..",
  "..occcccccccco..",
  "..osccccccccso..",
  "..ooCCCCCCCCoo..",
  "...oppppppppo...",
  "...opppoopppo...",
  "...okkkookkko...",
  "...oooo..oooo...",
  "................",
];
const CH_FRONT_WA = ["...oppppppppo...", "...opppoopppo...", "...okkkoopppo...", "...oooo.okkko...", "........oooo...."];
const CH_FRONT_WB = ["...oppppppppo...", "...opppoopppo...", "...opppookkko...", "...okkko.oooo...", "...oooo........."];
const CH_BACK = CH_FRONT.map((r, i) => {
  if (i >= 5 && i <= 7) return "..ohhhhhhhhhho..";
  if (i === 8) return "...ohhhhhhhho...";
  return r;
});
const CH_SIDE = [
  "................",
  ".....ooooooo....",
  "....ohhhhhhho...",
  "...ohhhhhhhhho..",
  "...ohhhhhhhhho..",
  "...oshhhhhhhho..",
  "..osesshhhhhho..",
  "..osesshhhhhho..",
  "...ossssshhho...",
  "....oosssoo.....",
  "....occcccco....",
  "....occcccco....",
  "....occcccco....",
  "....occsccco....",
  "....oCCCCCCo....",
  ".....oppppo.....",
  ".....oppppo.....",
  "....okkkkko.....",
  "....ooooooo.....",
  "................",
];
const CH_SIDE_W = ["....opppppo.....", "...opppopppo....", "..okkko.okkko...", "..ooooo.ooooo..."];

export const FEM: any = {
  front: { 8: "..ohssssssssho..", 9: "..ohoossssooho..", 10: "..ohcccsscccho.." },
  back: { 8: "..ohhhhhhhhhho..", 9: "..ohhhhhhhhhho..", 10: "..ohhhhhhhhhho..", 11: "..occhhhhhhcco.." },
  side: { 8: "...osssshhhho...", 9: "....oosssohho...", 10: "....occccchho..." },
};
export const BASEPAL: Record<string, string> = { o: '#303040', s: '#f8c8a0', S: '#d8a078', e: '#202028', w: '#f8f8f8', k: '#504048' };

export function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 1) { r = Math.round(r * f); g = Math.round(g * f); b = Math.round(b * f); }
  else { r = Math.round(r + (255 - r) * (f - 1)); g = Math.round(g + (255 - g) * (f - 1)); b = Math.round(b + (255 - b) * (f - 1)); }
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

const charCache = new Map<string, HTMLCanvasElement>();

export function charSprite(def: any, dir: string, frame: number): HTMLCanvasElement {
  const key = JSON.stringify(def) + dir + frame;
  const cached = charCache.get(key); if (cached) return cached;
  const view = dir === 'down' ? 'front' : dir === 'up' ? 'back' : 'side';
  let rows = (view === 'front' ? CH_FRONT : view === 'back' ? CH_BACK : CH_SIDE).slice();
  if (def.fem) { const o = FEM[view]; for (const k in o) rows[+k] = o[k]; }
  if (view === 'front' && frame === 1) rows.splice(15, 5, ...CH_FRONT_WA);
  if (view === 'front' && frame === 3) rows.splice(15, 5, ...CH_FRONT_WB);
  if (view === 'back' && frame === 1) rows.splice(15, 5, ...CH_FRONT_WB);
  if (view === 'back' && frame === 3) rows.splice(15, 5, ...CH_FRONT_WA);
  if (view === 'side' && (frame === 1 || frame === 3)) rows.splice(15, 4, ...CH_SIDE_W);
  rows = rows.map(r => r.padEnd(16, '.').slice(0, 16));
  if (def.bun) { rows[0] = "......oooo......"; rows[1] = "....oohhhhoo...."; }
  if (def.cap) {
    for (const i of [2, 3]) rows[i] = rows[i].replace(/h/g, 'a');
    if (view === 'front') rows[4] = rows[4].replace(/h/g, 'A');
    if (view === 'side') rows[4] = "..oAAAhhhhhho..".padEnd(16, '.');
  }
  if (def.hat) {
    rows[0] = "....oooooooo...."; rows[1] = "...oaaaaaaaao...";
    rows[2] = "..oaaaaaaaaaao.."; rows[3] = ".oAAAAAAAAAAAAo.";
  }
  const pal: any = { ...BASEPAL, h: def.hair || '#704830', c: def.shirt || '#4878d8', p: def.pants || '#384060', k: def.shoes || BASEPAL.k, s: def.skin || BASEPAL.s };
  pal.H = shade(pal.h, 0.75); pal.C = shade(pal.c, 0.78);
  pal.a = def.capColor || '#d84040'; pal.A = shade(pal.a, 0.7);
  const [c, x] = mkCanvas(16, 20);
  rows.forEach((r, yy) => { for (let xx = 0; xx < 16; xx++) { const ch = r[xx]; if (ch === '.' || !pal[ch]) continue; P(x, xx, yy, pal[ch]); } });
  if (def.glasses) {
    x.fillStyle = '#181820';
    if (view === 'front') { x.fillRect(4, 6, 3, 2); x.fillRect(9, 6, 3, 2); x.fillRect(7, 6, 2, 1); }
    if (view === 'side') { x.fillRect(3, 6, 3, 2); }
  }
  if (def.beard && view !== 'back') { x.fillStyle = pal.h; if (view === 'front') { x.fillRect(5, 8, 6, 1); x.fillRect(6, 9, 4, 1); } else { x.fillRect(4, 8, 4, 1); } }
  let out = c;
  if (dir === 'right') {
    const [c2, x2] = mkCanvas(16, 20);
    x2.translate(16, 0); x2.scale(-1, 1); x2.drawImage(c, 0, 0); out = c2;
  }
  charCache.set(key, out); return out;
}

// ---------- Tiles ----------
export const COL: Record<string, string> = {
  grass: '#8cd070', grassB: '#6fbb57', grassD: '#58a048',
  tall: '#5cb04c', tallD: '#2f7a2c', tallL: '#9ee07c',
  path: '#e6d49c', pathD: '#cbb479', pathL: '#f4e8c0', pathE: '#b89c60',
  stone: '#d6d0c4', stoneD: '#b0a898', stoneL: '#ece8de',
  tree: '#2f8a3c', treeL: '#4cae4c', treeD: '#1f6a2c', treeO: '#163a22', trunk: '#7a5434',
  water: '#4f90e0', waterL: '#90c8f8', waterD: '#3a74c4',
  wood: '#e2b878', woodD: '#c49656', woodL: '#f0d098',
};

export function drawGrass(x: Ctx, ox: number, oy: number, tx: number, ty: number) {
  R(x, ox, oy, 16, 16, COL.grass);
  for (let i = 0; i < 3; i++) {
    const h = hash2(tx * 3 + i, ty * 7 - i);
    if (h < 0.55) {
      const bx = ox + Math.floor(hash2(tx + i, ty) * 13) + 1, by = oy + Math.floor(hash2(tx, ty + i) * 12) + 2;
      P(x, bx, by, COL.grassB); P(x, bx + 2, by, COL.grassB); P(x, bx + 1, by + 1, COL.grassB);
    }
  }
}
export function drawTall(x: Ctx, ox: number, oy: number, frame: number) {
  R(x, ox, oy, 16, 16, COL.tall);
  for (const [bx, by] of [[0, 1], [8, 1], [4, 8], [12, 8]]) {
    const sx = ox + bx, sy = oy + by;
    const sway = frame ? 1 : 0;
    for (let i = 0; i < 6; i++) { P(x, sx + 1 + Math.floor(i / 3) * 0 + (i < 3 ? 0 : 0), sy + i, i < 2 ? COL.tallL : COL.tallD); }
    for (let i = 0; i < 7; i++) { P(x, sx + (i < 3 ? sway : 0) + 0, sy + 6 - i, i > 4 ? COL.tallL : COL.tallD); }
    for (let i = 0; i < 6; i++) { P(x, sx + 3 + (i < 2 ? sway : 0), sy + 6 - i, i > 3 ? COL.tallL : COL.tallD); }
    for (let i = 0; i < 4; i++) { P(x, sx + 5, sy + 6 - i, i > 2 ? COL.tallL : COL.tallD); }
    P(x, sx + 2, sy + 6, COL.tallD); P(x, sx + 4, sy + 6, COL.tallD);
  }
}
export function drawTallFront(x: Ctx, ox: number, oy: number) {
  R(x, ox, oy + 10, 16, 6, COL.tall);
  for (const bx of [0, 4, 8, 12]) {
    P(x, ox + bx + 1, oy + 9, COL.tallD); P(x, ox + bx + 1, oy + 10, COL.tallD);
    P(x, ox + bx + 3, oy + 8, COL.tallL); P(x, ox + bx + 3, oy + 9, COL.tallD); P(x, ox + bx + 3, oy + 10, COL.tallD);
  }
  R(x, ox, oy + 15, 16, 1, COL.tallD);
}
export function drawFlowers(x: Ctx, ox: number, oy: number, tx: number, ty: number, frame: number) {
  drawGrass(x, ox, oy, tx, ty);
  const cols = [['#f05050', '#f8e050'], ['#f8f8f8', '#f8c830'], ['#f8a0c8', '#f8f0a0']];
  const ci = Math.floor(hash2(tx, ty * 3) * 3);
  for (const [fx, fy] of [[3, 3], [10, 9]]) {
    const cx = ox + fx + (frame && fx === 3 ? 1 : 0), cy = oy + fy;
    const [pc, cc] = cols[(ci + fx) % 3];
    P(x, cx, cy - 1, pc); P(x, cx - 1, cy, pc); P(x, cx + 1, cy, pc); P(x, cx, cy + 1, pc); P(x, cx, cy, cc);
    P(x, cx, cy + 2, COL.grassD);
  }
}
export function drawPath(x: Ctx, ox: number, oy: number, tx: number, ty: number, nb: any) {
  R(x, ox, oy, 16, 16, COL.path);
  for (let i = 0; i < 5; i++) {
    const h = hash2(tx * 11 + i, ty * 5 + i * 3);
    const px = ox + Math.floor(h * 15), py = oy + Math.floor(hash2(tx + i * 2, ty - i) * 15);
    P(x, px, py, i % 2 ? COL.pathD : COL.pathL);
  }
  if (nb) { if (!nb.u) R(x, ox, oy, 16, 1, COL.pathE); if (!nb.d) R(x, ox, oy + 15, 16, 1, COL.pathE); if (!nb.l) R(x, ox, oy, 1, 16, COL.pathE); if (!nb.r) R(x, ox + 15, oy, 1, 16, COL.pathE); }
}
export function drawStone(x: Ctx, ox: number, oy: number, tx: number, ty: number) {
  R(x, ox, oy, 16, 16, COL.stone);
  const off = (ty % 2) * 4;
  R(x, ox, oy + 7, 16, 1, COL.stoneD); R(x, ox, oy + 15, 16, 1, COL.stoneD);
  for (const bx of [0, 8]) {
    P(x, ox + ((bx + off) % 16), oy + 1, COL.stoneD);
    for (let i = 0; i < 6; i++) P(x, ox + ((bx + off) % 16), oy + i, COL.stoneD);
    for (let i = 0; i < 7; i++) P(x, ox + ((bx + off + 4) % 16), oy + 8 + i, COL.stoneD);
  }
  R(x, ox + 1, oy, 6, 1, COL.stoneL);
}
export function drawTree(x: Ctx, ox: number, oy: number, tx: number, ty: number) {
  drawGrass(x, ox, oy, tx, ty);
  const c = (cx: number, cy: number, r: number, col: string) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r + r * 0.8) P(x, ox + cx + xx, oy + cy + yy, col); };
  R(x, ox + 6, oy + 11, 4, 5, COL.trunk); R(x, ox + 6, oy + 11, 1, 5, '#5a3a24');
  c(7.5 | 0, 6, 7, COL.treeO); c(7, 6, 6, COL.treeD); c(7, 5, 5, COL.tree); c(5, 3, 2, COL.treeL); P(x, ox + 4, oy + 2, '#7ccc6c');
  P(x, ox + 10, oy + 8, COL.treeD); P(x, ox + 3, oy + 8, COL.treeD);
}
export function drawWater(x: Ctx, ox: number, oy: number, tx: number, ty: number, frame: number, nb: any) {
  R(x, ox, oy, 16, 16, COL.water);
  const s = frame ? 3 : 0;
  for (const [wx, wy] of [[2, 4], [9, 11]]) { R(x, ox + ((wx + s) % 14), oy + wy, 4, 1, COL.waterL); P(x, ox + ((wx + s) % 14) + 4, oy + wy - 1, COL.waterL); }
  if (nb) { if (!nb.u) { R(x, ox, oy, 16, 2, COL.waterD); R(x, ox, oy, 16, 1, '#e8e0b0'); } if (!nb.l) R(x, ox, oy, 1, 16, '#e8e0b0'); if (!nb.r) R(x, ox + 15, oy, 1, 16, '#e8e0b0'); if (!nb.d) R(x, ox, oy + 15, 16, 1, '#e8e0b0'); }
}
export function drawFence(x: Ctx, ox: number, oy: number, tx: number, ty: number) {
  drawGrass(x, ox, oy, tx, ty);
  R(x, ox, oy + 5, 16, 2, '#c89858'); R(x, ox, oy + 10, 16, 2, '#c89858'); R(x, ox, oy + 7, 16, 1, '#805030'); R(x, ox, oy + 12, 16, 1, '#805030');
  for (const px of [2, 12]) { R(x, ox + px, oy + 2, 3, 12, '#d8a868'); R(x, ox + px + 2, oy + 2, 1, 12, '#805030'); R(x, ox + px, oy + 14, 3, 1, '#604020'); }
}
export function drawWallTop(x: Ctx, ox: number, oy: number, theme: any) {
  const [b, s, d] = theme || ['#f0dcb0', '#e0c898', '#806048'];
  R(x, ox, oy, 16, 16, b); for (let i = 1; i < 16; i += 4) R(x, ox + i, oy, 1, 16, s);
  R(x, ox, oy, 16, 2, d);
}
export function drawWallLow(x: Ctx, ox: number, oy: number, theme: any) {
  const [b, s, d] = theme || ['#f0dcb0', '#e0c898', '#806048'];
  R(x, ox, oy, 16, 16, b); for (let i = 1; i < 16; i += 4) R(x, ox + i, oy, 1, 9, s);
  R(x, ox, oy + 9, 16, 7, '#b08058'); R(x, ox, oy + 9, 16, 1, '#d8a878'); R(x, ox, oy + 15, 16, 1, '#704830');
  for (let i = 3; i < 16; i += 5) R(x, ox + i, oy + 10, 1, 5, '#906040');
}
export function drawFloor(x: Ctx, ox: number, oy: number, tx: number, ty: number, kind: string) {
  if (kind === 'gym') { R(x, ox, oy, 16, 16, '#9aa6bc'); R(x, ox, oy, 16, 1, '#8090a8'); R(x, ox, oy, 1, 16, '#8090a8'); P(x, ox + 8, oy + 8, '#b4c0d4'); return; }
  if (kind === 'tile') { R(x, ox, oy, 16, 16, '#eae6dc'); R(x, ox, oy + 15, 16, 1, '#c8c0b0'); R(x, ox + 15, oy, 1, 16, '#c8c0b0'); if ((tx + ty) % 2) R(x, ox + 1, oy + 1, 14, 14, '#dcd6c8'); return; }
  R(x, ox, oy, 16, 16, COL.wood);
  const off = (tx % 2) * 8;
  for (let i = 3; i < 16; i += 4) R(x, ox, oy + i, 16, 1, COL.woodD);
  P(x, ox + ((off + 3) % 16), oy + 1, COL.woodD); P(x, ox + ((off + 11) % 16), oy + 5, COL.woodD); P(x, ox + ((off + 6) % 16), oy + 9, COL.woodD); P(x, ox + ((off + 13) % 16), oy + 13, COL.woodD);
  R(x, ox, oy, 16, 1, COL.woodL);
}
export function drawRug(x: Ctx, ox: number, oy: number, nb: any, col: any) {
  const [a, b] = col || ['#c85048', '#f0c060'];
  R(x, ox, oy, 16, 16, a);
  if (!nb.u) R(x, ox, oy + 1, 16, 1, b); if (!nb.d) R(x, ox, oy + 14, 16, 1, b);
  if (!nb.l) R(x, ox + 1, oy, 1, 16, b); if (!nb.r) R(x, ox + 14, oy, 1, 16, b);
  for (let i = 4; i < 16; i += 8) for (let j = 4; j < 16; j += 8) P(x, ox + i, oy + j, b);
}
export function drawMat(x: Ctx, ox: number, oy: number) {
  R(x, ox, oy, 16, 16, COL.wood); R(x, ox + 1, oy + 3, 14, 12, '#b04838');
  for (let i = 0; i < 3; i++) R(x, ox + 2, oy + 5 + i * 3, 12, 1, '#d86858');
}

// ---------- Objects (multi-tile) ----------
function frameBox(x: Ctx, ox: number, oy: number, w: number, h: number, fill: string, edge: string) {
  R(x, ox, oy, w, h, edge); R(x, ox + 1, oy + 1, w - 2, h - 2, fill);
}

export const OBJ: any = {
  bed(x: Ctx, ox: number, oy: number) {
    frameBox(x, ox + 1, oy + 1, 14, 30, '#f8f8f8', '#404858'); R(x, ox + 2, oy + 2, 12, 7, '#f8f8f8'); R(x, ox + 3, oy + 3, 10, 5, '#e0e8f8');
    R(x, ox + 2, oy + 11, 12, 19, '#5888d8'); R(x, ox + 2, oy + 11, 12, 2, '#88b0f0'); for (let i = 15; i < 30; i += 4) R(x, ox + 2, oy + i, 12, 1, '#4870c0');
  },
  table(x: Ctx, ox: number, oy: number, w: number) {
    R(x, ox + 1, oy + 2, w * 16 - 2, 10, '#a86838'); R(x, ox + 1, oy + 2, w * 16 - 2, 2, '#c88858'); R(x, ox + 1, oy + 12, w * 16 - 2, 2, '#704020');
    R(x, ox + 2, oy + 14, 2, 2, '#704020'); R(x, ox + w * 16 - 4, oy + 14, 2, 2, '#704020');
  },
  bookshelf(x: Ctx, ox: number, oy: number) {
    frameBox(x, ox, oy, 16, 32, '#8a5a30', '#4a2a18');
    for (let s = 0; s < 3; s++) {
      R(x, ox + 1, oy + 9 + s * 9, 14, 1, '#4a2a18');
      for (let b = 0; b < 6; b++) { const cs = ['#d04040', '#4070d0', '#40a050', '#e0b030', '#9050c0', '#e07030']; R(x, ox + 2 + b * 2, oy + 2 + s * 9, 2, 7, cs[(b + s * 2) % 6]); }
    }
  },
  tv(x: Ctx, ox: number, oy: number) {
    R(x, ox + 1, oy + 10, 14, 6, '#7a5434'); frameBox(x, ox + 1, oy + 1, 14, 11, '#506878', '#202830'); R(x, ox + 3, oy + 3, 10, 7, '#80c8e8'); R(x, ox + 4, oy + 4, 3, 2, '#c8f0ff');
  },
  stove(x: Ctx, ox: number, oy: number) {
    frameBox(x, ox, oy - 6, 16, 22, '#e8e8e8', '#606870'); R(x, ox + 1, oy - 5, 14, 4, '#c8c8d0'); P(x, ox + 4, oy - 3, '#e04040'); P(x, ox + 11, oy - 3, '#e04040');
    R(x, ox + 2, oy + 2, 12, 10, '#a0a8b0'); R(x, ox + 3, oy + 3, 10, 2, '#606870');
  },
  plant(x: Ctx, ox: number, oy: number) {
    R(x, ox + 4, oy + 10, 8, 6, '#b86838'); R(x, ox + 4, oy + 10, 8, 1, '#d88858');
    const L = (px: number, py: number) => { R(x, ox + px, oy + py, 3, 4, '#3a9a48'); P(x, ox + px, oy + py, '#68c868'); };
    L(6, 2); L(3, 5); L(9, 4); L(5, 7); L(8, 7); R(x, ox + 7, oy + 4, 1, 6, '#2a7038');
  },
  counter(x: Ctx, ox: number, oy: number, w: number, h: number) {
    R(x, ox, oy + 2, w * 16, h * 16 - 2, '#c87848'); R(x, ox, oy + 2, w * 16, 3, '#e8a070'); R(x, ox, oy + h * 16 - 3, w * 16, 3, '#8a4828');
    for (let i = 8; i < w * 16; i += 16) R(x, ox + i, oy + 5, 1, h * 16 - 8, '#a85a30');
  },
  shelf(x: Ctx, ox: number, oy: number, w: number) {
    frameBox(x, ox, oy - 12, w * 16, 28, '#e8e0d0', '#7a6a58');
    for (let s = 0; s < 2; s++) {
      R(x, ox + 1, oy - 1 + s * 12, w * 16 - 2, 1, '#7a6a58');
      for (let i = 0; i < w * 4; i++) { const cs = ['#e05050', '#f0c040', '#50a0e0', '#60c060', '#f08040', '#c070d0']; R(x, ox + 2 + i * 4, oy - 10 + s * 12, 3, 8, cs[(i * 7 + s * 3) % 6]); R(x, ox + 2 + i * 4, oy - 10 + s * 12, 3, 1, '#f8f8f8'); }
    }
  },
  blackboard(x: Ctx, ox: number, oy: number, w: number) {
    frameBox(x, ox, oy + 3, w * 16, 24, '#2e5a3e', '#8a5a30'); R(x, ox + 2, oy + 5, w * 16 - 4, 20, '#2e5a3e');
    drawText(x, 'pon wt śr czw', ox + 5, oy + 7, 'w', { shadow: false });
    drawText(x, 'pt sob nd', ox + 5, oy + 16, 'w', { shadow: false });
    R(x, ox + w * 16 - 10, oy + 24, 6, 2, '#f8f8f8');
  },
  desk(x: Ctx, ox: number, oy: number, w: number) {
    R(x, ox, oy + 2, w * 16, 12, '#9a6a40'); R(x, ox, oy + 2, w * 16, 2, '#c08a58'); R(x, ox, oy + 14, w * 16, 2, '#6a4020');
    R(x, ox + 6, oy - 1, 10, 4, '#f8f8f0'); R(x, ox + 20, oy - 2, 4, 5, '#e05040');
  },
  window(x: Ctx, ox: number, oy: number) {
    frameBox(x, ox + 2, oy + 2, 12, 11, '#a8d8f8', '#f8f8f8'); R(x, ox + 7, oy + 3, 1, 9, '#f8f8f8'); R(x, ox + 3, oy + 7, 10, 1, '#f8f8f8');
    P(x, ox + 4, oy + 4, '#e0f4ff'); R(x, ox + 1, oy + 13, 14, 2, '#c09868');
  },
  poster(x: Ctx, ox: number, oy: number) {
    frameBox(x, ox + 1, oy + 1, 14, 24, '#f8f0d8', '#806048');
    const cs = ['#f0d030', '#40b050', '#e04040', '#4070e0', '#8a5a30', '#202020', '#f8f8f8'];
    cs.forEach((c, i) => { R(x, ox + 3, oy + 3 + i * 3, 3, 2, c); R(x, ox + 7, oy + 3 + i * 3, 6, 1, '#808070'); });
    R(x, ox + 3, oy + 3 + 6 * 3, 3, 2, '#c0c0c0'); R(x, ox + 4, oy + 3 + 6 * 3, 1, 1, '#f8f8f8');
  },
  sign(x: Ctx, ox: number, oy: number) {
    R(x, ox + 7, oy + 9, 2, 7, '#7a5434'); frameBox(x, ox + 1, oy + 2, 14, 9, '#d8a868', '#704828'); R(x, ox + 3, oy + 4, 10, 1, '#9a6838'); R(x, ox + 3, oy + 7, 8, 1, '#9a6838');
  },
  cake(x: Ctx, ox: number, oy: number, w: number) {
    OBJ.table(x, ox, oy, w);
    const cx = ox + Math.floor(w * 8) - 6;
    R(x, cx, oy - 3, 12, 8, '#f8e8f0'); R(x, cx, oy - 3, 12, 2, '#f088b0'); R(x, cx, oy + 3, 12, 2, '#c06080');
    for (let i = 0; i < 3; i++) { R(x, cx + 2 + i * 4, oy - 7, 1, 4, '#f8f8a0'); P(x, cx + 2 + i * 4, oy - 8, '#f8a020'); }
  },
  pillar(x: Ctx, ox: number, oy: number) {
    R(x, ox + 2, oy, 12, 16, '#b8c0d0'); R(x, ox + 2, oy, 12, 2, '#e0e4ec'); R(x, ox + 2, oy + 14, 12, 2, '#7880a0'); R(x, ox + 2, oy, 1, 16, '#e0e4ec'); R(x, ox + 13, oy, 1, 16, '#7880a0');
  },
  gate(x: Ctx, ox: number, oy: number, w: number, h: number, o: any) {
    const c = o.color || '#e04040';
    for (let i = 0; i < w; i++) {
      const gx = ox + i * 16;
      R(x, gx, oy + 3, 16, 10, shade(c, 0.75)); R(x, gx, oy + 4, 16, 8, c); R(x, gx, oy + 4, 16, 2, shade(c, 1.3));
      for (let k = 2; k < 16; k += 5) R(x, gx + k, oy + 3, 1, 10, shade(c, 0.55));
    }
    R(x, ox, oy + 13, w * 16, 2, '#404858');
  },
  weights(x: Ctx, ox: number, oy: number) {
    R(x, ox + 1, oy + 6, 14, 8, '#606878'); R(x, ox + 1, oy + 6, 14, 1, '#8890a0');
    for (const px of [3, 8, 12]) { R(x, ox + px - 1, oy + 2, 3, 6, '#303038'); R(x, ox + px, oy + 1, 1, 4, '#a0a8b8'); }
  },
  machine(x: Ctx, ox: number, oy: number) {
    R(x, ox + 2, oy + 4, 12, 12, '#505868'); R(x, ox + 3, oy + 1, 10, 6, '#303038'); R(x, ox + 4, oy + 2, 8, 3, '#58d0f0'); R(x, ox + 2, oy + 14, 12, 2, '#303038');
  },
  banner(x: Ctx, ox: number, oy: number, w: number) {
    for (let i = 0; i < w * 16; i += 2) { const yy = oy + 4 + Math.round(Math.sin(i / 8) * 2); P(x, ox + i, yy, '#806048'); }
    const cs = ['#e04040', '#40a0e0', '#f0c030', '#40b050'];
    for (let i = 0; i < w * 2; i++) { const fx = ox + 4 + i * 8; R(x, fx, oy + 5, 5, 5, cs[i % 4]); R(x, fx + 1, oy + 10, 3, 1, cs[i % 4]); P(x, fx + 2, oy + 11, cs[i % 4]); }
    drawText(x, 'STO LAT!', ox + Math.floor((w * 16 - measure('STO LAT!')) / 2), oy + 16, 'r');
  },
  coffee(x: Ctx, ox: number, oy: number) {
    R(x, ox + 3, oy - 4, 10, 14, '#404048'); R(x, ox + 4, oy - 3, 8, 4, '#a0a8b0'); R(x, ox + 6, oy + 3, 4, 4, '#f8f8f8'); R(x, ox + 7, oy + 4, 2, 2, '#7a4a2a');
  },
  pierogiTable(x: Ctx, ox: number, oy: number, w: number) {
    OBJ.table(x, ox, oy, w);
    const cx = ox + Math.floor(w * 8) - 6;
    R(x, cx, oy + 1, 12, 4, '#f8f8f8'); R(x, cx + 1, oy + 2, 10, 2, '#e8e8f0');
    for (let i = 0; i < 3; i++) { R(x, cx + 2 + i * 3, oy - 1, 3, 3, '#f4dca0'); P(x, cx + 2 + i * 3, oy - 1, '#d8b070'); }
  },
  rack(x: Ctx, ox: number, oy: number) {
    frameBox(x, ox, oy - 10, 16, 26, '#c8b898', '#6a5a40');
    for (let s = 0; s < 3; s++) { R(x, ox + 1, oy - 4 + s * 7, 14, 1, '#6a5a40'); for (let i = 0; i < 3; i++) R(x, ox + 2 + i * 4, oy - 8 + s * 7, 3, 4, ['#e8c040', '#d06040', '#80c060'][(i + s) % 3]); }
  },
  easel(x: Ctx, ox: number, oy: number) {
    R(x, ox + 3, oy + 2, 1, 14, '#8a5a30'); R(x, ox + 12, oy + 2, 1, 14, '#8a5a30'); R(x, ox + 7, oy + 6, 1, 10, '#6a4020');
    frameBox(x, ox + 1, oy - 2, 14, 11, '#f8f8f0', '#a07040'); R(x, ox + 3, oy + 1, 4, 3, '#f0d030'); R(x, ox + 8, oy + 3, 4, 3, '#e04040'); R(x, ox + 4, oy + 5, 6, 2, '#40b050');
  },
  booth(x: Ctx, ox: number, oy: number) {
    R(x, ox + 1, oy - 6, 14, 38, '#c83838'); R(x, ox + 1, oy - 6, 14, 3, '#e85050'); R(x, ox + 3, oy - 1, 10, 22, '#a8d8f8'); R(x, ox + 3, oy + 10, 10, 1, '#c83838');
    R(x, ox + 1, oy + 29, 14, 3, '#902828'); R(x, ox + 3, oy - 4, 10, 3, '#f8d838'); R(x, ox + 6, oy + 3, 4, 6, '#303038'); R(x, ox + 7, oy + 2, 2, 1, '#303038'); P(x, ox + 4, oy + 1, '#e8f8ff');
  },
  bench(x: Ctx, ox: number, oy: number, w: number) {
    for (let i = 0; i < w; i++) {
      const bx = ox + i * 16;
      R(x, bx, oy + 5, 16, 3, '#c08850'); R(x, bx, oy + 9, 16, 3, '#c08850'); R(x, bx, oy + 8, 16, 1, '#805030'); R(x, bx, oy + 12, 16, 1, '#805030');
    }
    R(x, ox + 2, oy + 12, 2, 4, '#504040'); R(x, ox + w * 16 - 4, oy + 12, 2, 4, '#504040');
  },
  lamp(x: Ctx, ox: number, oy: number) {
    R(x, ox + 7, oy - 6, 2, 22, '#404858'); R(x, ox + 4, oy - 10, 8, 5, '#404858'); R(x, ox + 5, oy - 9, 6, 3, '#f8e888'); R(x, ox + 5, oy + 14, 6, 2, '#303840');
  },
  well(_x: Ctx, _ox: number, _oy: number) { /* placeholder */ },
};

// ---------- Buildings ----------
export function drawBuilding(x: Ctx, ox: number, oy: number, b: any) {
  const W = b.w * 16, H = b.h * 16; const roofH = Math.round(H * 0.48);
  const roof = b.roof || '#d05848', roofD = shade(roof, 0.68), roofL = shade(roof, 1.25);
  const wall = b.wall || '#f4ecd8', wallD = shade(wall, 0.82);
  R(x, ox + 2, oy + roofH - 2, W - 4, H - roofH + 2, wall); R(x, ox + 2, oy + H - 3, W - 4, 3, wallD); R(x, ox + 2, oy + roofH - 2, 2, H - roofH + 2, shade(wall, 0.9)); R(x, ox + W - 4, oy + roofH - 2, 2, H - roofH + 2, wallD);
  R(x, ox + 2, oy + H - 1, W - 4, 1, '#504840');
  R(x, ox, oy + 4, W, roofH, roofD); R(x, ox + 1, oy + 3, W - 2, roofH - 2, roof);
  for (let yy = oy + 7; yy < oy + roofH; yy += 5) {
    R(x, ox + 1, yy, W - 2, 1, roofD);
    for (let xx = ox + ((yy / 5 | 0) % 2 ? 3 : 7); xx < ox + W - 2; xx += 8) R(x, xx, yy - 4, 1, 4, roofD);
  }
  R(x, ox + 1, oy + 3, W - 2, 2, roofL); R(x, ox, oy + roofH + 2, W, 2, shade(roof, 0.5));
  if (b.chimney) { R(x, ox + W - 22, oy - 4, 8, 10, '#a05040'); R(x, ox + W - 23, oy - 5, 10, 3, '#703028'); }
  const dx = ox + (b.door[0] - b.x) * 16, dy = oy + H - 16;
  R(x, dx + 2, dy - 1, 12, 17, '#504040'); R(x, dx + 3, dy, 10, 16, b.doorCol || '#9a6038'); R(x, dx + 3, dy, 10, 2, shade(b.doorCol || '#9a6038', 1.25));
  if (b.glassDoor) { R(x, dx + 4, dy + 2, 8, 12, '#a8d8f8'); R(x, dx + 8, dy + 2, 1, 12, '#f8f8f8'); }
  else { P(x, dx + 11, dy + 8, '#f8e070'); R(x, dx + 5, dy + 3, 6, 4, shade(b.doorCol || '#9a6038', 0.8)); }
  R(x, dx + 1, dy + 15, 14, 1, '#807060');
  const wy = oy + roofH + 3;
  for (let i = 0; i < b.w; i++) {
    const wx = ox + i * 16;
    if (i === b.door[0] - b.x) continue;
    if (b.w > 3 && (i === 0 || i === b.w - 1) && !b.edgeWin) continue;
    if (wy + 11 > oy + H - 2) continue;
    frameBox(x, wx + 3, wy, 10, 10, '#90c8f0', '#f8f8f8'); R(x, wx + 4, wy + 1, 3, 3, '#d0ecff'); R(x, wx + 8, wy + 1, 1, 8, '#f8f8f8'); R(x, wx + 3, wy + 10, 10, 1, '#a09080');
  }
  if (b.label) {
    const tw = measure(b.label) + 8; const lx = ox + Math.floor((W - tw) / 2); const ly = oy + roofH - 6;
    frameBox(x, lx, ly, tw, 13, b.labelBg || '#f8f8f0', '#404858'); R(x, lx + 1, ly + 1, tw - 2, 1, '#ffffff');
    drawText(x, b.label, lx + 4, ly + 3, b.labelCol || 'b', { shadow: false });
  }
  if (b.awning) {
    for (let i = 0; i < W - 8; i += 8) { R(x, ox + 4 + i, oy + H - 24, 4, 6, b.awning); R(x, ox + 8 + i, oy + H - 24, 4, 6, '#f8f8f8'); }
    R(x, ox + 4, oy + H - 18, W - 8, 1, shade(b.awning, 0.6));
  }
}
export function drawTower(x: Ctx, ox: number, oy: number) {
  R(x, ox + 3, oy + 10, 26, 38, '#c8b8a0'); R(x, ox + 3, oy + 10, 3, 38, '#e0d4c0'); R(x, ox + 26, oy + 10, 3, 38, '#a09078');
  for (let yy = oy + 16; yy < oy + 46; yy += 6) R(x, ox + 3, yy, 26, 1, '#a89880');
  R(x, ox + 1, oy + 2, 30, 10, '#5878b8'); R(x, ox + 5, oy - 4, 22, 8, '#4868a8'); R(x, ox + 11, oy - 8, 10, 6, '#3858a0'); R(x, ox + 15, oy - 12, 2, 5, '#404858');
  R(x, ox + 1, oy + 2, 30, 2, '#7898d8');
  const cx = ox + 16, cy = oy + 22;
  for (let yy = -7; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) { const d = xx * xx + yy * yy; if (d <= 49) P(x, cx + xx, cy + yy, d > 36 ? '#404858' : '#f8f8f0'); }
  R(x, cx, cy - 5, 1, 5, '#202028'); R(x, cx, cy, 4, 1, '#202028'); P(x, cx, cy - 6, '#e04040');
  R(x, ox + 12, oy + 38, 8, 10, '#7a5434'); R(x, ox + 12, oy + 38, 8, 1, '#a07450');
}

// ---------- Creatures (procedural pixel art) ----------
class PixBuf {
  w: number; h: number; d: (string | null)[];
  constructor(w: number, h: number) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x: number, y: number, c: string) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.d[y * this.w + x] = c; }
  get(x: number, y: number) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; return this.d[y * this.w + x]; }
  fill(test: (x: number, y: number) => boolean, colFn: (x: number, y: number) => string | null) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (test(x + 0.5, y + 0.5)) { const c = colFn(x + 0.5, y + 0.5); if (c) this.set(x, y, c); }
    }
  }
  ell(cx: number, cy: number, rx: number, ry: number, base: string, o: any = {}) {
    const sh = shade(base, o.sf || 0.78), li = shade(base, o.lf || 1.3);
    this.fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && (!o.clip || o.clip(x, y)), (x, y) => {
      if (o.flat) return base;
      const nx = (x - cx) / rx, ny = (y - cy) / ry; const v = nx * 0.55 + ny * 0.8;
      if (v > 0.62) return sh;
      if (v < -0.75 && ((x - cx + rx * 0.35) ** 2 / (rx * rx) + (y - cy + ry * 0.4) ** 2 / (ry * ry)) < 0.12) return li;
      return base;
    });
  }
  poly(pts: number[][], col: string) {
    this.fill((x, y) => {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) ins = !ins;
      }
      return ins;
    }, () => col);
  }
  rect(x: number, y: number, w: number, h: number, c: string) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  outline(col: string) {
    const o: number[][] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y)) continue;
      if (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1)) o.push([x, y]);
    }
    for (const [x, y] of o) this.set(x, y, col);
  }
  toCanvas(): HTMLCanvasElement {
    const [c, x] = mkCanvas(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let i = 0; i < this.w; i++) { const v = this.d[y * this.w + i]; if (v) P(x, i, y, v); }
    return c;
  }
}
function face(b: PixBuf, lx: number, rx: number, ey: number, o: any = {}) {
  const eyeC = '#202030';
  for (const ex of [lx, rx]) { b.rect(ex, ey, 2, 3, eyeC); b.set(ex, ey, '#f8f8f8'); }
  if (o.angry) { b.rect(lx - 1, ey - 2, 3, 1, eyeC); b.rect(rx, ey - 2, 3, 1, eyeC); b.set(lx + 1, ey - 1, eyeC); b.set(rx, ey - 1, eyeC); }
  const mx = Math.round((lx + rx) / 2) + 1, my = ey + 4;
  if (o.mouth === 'o') { b.rect(mx - 1, my, 2, 2, '#802030'); }
  else if (o.mouth === 'grin') { b.rect(mx - 2, my, 4, 1, eyeC); b.set(mx - 3, my - 1, eyeC); b.set(mx + 2, my - 1, eyeC); b.rect(mx - 1, my + 1, 2, 1, '#e06070'); }
  else { b.set(mx - 2, my, eyeC); b.set(mx - 1, my + 1, eyeC); b.set(mx, my + 1, eyeC); b.set(mx + 1, my, eyeC); }
  if (o.blush) { b.rect(lx - 3, ey + 3, 2, 1, '#f090a0'); b.rect(rx + 3, ey + 3, 2, 1, '#f090a0'); }
}

export const CREATURE_DRAW: Record<string, (b: PixBuf, back: boolean, f: number) => string> = {
  pierozek(b, back, f) {
    b.ell(28, 40, 22, 15, '#f4dcae', { clip: (x: number, y: number) => y <= 46 });
    for (let i = 0; i <= 8; i++) { const a = Math.PI + (i / 8) * Math.PI; const cx = 28 + Math.cos(a) * 21, cy = 41 + Math.sin(a) * 14; b.ell(cx, cy, 3, 3, '#e8c48a', { flat: true }); }
    b.ell(17, 47, 4, 2, '#c08850', { flat: true }); b.ell(39, 47, 4, 2, '#c08850', { flat: true });
    if (!back) { face(b, 21, 33, 34, { blush: true }); }
    else { b.ell(28, 38, 10, 4, '#e8c48a', { flat: true }); }
    for (let i = 0; i < 3; i++) { const sx = 20 + i * 8, sy = 16 - (i % 2) * 3 + (f ? 1 : 0); b.set(sx, sy, '#e8f0f8'); b.set(sx + 1, sy - 1, '#e8f0f8'); b.set(sx, sy - 2, '#e8f0f8'); b.set(sx + 1, sy - 3, '#e8f0f8'); }
    return '#7a5430';
  },
  kropelka(b, back) {
    b.poly([[15, 34], [41, 34], [28, 8]], '#5aa8f0'); b.ell(28, 36, 15, 14, '#5aa8f0');
    b.ell(22, 28, 3, 5, '#d0ecff', { flat: true }); b.set(21, 22, '#ffffff');
    if (!back) face(b, 22, 32, 35, { blush: true, mouth: 'o' });
    else b.ell(28, 40, 8, 3, '#4890e0', { flat: true });
    b.ell(21, 49, 3, 2, '#3a78c8', { flat: true }); b.ell(35, 49, 3, 2, '#3a78c8', { flat: true });
    return '#1e4a8a';
  },
  listek(b, back) {
    const ang = -0.5, ca = Math.cos(ang), sa = Math.sin(ang);
    b.fill((x, y) => { const dx = x - 28, dy = y - 30; const u = dx * ca - dy * sa, v = dx * sa + dy * ca; return (u / 21) ** 2 + (v / 13) ** 2 <= 1 && !(u > 15 && Math.abs(v) < 2 && false); },
      (x, y) => { const dx = x - 28, dy = y - 30; const u = dx * ca - dy * sa, v = dx * sa + dy * ca; return v > 6 ? '#4c9a34' : (Math.abs(v) < 0.8 ? '#3e8a2c' : '#78c850'); });
    for (let i = 0; i < 6; i++) { b.rect(11 - i, 39 + i, 2, 1, '#7a5430'); }
    if (!back) face(b, 22, 32, 28, { blush: true });
    b.ell(23, 43, 3, 2, '#3a7a2a', { flat: true }); b.ell(34, 40, 3, 2, '#3a7a2a', { flat: true });
    return '#1f4a1a';
  },
  kolorek(b, back, f) {
    const cols = ['#f0d030', '#40b050', '#e04040', '#4070e0', '#9a6030', '#505058', '#f0f0f0', '#909098'];
    const c = cols[f % cols.length];
    b.ell(28, 34, 17, 16, c);
    b.ell(21, 16, 4, 4, '#e04040', { flat: true }); b.ell(28, 13, 4, 4, '#40b050', { flat: true }); b.ell(35, 16, 4, 4, '#4070e0', { flat: true });
    for (let i = 0; i < 9; i++) b.set(44 + i * 0.9, 40 - i * 1.4, '#8a5a30');
    b.ell(52, 25, 3, 4, cols[(f + 3) % cols.length], { flat: true });
    if (!back) face(b, 21, 33, 30, { mouth: 'grin' });
    b.ell(21, 50, 4, 2, shade(c, 0.6), { flat: true }); b.ell(35, 50, 4, 2, shade(c, 0.6), { flat: true });
    return '#303040';
  },
  dzionek(b, back, f) {
    const rot = f ? 0.2 : 0;
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + rot; const cx = 28 + Math.cos(a) * 16, cy = 30 + Math.sin(a) * 16;
      const px = Math.cos(a + Math.PI / 2) * 4, py = Math.sin(a + Math.PI / 2) * 4;
      b.poly([[cx + px, cy + py], [cx - px, cy - py], [28 + Math.cos(a) * 24, 30 + Math.sin(a) * 24]], '#f89830');
    }
    b.ell(28, 30, 14, 14, '#f8d030');
    if (!back) face(b, 22, 32, 27, { blush: true, mouth: 'grin' });
    return '#a05010';
  },
  cyferka(b, back) {
    b.fill((x, y) => { const dx = Math.max(Math.abs(x - 28) - 11, 0), dy = Math.max(Math.abs(y - 32) - 11, 0); return dx * dx + dy * dy <= 16; },
      (x, y) => (x - 28) + (y - 32) > 14 ? '#d06898' : '#f08cbc');
    b.rect(27, 6, 2, 10, '#606070'); b.ell(28, 6, 3, 3, '#f8d030', { flat: true });
    if (!back) { face(b, 21, 33, 22, {}); }
    b.ell(20, 48, 4, 2, '#b05080', { flat: true }); b.ell(36, 48, 4, 2, '#b05080', { flat: true });
    return '#702848';
  },
  slowko(b, back) {
    b.ell(28, 27, 22, 15, '#f8f8f8', { sf: 0.85 });
    b.poly([[14, 34], [24, 38], [8, 50]], '#f8f8f8');
    if (!back) { face(b, 20, 32, 24, { mouth: 'o' }); }
    else { b.rect(16, 26, 4, 4, '#c8d0e0'); b.rect(26, 26, 4, 4, '#c8d0e0'); b.rect(36, 26, 4, 4, '#c8d0e0'); }
    return '#384878';
  },
  bananek(b, back) {
    b.fill((x, y) => ((x - 28) ** 2 + (y - 18) ** 2 <= 24 * 24) && ((x - 28) ** 2 + (y - 4) ** 2 >= 23 * 23) && y > 12,
      (x, y) => y > 36 ? '#d0a818' : (y < 26 && Math.abs(x - 28) > 14 ? '#f8e070' : '#f8d838'));
    b.rect(4, 14, 4, 4, '#6a4a20'); b.rect(49, 14, 4, 4, '#6a4a20');
    if (!back) {
      b.rect(18, 29, 8, 4, '#181820'); b.rect(30, 29, 8, 4, '#181820'); b.rect(26, 30, 4, 1, '#181820');
      b.set(19, 29, '#6878a8'); b.set(31, 29, '#6878a8');
      b.set(26, 36, '#202030'); b.rect(27, 37, 3, 1, '#202030'); b.set(30, 36, '#202030');
      for (let i = 0; i < 7; i++) b.set(20 + i * 2.4, 41 + Math.round(Math.sin(i / 6 * Math.PI) * 2), '#f8a818');
    }
    return '#6a5010';
  },
  smok(b, back, f) {
    b.poly([[16, 26], [2, 8], [8, 26], [2, 30], [18, 38]], '#a03048');
    b.poly([[40, 26], [54, 8], [48, 26], [54, 30], [38, 38]], '#a03048');
    b.poly([[40, 44], [54, 46], [56, 38], [50, 42]], '#d04040');
    b.ell(28, 38, 15, 14, '#e04848');
    if (!back) b.ell(28, 41, 9, 9, '#f8c878', { flat: true });
    b.ell(28, 19, 12, 10, '#e04848');
    b.poly([[19, 12], [16, 2], [23, 10]], '#f8e8c8'); b.poly([[37, 12], [40, 2], [33, 10]], '#f8e8c8');
    if (!back) {
      b.ell(28, 24, 7, 4, '#f08070', { flat: true }); b.set(26, 23, '#401010'); b.set(30, 23, '#401010');
      face(b, 21, 33, 15, { angry: true, mouth: 'grin' });
      if (f) { b.poly([[25, 29], [31, 29], [28, 34]], '#f8d030'); }
    }
    b.ell(19, 51, 5, 3, '#a02838', { flat: true }); b.ell(37, 51, 5, 3, '#a02838', { flat: true });
    return '#401020';
  },
};

const creatureCache = new Map<string, HTMLCanvasElement>();
export function creatureSprite(sp: string, back: boolean = false, frame: number = 0): HTMLCanvasElement {
  const key = sp + back + frame; const cached = creatureCache.get(key); if (cached) return cached;
  const b = new PixBuf(56, 56);
  const oc = CREATURE_DRAW[sp](b, back, frame);
  b.outline(oc || '#303040');
  let c = b.toCanvas();
  if (sp === 'cyferka' && !back) {
    const x = c.getContext('2d')!;
    drawText(x, '7', 26, 33, 'w', { shadowColor: '#a04878' });
    drawText(x, '7', 27, 33, 'w', { shadow: false });
  }
  creatureCache.set(key, c); return c;
}

export function iconSprite(kind: string, colored: boolean): HTMLCanvasElement {
  const b = new PixBuf(24, 24);
  const g = (c: string) => colored ? c : '#e8e8e8';
  if (kind === 'banan') { b.fill((x, y) => ((x - 12) ** 2 + (y - 6) ** 2 <= 13 * 13) && ((x - 12) ** 2 + (y + 1) ** 2 >= 12 * 12) && y > 6, () => g('#f8d838')); b.rect(1, 8, 2, 2, '#6a4a20'); }
  if (kind === 'pomidor') { b.ell(12, 14, 9, 8, g('#e04040')); b.poly([[8, 6], [12, 9], [16, 6], [12, 7]], g('#40a040')); b.rect(11, 4, 2, 3, g('#40a040')); }
  if (kind === 'ogorek') {
    b.fill((x, y) => { const u = (x - 12) * 0.8 + (y - 12) * 0.6, v = -(x - 12) * 0.6 + (y - 12) * 0.8; return (u / 11) ** 2 + (v / 4.5) ** 2 <= 1; }, () => g('#4aa040'));
    for (const [x, y] of [[8, 9], [12, 12], [15, 14], [10, 13]]) b.set(x, y, colored ? '#88d070' : '#c8c8c8');
  }
  if (kind === 'slon') { b.ell(12, 11, 8, 7, g('#9aa0a8')); b.ell(4, 10, 4, 5, g('#8a9098')); b.ell(20, 10, 4, 5, g('#8a9098')); b.rect(11, 15, 3, 7, g('#9aa0a8')); b.set(9, 10, '#202030'); b.set(15, 10, '#202030'); }
  if (kind === 'snieg') {
    const c = colored ? '#ffffff' : '#d8d8d8'; b.rect(0, 0, 24, 24, '#a8c8e8');
    for (const [cx, cy] of [[7, 7], [17, 12], [9, 17]]) {
      for (let i = -3; i <= 3; i++) { b.set(cx + i, cy, c); b.set(cx, cy + i, c); b.set(cx + i, cy + i, c); b.set(cx + i, cy - i, c); }
    }
  }
  if (kind !== 'snieg') b.outline('#404048');
  return b.toCanvas();
}
