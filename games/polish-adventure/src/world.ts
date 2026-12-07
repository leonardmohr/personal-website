// Maps, NPC runtime, movement, world rendering, script coordination.
import { SND } from './audio';
import {
  R, mkCanvas, OBJ, charSprite, creatureSprite,
  drawGrass, drawFlowers, drawTall, drawTallFront, drawPath, drawStone, drawTree, drawWater, drawFence,
  drawWallTop, drawWallLow, drawRug, drawMat, drawFloor, drawBuilding, drawTower,
} from './graphics';
import { isEvening } from '../../shared/src/content';
import { GAME, UI, pressed, held, CANCEL, SW, SH } from './state';
import { ctx, panel, btnp, wait, closeBox } from './engine';
import { drawText } from '../../shared/src/font';

export const NPCDEF: any = {
  mama:     { hair: '#a0482c', shirt: '#e87898', pants: '#e87898', fem: true },
  anatola:  { hair: '#3a2418', shirt: '#8050b8', pants: '#383048', fem: true, bun: true },
  bartek:   { hair: '#f0d060', shirt: '#f0c020', pants: '#404050', glasses: true },
  kid:      { hair: '#302018', shirt: '#58b058', pants: '#406090' },
  seller:   { hair: '#202020', shirt: '#3a9a58', pants: '#304040' },
  babcia:   { hair: '#d8d8d8', shirt: '#c05070', pants: '#7a3050', fem: true, bun: true },
  malarz:   { hair: '#804020', shirt: '#f0f0f0', pants: '#4060a0', beard: true },
  tydzien:  { hair: '#b8b8b8', shirt: '#8a6040', pants: '#504030', beard: true },
  zdzislaw: { hair: '#a0a0a0', shirt: '#d84848', pants: '#404050', hat: true, capColor: '#f0c030' },
  guest:    { hair: '#e0a030', shirt: '#58a8e0', pants: '#3a4860', fem: true },
  guest2:   { hair: '#402820', shirt: '#90c050', pants: '#304050' },
  barista:  { hair: '#5a3020', shirt: '#2a2a30', pants: '#2a2a30', fem: true },
  ania:     { hair: '#c04020', shirt: '#f0a020', pants: '#6040a0', fem: true },
  turysta:  { hair: '#302018', shirt: '#f07830', pants: '#e0d0a0', hat: true, capColor: '#e8d890', skin: '#c89070' },
  kazik:    { hair: '#303030', shirt: '#50a0a0', pants: '#3a3a50' },
  guard:    { hair: '#202020', shirt: '#303848', pants: '#202838', cap: true, capColor: '#404c60' },
  marek:    { hair: '#6a3a20', shirt: '#e85050', pants: '#303040', skin: '#e0a878' },
  ola:      { hair: '#d84820', shirt: '#40b0d8', pants: '#203050', fem: true },
};

function buildTownGrid(): string[] {
  const w = 34, h = 28; const g: string[][] = [];
  for (let y = 0; y < h; y++) g.push(Array(w).fill('.'));
  const set = (x: number, y: number, c: string) => { if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; };
  const fill = (x: number, y: number, ww: number, hh: number, c: string) => { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) set(x + i, y + j, c); };
  fill(0, 0, w, 1, 'T'); fill(0, h - 1, w, 1, 'T'); fill(0, 0, 1, h, 'T'); fill(w - 1, 0, 1, h, 'T');
  fill(2, 22, 30, 5, '"');
  fill(1, 21, 32, 1, 'T'); set(16, 21, '=');
  fill(2, 7, 30, 1, '='); fill(2, 15, 30, 1, '=');
  for (const [x, y] of [[5, 6], [16, 6], [28, 6], [4, 14], [10, 14], [28, 14]]) set(x, y, '=');
  fill(14, 8, 6, 7, '#');
  fill(16, 16, 1, 5, '=');
  fill(2, 18, 5, 3, '~');
  for (const [x, y] of [[8, 23], [9, 23], [24, 24], [25, 24], [13, 25], [29, 23], [4, 25], [20, 23]]) set(x, y, 'T');
  for (const [x, y] of [[1, 1], [2, 1], [1, 2], [32, 1], [31, 1], [32, 2], [1, 13], [1, 12], [32, 12], [32, 13], [1, 17], [32, 17], [11, 1], [22, 1], [23, 1], [24, 1], [12, 6], [21, 6], [25, 8], [9, 8]]) set(x, y, 'T');
  for (const [x, y] of [[2, 6], [8, 5], [9, 5], [22, 4], [23, 4], [25, 6], [31, 6], [7, 9], [13, 10], [20, 11], [8, 17], [13, 18], [12, 20], [19, 17], [21, 16], [22, 17], [27, 16], [28, 17], [30, 16], [29, 19], [31, 20], [26, 20], [21, 19], [22, 20], [2, 9], [31, 9], [20, 8], [14, 17], [5, 16], [30, 11], [24, 11]]) set(x, y, ',');
  fill(2, 17, 5, 1, 'F');
  return g.map(r => r.join(''));
}

export const MAPS: any = {
  town: { kind: 'out', music: 'town', grid: buildTownGrid(), objs: [
    { t: 'building', x: 3, y: 2, w: 5, h: 4, door: [5, 5], roof: '#d05848', chimney: true, to: { map: 'home', x: 4, y: 7 } },
    { t: 'building', x: 13, y: 1, w: 8, h: 5, door: [16, 5], roof: '#5868a8', wall: '#e8e8f0', label: 'SIŁOWNIA', labelCol: 'r', glassDoor: true, doorCol: '#506080', edgeWin: true, to: { map: 'gym', x: 5, y: 14 } },
    { t: 'building', x: 26, y: 2, w: 6, h: 4, door: [28, 5], roof: '#4c9a5c', label: 'SZKOŁA', edgeWin: true, to: { map: 'school', x: 5, y: 8 } },
    { t: 'building', x: 2, y: 10, w: 5, h: 4, door: [4, 13], roof: '#4878c8', label: 'SKLEP', glassDoor: true, awning: '#4878c8', to: { map: 'shop', x: 4, y: 7 } },
    { t: 'building', x: 8, y: 10, w: 5, h: 4, door: [10, 13], roof: '#c87838', label: 'KAWIARNIA', labelCol: 'g', awning: '#c84848', to: { map: 'cafe', x: 5, y: 7 } },
    { t: 'building', x: 26, y: 10, w: 5, h: 4, door: [28, 13], roof: '#b05090', label: 'DOM BABCI', labelCol: 'r', chimney: true, to: { map: 'babcia', x: 4, y: 7 } },
    { t: 'tower', x: 16, y: 9, w: 2, h: 3, talk: 'tower' },
    { t: 'sign', x: 13, y: 8, talk: 'signTown' }, { t: 'sign', x: 21, y: 5, talk: 'signGym' }, { t: 'sign', x: 15, y: 20, talk: 'signMeadow' },
    { t: 'booth', x: 10, y: 17, w: 1, h: 2, talk: 'booth' }, { t: 'easel', x: 23, y: 18, talk: 'easel' },
    { t: 'bench', x: 26, y: 18, w: 2, h: 1 }, { t: 'lamp', x: 13, y: 13 }, { t: 'lamp', x: 20, y: 13 },
    { t: 'water', x: 2, y: 18, w: 5, h: 3, talk: 'pond', invisible: true },
  ] },
  home: { kind: 'in', music: 'indoor', floor: 'wood', grid: ["WWWWWWWWWW", "wwwwwwwwww", "..........", "..........", "..........", "...rrrr...", "...rrrr...", "....D....."],
    exit: { map: 'town', x: 5, y: 6 }, objs: [
      { t: 'window', x: 1, y: 1 }, { t: 'window', x: 8, y: 1 }, { t: 'bed', x: 0, y: 2, w: 1, h: 2, talk: 'bed' }, { t: 'tv', x: 2, y: 2, talk: 'tv' },
      { t: 'bookshelf', x: 6, y: 1, w: 1, h: 2, talk: 'homeBooks' }, { t: 'stove', x: 8, y: 2 }, { t: 'table', x: 3, y: 3, w: 2, h: 1 }, { t: 'plant', x: 0, y: 6 }, { t: 'plant', x: 9, y: 6 }] },
  school: { kind: 'in', music: 'indoor', floor: 'wood', wallTheme: ['#e8ecf4', '#d4dcea', '#58688a'], grid: ["WWWWWWWWWWWW", "wwwwwwwwwwww", "............", "............", "............", "....rrrr....", "....rrrr....", "............", ".....D......"],
    exit: { map: 'town', x: 28, y: 6 }, rug: ['#4870c0', '#f0d060'], objs: [
      { t: 'blackboard', x: 4, y: 0, w: 5, h: 2, talk: 'board' }, { t: 'bookshelf', x: 0, y: 1, w: 1, h: 2, talk: 'schoolBooks' }, { t: 'bookshelf', x: 1, y: 1, w: 1, h: 2, talk: 'schoolBooks' },
      { t: 'window', x: 9, y: 1 }, { t: 'plant', x: 11, y: 2 }, { t: 'desk', x: 4, y: 3, w: 4, h: 1, counter: true }, { t: 'table', x: 8, y: 6, w: 3, h: 1, talk: 'starterTable' }, { t: 'plant', x: 0, y: 7 }] },
  shop: { kind: 'in', music: 'indoor', floor: 'tile', wallTheme: ['#f0f4e8', '#dce4d0', '#507048'], grid: ["WWWWWWWWWW", "wwwwwwwwww", "..........", "..........", "..........", "..........", "..........", "....D....."],
    exit: { map: 'town', x: 4, y: 14 }, objs: [
      { t: 'shelf', x: 4, y: 2, w: 5, h: 1, talk: 'shelf' }, { t: 'counter', x: 2, y: 2, w: 1, h: 3, counter: true }, { t: 'plant', x: 9, y: 6 }, { t: 'rack', x: 5, y: 5, talk: 'shelf' }, { t: 'rack', x: 7, y: 5, talk: 'shelf' }] },
  babcia: { kind: 'in', music: 'indoor', floor: 'wood', wallTheme: ['#f8e0e0', '#ecc8c8', '#905060'], grid: ["WWWWWWWWWW", "wwwwwwwwww", "..........", "..........", "..........", "..rrrrrr..", "..rrrrrr..", "....D....."],
    exit: { map: 'town', x: 28, y: 14 }, rug: ['#e0a040', '#c04040'], objs: [
      { t: 'window', x: 2, y: 1 }, { t: 'window', x: 6, y: 1 }, { t: 'stove', x: 8, y: 2, talk: 'babciaStove' }, { t: 'pierogiTable', x: 3, y: 3, w: 2, h: 1, talk: 'babciaStove' }, { t: 'plant', x: 0, y: 2 }, { t: 'bookshelf', x: 9, y: 1, w: 1, h: 2 }] },
  cafe: { kind: 'in', music: 'indoor', floor: 'tile', wallTheme: ['#f4e4d0', '#e4ccb0', '#7a5038'], grid: ["WWWWWWWWWWWW", "wwwwwwwwwwww", "............", "............", "............", "............", "............", ".....D......"],
    exit: { map: 'town', x: 10, y: 14 }, objs: [
      { t: 'banner', x: 6, y: 0, w: 5, h: 2 }, { t: 'counter', x: 1, y: 3, w: 3, h: 1, counter: true }, { t: 'coffee', x: 1, y: 3, deco: true }, { t: 'cake', x: 7, y: 4, w: 3, h: 1, talk: 'cake' },
      { t: 'table', x: 1, y: 6, w: 2, h: 1 }, { t: 'plant', x: 11, y: 2 }, { t: 'plant', x: 11, y: 6 }, { t: 'window', x: 4, y: 1 }] },
  gym: { kind: 'in', music: 'gym', floor: 'gym', wallTheme: ['#d8dce8', '#c4cadc', '#404c68'], grid: ["WWWWWWWWWWW", "wwwwwwwwwww", "...........", "...........", "...........", "...........", "...........", "...........", "...........", "...........", "...........", "...........", "...........", "...........", ".....D....."],
    exit: { map: 'town', x: 16, y: 6 }, objs: [
      { t: 'pillar', x: 0, y: 10, w: 4, h: 1 }, { t: 'pillar', x: 7, y: 10, w: 4, h: 1 }, { t: 'gate', x: 4, y: 10, w: 3, h: 1, color: '#e04040', flag: 'gate1', talk: 'gate1' },
      { t: 'pillar', x: 0, y: 6, w: 4, h: 1 }, { t: 'pillar', x: 7, y: 6, w: 4, h: 1 }, { t: 'gate', x: 4, y: 6, w: 3, h: 1, color: '#8a5a30', flag: 'gate2', talk: 'gate2' },
      { t: 'poster', x: 2, y: 12, talk: 'poster' }, { t: 'weights', x: 0, y: 3 }, { t: 'weights', x: 10, y: 3 }, { t: 'machine', x: 0, y: 8 }, { t: 'machine', x: 10, y: 8 }, { t: 'weights', x: 9, y: 13 }] },
};
export const SOLID_TILES = new Set(['T', '~', 'F', 'W', 'w']);

// ---------- NPC runtime ----------
// NPC_LIST is defined by story.ts; a late-binding getter breaks the cycle.
let npcListResolver: () => Record<string, any[]> = () => ({});
export function setNpcListResolver(fn: () => Record<string, any[]>) { npcListResolver = fn; }

export let NPCS: any[] = [];
function spawnNPCs(mapId: string) {
  const list = (npcListResolver()[mapId] || []);
  NPCS = list.filter((n: any) => !n.cond || n.cond()).map((n: any) => ({ ...n, x: n.x, y: n.y, dir: n.dir || 'down', prog: 0, moving: false, mx: 0, my: 0, anim: 0, hidden: false }));
}
export function npcAt(x: number, y: number) { return NPCS.find(n => !n.hidden && n.x === x && n.y === y); }
export function objAt(x: number, y: number) { const m = GAME.map; return m.objs.find((o: any) => !o.deco && !(o.flag && GAME.flags[o.flag]) && x >= o.x && x < o.x + (o.w || 1) && y >= o.y && y < o.y + (o.h || 1)); }
export function solidAt(x: number, y: number): boolean {
  const m = GAME.map; if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true;
  if (SOLID_TILES.has(m.grid[y][x])) return true;
  const o = objAt(x, y); if (o && o.t !== 'water') return true; if (o && o.t === 'water') return true;
  if (npcAt(x, y)) return true;
  return false;
}

// ---------- map loading & prerender ----------
let mapLayers: [HTMLCanvasElement | null, HTMLCanvasElement | null] = [null, null];
export function loadMap(id: string) {
  const m = MAPS[id]; GAME.map = m; GAME.mapId = id;
  m.h = m.grid.length; m.w = m.grid[0].length;
  mapLayers = [renderMap(m, 0), renderMap(m, 1)];
  spawnNPCs(id);
  if (m.music) SND.music(m.music);
}
export function rerenderMap() { mapLayers = [renderMap(GAME.map, 0), renderMap(GAME.map, 1)]; }
function tileAt(m: any, x: number, y: number): string | null { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return null; return m.grid[y][x]; }
export function renderMap(m: any, frame: number): HTMLCanvasElement {
  const [c, x] = mkCanvas(m.w * 16, m.h * 16);
  for (let ty = 0; ty < m.h; ty++) for (let tx = 0; tx < m.w; tx++) {
    const t = m.grid[ty][tx]; const ox = tx * 16, oy = ty * 16;
    const same = (cc: string) => ({ u: tileAt(m, tx, ty - 1) === cc || tileAt(m, tx, ty - 1) === null, d: tileAt(m, tx, ty + 1) === cc || tileAt(m, tx, ty + 1) === null, l: tileAt(m, tx - 1, ty) === cc || tileAt(m, tx - 1, ty) === null, r: tileAt(m, tx + 1, ty) === cc || tileAt(m, tx + 1, ty) === null });
    if (m.kind === 'out') {
      if (t === '.') drawGrass(x, ox, oy, tx, ty);
      else if (t === ',') drawFlowers(x, ox, oy, tx, ty, frame);
      else if (t === '"') drawTall(x, ox, oy, frame);
      else if (t === '=') { const nb: any = {}; for (const [k, dx, dy] of [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]] as const) { const n = tileAt(m, tx + (dx as number), ty + (dy as number)); nb[k as string] = n === '=' || n === '#' || n === null; } drawPath(x, ox, oy, tx, ty, nb); }
      else if (t === '#') drawStone(x, ox, oy, tx, ty);
      else if (t === 'T') drawTree(x, ox, oy, tx, ty);
      else if (t === '~') drawWater(x, ox, oy, tx, ty, frame, same('~'));
      else if (t === 'F') drawFence(x, ox, oy, tx, ty);
    } else {
      if (t === 'W') drawWallTop(x, ox, oy, m.wallTheme);
      else if (t === 'w') drawWallLow(x, ox, oy, m.wallTheme);
      else if (t === 'r') { drawFloor(x, ox, oy, tx, ty, m.floor); drawRug(x, ox, oy, same('r'), m.rug); }
      else if (t === 'D') drawMat(x, ox, oy);
      else drawFloor(x, ox, oy, tx, ty, m.floor);
    }
  }
  const objs = m.objs.slice().sort((a: any, b: any) => (a.y + (a.h || 1)) - (b.y + (b.h || 1)));
  for (const o of objs) {
    if (o.invisible) continue; if (o.flag && GAME.flags[o.flag]) continue;
    const ox = o.x * 16, oy = o.y * 16;
    if (o.t === 'building') drawBuilding(x, ox, oy, o);
    else if (o.t === 'tower') drawTower(x, ox, oy);
    else if (o.t === 'pillar') { for (let i = 0; i < o.w; i++) OBJ.pillar(x, ox + i * 16, oy); }
    else if (o.t === 'gate') OBJ.gate(x, ox, oy, o.w, o.h, o);
    else if (OBJ[o.t]) OBJ[o.t](x, ox, oy, o.w || 1, o.h || 1, o);
  }
  if (m === MAPS.school && !GAME.flags.starter) {
    const sx = 8 * 16, sy = 6 * 16 - 14;
    ['pierozek', 'kropelka', 'listek'].forEach((sp, i) => { const cs = creatureSprite(sp); x.drawImage(cs, sx + i * 16 - 4, sy, 24, 24); });
  } else if (m === MAPS.school) {
    ['pierozek', 'kropelka', 'listek'].filter(s => s !== GAME.flags.starter).forEach((sp, i) => x.drawImage(creatureSprite(sp), 8 * 16 + 4 + i * 20, 6 * 16 - 14, 24, 24));
  }
  return c;
}
let tallFront: HTMLCanvasElement | null = null;
function getTallFront(): HTMLCanvasElement { if (!tallFront) { const [c, x] = mkCanvas(16, 16); drawTallFront(x, 0, 0); tallFront = c; } return tallFront; }

// ---------- camera & draw ----------
function camera(): [number, number] {
  const m = GAME.map, p = GAME.player;
  const px = p.x * 16 + p.mx, py = p.y * 16 + p.my;
  let cx = px + 8 - SW / 2, cy = py + 8 - SH / 2;
  const mw = m.w * 16, mh = m.h * 16;
  if (mw <= SW) cx = (mw - SW) / 2; else cx = Math.max(0, Math.min(mw - SW, cx));
  if (mh <= SH) cy = (mh - SH) / 2; else cy = Math.max(0, Math.min(mh - SH, cy));
  return [Math.round(cx), Math.round(cy)];
}
export function drawWorld() {
  R(ctx, 0, 0, SW, SH, '#101018');
  const [cx, cy] = camera();
  const layer = mapLayers[Math.floor(GAME.frame / 40) % 2];
  if (layer) ctx.drawImage(layer, -cx, -cy);
  const p = GAME.player;
  const sprites: any[] = [];
  for (const n of NPCS) { if (n.hidden) continue; sprites.push({ x: n.x * 16 + n.mx, y: n.y * 16 + n.my, def: n.def, dir: n.dir, frame: n.moving ? (Math.floor(n.anim / 8) % 4) : 0, tx: n.x, ty: n.y, npc: n }); }
  if (!p.hidden) sprites.push({ x: p.x * 16 + p.mx, y: p.y * 16 + p.my, def: p.def, dir: p.dir, frame: p.moving ? (Math.floor(p.anim / 8) % 4) : 0, tx: p.x, ty: p.y, player: true });
  sprites.sort((a, b) => a.y - b.y);
  for (const s of sprites) {
    const img = charSprite(s.def, s.dir, s.frame);
    const sx = Math.round(s.x - cx), sy = Math.round(s.y - cy) - 5;
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(sx + 4, sy + 18, 8, 2);
    ctx.drawImage(img, sx, sy);
    const m = GAME.map; const tx = Math.round(s.x / 16), ty = Math.round(s.y / 16);
    if (m.kind === 'out' && tileAt(m, tx, ty) === '"' && Math.abs(s.y - ty * 16) < 6) ctx.drawImage(getTallFront(), Math.round(tx * 16 - cx), Math.round(ty * 16 - cy));
  }
  for (const e of GAME.emotes) { const t = e.target; const sx = (t.x * 16 + (t.mx || 0)) - cx, sy = (t.y * 16 + (t.my || 0)) - cy - 22;
    panel(sx + 2, sy - 2 + (e.t < 6 ? 6 - e.t : 0), 12, 13); drawText(ctx, e.ch, sx + 7, sy + 1, 'r', { shadow: false }); e.t++; }
  GAME.emotes = GAME.emotes.filter((e: any) => e.t < e.dur);
  if (GAME.map.kind === 'out' && isEvening()) { ctx.fillStyle = 'rgba(30,40,110,0.22)'; ctx.fillRect(0, 0, SW, SH); }
}
export function emote(target: any, ch: string = '!', dur: number = 50) { GAME.emotes.push({ target, ch, t: 0, dur }); }

// ---------- movement ----------
const DIRV: Record<string, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export { DIRV };
let turnTimer = 0; let bumpCool = 0;

let startMenuFn: () => any = () => {};
let wildEncounterFn: () => any = () => {};
let talkTable: Record<string, (o: any) => any> = {};
export function setStartMenu(fn: () => any) { startMenuFn = fn; }
export function setWildEncounter(fn: () => any) { wildEncounterFn = fn; }
export function setTalkTable(t: Record<string, (o: any) => any>) { talkTable = t; }

export function updatePlayer() {
  const p = GAME.player;
  if (p.moving) {
    const spd = (held.run || held.b) ? 2 : 1;
    p.prog += spd; p.anim += spd;
    const [dx, dy] = DIRV[p.dir]; p.mx = dx * p.prog; p.my = dy * p.prog;
    if (p.prog >= 16) { p.x += dx; p.y += dy; p.mx = p.my = 0; p.prog = 0; p.moving = false; onStep(); }
    return;
  }
  if (GAME.busy || UI.box || UI.menu || UI.input) { p.anim = 0; return; }
  if (btnp('start')) { pressed.delete('start'); runScript(startMenuFn); return; }
  if (btnp('a')) { pressed.delete('a'); interact(); return; }
  let dir: string | null = null; for (const d of ['up', 'down', 'left', 'right']) if (held[d]) dir = d;
  if (!dir) { turnTimer = 0; p.anim = 0; return; }
  if (p.dir !== dir && turnTimer === 0 && !held.run) { p.dir = dir; turnTimer = 1; return; }
  if (turnTimer > 0 && turnTimer < 5) { turnTimer++; if (p.dir !== dir) { p.dir = dir; } return; }
  p.dir = dir; tryMove(dir);
}
export function tryMove(dir: string) {
  const p = GAME.player; const [dx, dy] = DIRV[dir]; const nx = p.x + dx, ny = p.y + dy; const m = GAME.map;
  if (m.kind === 'in' && m.grid[p.y][p.x] === 'D' && dir === 'down') { runScript(() => warp(m.exit.map, m.exit.x, m.exit.y, 'down')); return; }
  const o = objAt(nx, ny);
  if (o && o.t === 'building' && o.door[0] === nx && o.door[1] === ny && dir === 'up') {
    runScript(async () => { if (o.enter && !(await o.enter())) return; await warp(o.to.map, o.to.x, o.to.y, 'up'); });
    return;
  }
  if (m.trigger) { const r = m.trigger(nx, ny, dir); if (r) return; }
  if (solidAt(nx, ny)) { if (bumpCool <= 0) { SND.sfx('bump'); bumpCool = 20; } p.anim += 1; return; }
  p.moving = true; p.prog = 0; turnTimer = 5;
}
export async function warp(mapId: string, x: number, y: number, dir: string) {
  GAME.busy = true; SND.sfx('door');
  await fadeTo(1, 10);
  loadMap(mapId); const p = GAME.player; p.x = x; p.y = y; p.dir = dir; p.mx = p.my = 0; p.moving = false;
  await fadeTo(0, 10);
  GAME.busy = false; saveGameFn(true);
  if (GAME.map.onEnter) await GAME.map.onEnter();
}
let saveGameFn: (silent?: boolean) => void = () => {};
export function setSaveGame(fn: (silent?: boolean) => void) { saveGameFn = fn; }

export async function fadeTo(v: number, frames: number) {
  const s = GAME.fade;
  for (let i = 1; i <= frames; i++) { GAME.fade = s + (v - s) * i / frames; await wait(1); }
}

export function onStep() {
  const p = GAME.player; GAME.steps++;
  const t = tileAt(GAME.map, p.x, p.y);
  if (t === '"') {
    SND.sfx('grass');
    if (GAME.team.length && Math.random() < 0.11 && !GAME.flags.repelSteps) { runScript(wildEncounterFn); return; }
  }
  for (const n of NPCS) {
    if (n.trainer && !n.hidden && n.trainer.cond()) {
      if (inSight(n)) { runScript(() => trainerSpotted(n)); return; }
    }
  }
}
function inSight(n: any): number {
  const p = GAME.player; const [dx, dy] = DIRV[n.dir];
  for (let i = 1; i <= (n.sight || 3); i++) { const x = n.x + dx * i, y = n.y + dy * i; if (x === p.x && y === p.y) return i; if (solidAt(x, y)) return 0; }
  return 0;
}
async function trainerSpotted(n: any) {
  SND.sfx('encounter'); emote(n, '!', 40); await wait(40);
  const p = GAME.player;
  while (Math.abs(n.x - p.x) + Math.abs(n.y - p.y) > 1) { await npcStep(n, n.dir); }
  p.dir = opposite(n.dir);
  await n.talk(n);
}
function opposite(d: string): string { return ({ up: 'down', down: 'up', left: 'right', right: 'left' } as Record<string, string>)[d]; }
export function facePlayer(n: any) { const p = GAME.player; if (p.x < n.x) n.dir = 'left'; else if (p.x > n.x) n.dir = 'right'; else if (p.y < n.y) n.dir = 'up'; else n.dir = 'down'; }
export async function npcStep(n: any, dir: string, spd: number = 1) {
  n.dir = dir; const [dx, dy] = DIRV[dir]; n.moving = true;
  for (let i = 0; i < 16; i += spd) { n.mx = dx * (i + spd); n.my = dy * (i + spd); n.anim += spd; await wait(1); }
  n.x += dx; n.y += dy; n.mx = n.my = 0; n.moving = false;
}
export async function npcWalk(n: any, dirs: string[], spd: number = 1) { for (const d of dirs) await npcStep(n, d, spd); }
export async function playerStep(dir: string) {
  const p = GAME.player; p.dir = dir; const [dx, dy] = DIRV[dir]; p.moving = false; p.anim = 0;
  for (let i = 0; i < 16; i++) { p.mx = dx * (i + 1); p.my = dy * (i + 1); p.anim++; await wait(1); }
  p.x += dx; p.y += dy; p.mx = p.my = 0;
}
function interact() {
  const p = GAME.player; const [dx, dy] = DIRV[p.dir]; const tx = p.x + dx, ty = p.y + dy;
  let n = npcAt(tx, ty); const o = objAt(tx, ty);
  if (!n && o && o.counter) { n = npcAt(tx + dx, ty + dy); }
  if (n && n.talk) { runScript(async () => { if (!n.noFace) facePlayer(n); await n.talk(n); }); return; }
  if (o && o.talk && talkTable[o.talk]) { runScript(() => talkTable[o.talk](o)); return; }
}
export function updateNPCs() {
  if (GAME.busy) return;
  for (const n of NPCS) { if (n.turns && !n.moving && Math.random() < 0.006) { n.dir = n.turns[Math.floor(Math.random() * n.turns.length)]; } }
}
export async function runScript(fn: () => any | Promise<any>) {
  if (GAME.busy) return; GAME.busy = true;
  try { await fn(); }
  catch (e) { if (e !== (CANCEL as any)) { console.error(e); } closeBox(); }
  finally { GAME.busy = false; GAME.noCancel = false; for (const k in held) held[k] = false; pressed.clear(); }
}

// Also decrement bump cooldown each frame — the original loop does this; expose a tick.
export function tickWorld() { if (bumpCool > 0) bumpCool--; }
