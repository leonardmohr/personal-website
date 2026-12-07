// Core engine: canvas, input, loop utilities, text boxes, typed input, menus.
import { SND } from './audio';
import { drawText, measure, visibleLen, wrapText, LINE_H } from '../../shared/src/font';
import { R } from './graphics';
import { GAME, UI, pressed, held, CANCEL, SW, SH, IS_TOUCH } from './state';
import type { Ctx } from '../../shared/src/types';
import { mountDpadControls, mountDiacriticStrip } from '../../shared/src/touch-controls';

// ---------- DOM wiring ----------
export const cv = document.getElementById('screen') as HTMLCanvasElement;
export const ctx = cv.getContext('2d') as Ctx;
ctx.imageSmoothingEnabled = false;
export const typein = document.getElementById('typein') as HTMLInputElement;

// ---------- input ----------
const KEYMAP: Record<string, string> = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'a', Enter: 'a', Space: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b',
  Tab: 'start', KeyQ: 'start', ShiftLeft: 'run', ShiftRight: 'run', KeyM: 'mute',
};

export function btnp(b: string): boolean { return pressed.has(b); }
export function anyA(): boolean { return pressed.has('a'); }

export const ALT_MAP: Record<string, string> = {
  KeyA: 'ą', KeyC: 'ć', KeyE: 'ę', KeyL: 'ł', KeyN: 'ń', KeyO: 'ó', KeyS: 'ś', KeyX: 'ź', KeyZ: 'ż',
};

function insertChar(ch: string) {
  const s = typein.selectionStart ?? typein.value.length, e2 = typein.selectionEnd ?? s;
  typein.value = typein.value.slice(0, s) + ch + typein.value.slice(e2);
  typein.setSelectionRange(s + ch.length, s + ch.length);
  if (UI.input) UI.input.value = typein.value; SND.sfx('key');
}

export function focusTyping() {
  try { typein.focus({ preventScroll: true } as any); } catch (e) { typein.focus(); }
}
function submitTyping() {
  if (!UI.input) return;
  const v = typein.value; const r = UI.input.resolve;
  closeTyping(); r(v);
}
function closeTyping() {
  UI.input = null; typein.value = ''; typein.blur(); typein.style.display = 'none';
  document.body.classList.remove('typing');
}
function placeTypein(r: { x: number; y: number; w: number; h: number }) {
  typein.style.display = 'block';
  typein.style.left = (r.x / SW * 100) + '%';
  typein.style.top  = (r.y / SH * 100) + '%';
  typein.style.width  = (r.w / SW * 100) + '%';
  typein.style.height = (r.h / SH * 100) + '%';
}
export function typeInput(opts: { cancelable?: boolean; inBattle?: boolean } = {}): Promise<any> {
  return new Promise(res => {
    UI.input = { active: true, value: '', resolve: res, cancelable: !!opts.cancelable, inBattle: !!opts.inBattle, focused: false, born: GAME.frame };
    typein.value = ''; document.body.classList.add('typing');
    for (const k in held) held[k] = false; pressed.clear();
    placeTypein(inputRect());
    if (!IS_TOUCH) setTimeout(focusTyping, 30); else focusTyping();
  });
}

// ---------- frame waits ----------
const waits: Array<{ f: number; r: () => void }> = [];
export function wait(frames: number): Promise<void> { return new Promise(r => waits.push({ f: GAME.frame + frames, r })); }
export function pumpWaits() {
  for (let i = waits.length - 1; i >= 0; i--) if (waits[i].f <= GAME.frame) { waits[i].r(); waits.splice(i, 1); }
}

const btnWaiters: Array<(v?: any) => void> = [];
export function waitA(): Promise<void> { return new Promise(r => btnWaiters.push(r)); }
// A on the touch pad (or anything else that lands in `pressed`) submits the
// typed answer, same as Enter. Runs before the box/menu updates so the press
// can't also advance a dialog box shown behind the input. Ignores an empty
// field so a stray tap doesn't throw away a turn.
export function pumpTyping() {
  if (!UI.input || !UI.input.active || !anyA()) return;
  pressed.delete('a');
  if (typein.value.trim()) submitTyping();
}
export function pumpBtnWaiters() {
  if (anyA() && btnWaiters.length) { pressed.delete('a'); const r = btnWaiters.shift()!; r(); }
}

// ---------- UI ----------
export function toast(s: string) { UI.toast = s; UI.toastT = 120; }

function boxGeom() { const lines = GAME.mode === 'battle' ? 4 : 3; const h = lines * LINE_H + 9; return { x: 2, y: SH - h - 2, w: SW - 4, h, lines }; }
function inputRect() {
  const g = boxGeom();
  if (GAME.mode === 'battle') return { x: g.x + 4, y: g.y + g.h - 17, w: g.w - 8, h: 15 };
  return { x: 6, y: g.y - (UI.box && UI.box.speaker ? 34 : 22), w: SW - 12, h: 19 };
}
function buildPages(pl: string | null, en: string | null, maxLines: number): Array<Array<{ t: string; c: string }>> {
  const inner = SW - 4 - 16;
  const lines: Array<{ t: string; c: string }> = [];
  if (pl) lines.push(...wrapText(pl, inner).map(t => ({ t, c: 'n' })));
  if (en && (GAME.opts.hints || !pl)) lines.push(...wrapText(en, inner).map(t => ({ t, c: pl ? 'h' : 'n' })));
  const pages: Array<Array<{ t: string; c: string }>> = [];
  for (let i = 0; i < lines.length; i += maxLines) pages.push(lines.slice(i, i + maxLines));
  if (!pages.length) pages.push([]);
  return pages;
}

export function say(speaker: string | null, pl: string | null, en: string | null, opts: any = {}): Promise<void> {
  return new Promise(res => {
    const g = boxGeom(); const maxL = opts.reserve ? g.lines - 1 : g.lines;
    const pages = buildPages(pl, en, maxL);
    UI.box = { speaker, pages, page: 0, reveal: 0, keep: !!opts.keep, res, auto: opts.auto || 0, speed: opts.speed || null, t: 0, icon: opts.icon || null, swatch: opts.swatch || null, reserve: !!opts.reserve };
  });
}
export const narr = (en: string, o?: any) => say(null, null, en, o);

function pageChars(p: Array<{ t: string; c: string }>): number { return p.reduce((s, l) => s + visibleLen(l.t), 0); }

export function updateBox() {
  const b = UI.box; if (!b) return;
  const page = b.pages[b.page]; const total = pageChars(page);
  const spd = b.speed || [0.5, 1, 2, 4][GAME.opts.speed] || 1;
  if (b.reveal < total) {
    const before = Math.floor(b.reveal);
    b.reveal = Math.min(total, b.reveal + spd);
    if (Math.floor(b.reveal) !== before && before % 2 === 0) SND.sfx('blip');
    if (anyA() || btnp('b')) { b.reveal = total; pressed.delete('a'); pressed.delete('b'); }
    return;
  }
  b.t++;
  if (b.keep && b.page === b.pages.length - 1) { if (!b.resolved) { b.resolved = true; b.res(); } return; }
  if (b.auto && b.t >= b.auto) { advance(); return; }
  if (anyA() || btnp('b')) { pressed.delete('a'); pressed.delete('b'); SND.sfx('advance'); advance(); }
  function advance() { if (b.page < b.pages.length - 1) { b.page++; b.reveal = 0; b.t = 0; } else { UI.box = null; b.res(); } }
}
export function closeBox() { UI.box = null; }

// ---------- generic menu ----------
export function menu(options: Array<{ label: string; value: any; col?: string }>, o: any = {}): Promise<any> {
  return new Promise(res => {
    UI.menu = { options, idx: o.idx || 0, res, x: o.x, y: o.y, w: o.w, cancel: o.cancel !== false, title: o.title };
    SND.sfx('menu');
  });
}
export function updateMenu() {
  const m = UI.menu; if (!m) return;
  if (btnp('up'))   { m.idx = (m.idx + m.options.length - 1) % m.options.length; SND.sfx('cursor'); }
  if (btnp('down')) { m.idx = (m.idx + 1) % m.options.length; SND.sfx('cursor'); }
  if (btnp('a')) { pressed.delete('a'); SND.sfx('select'); UI.menu = null; m.res(m.options[m.idx].value); }
  else if ((btnp('b') || btnp('start')) && m.cancel) { pressed.delete('b'); pressed.delete('start'); SND.sfx('close'); UI.menu = null; m.res(null); }
}

// ---------- drawing helpers ----------
export function panel(x: number, y: number, w: number, h: number, style: 'std' | 'battle' = 'std') {
  const outer = style === 'battle' ? '#384858' : '#3c4c64';
  const mid = style === 'battle' ? '#68a8c0' : '#78a8d8';
  R(ctx, x + 1, y, w - 2, h, outer); R(ctx, x, y + 1, w, h - 2, outer);
  R(ctx, x + 1, y + 1, w - 2, h - 2, mid);
  R(ctx, x + 3, y + 2, w - 6, h - 4, '#f8f8f8'); R(ctx, x + 2, y + 3, w - 4, h - 6, '#f8f8f8');
  R(ctx, x + 3, y + h - 4, w - 6, 1, '#e0e4e8');
}
export function drawBox() {
  const b = UI.box; if (!b) return; const g = boxGeom();
  panel(g.x, g.y, g.w, g.h);
  if (b.speaker) { const tw = measure(b.speaker) + 10; panel(g.x + 4, g.y - 12, tw, 14); drawText(ctx, b.speaker, g.x + 9, g.y - 8, 'b'); }
  const page = b.pages[b.page]; let left = Math.floor(b.reveal);
  page.forEach((l: any, i: number) => { const n = visibleLen(l.t); drawText(ctx, l.t, g.x + 8, g.y + 6 + i * LINE_H, l.c, { limit: Math.max(0, left) }); left -= n; });
  const total = pageChars(page);
  if (b.reveal >= total && !b.keep && !b.auto) { const by = g.y + g.h - 9 + (Math.floor(GAME.frame / 15) % 2); drawText(ctx, '▼', g.x + g.w - 13, by, 'r'); }
  if (b.icon) { const ix = SW / 2 - 24, iy = 8; panel(ix - 6, iy - 5, 60, 58); ctx.drawImage(b.icon, ix, iy, 48, 48); }
  if (b.swatch) { const ix = SW / 2 - 24, iy = 8; panel(ix - 6, iy - 5, 60, 58); R(ctx, ix, iy, 48, 48, '#303040'); R(ctx, ix + 1, iy + 1, 46, 46, b.swatch); }
}
export function drawInput() {
  const inp = UI.input; if (!inp) return;
  const r = inputRect();
  if (GAME.mode !== 'battle') panel(r.x - 2, r.y - 1, r.w + 4, r.h + 2);
  const tx = r.x + 6, ty = r.y + Math.floor((r.h - 9) / 2);
  drawText(ctx, '►', tx, ty, 'r');
  const maxW = r.w - 30;
  let v = inp.value; while (measure(v) > maxW && v.length) v = v.slice(1);
  const ex = drawText(ctx, v, tx + 8, ty, 'k');
  if (Math.floor(GAME.frame / 20) % 2 === 0) R(ctx, ex + 1, ty + 8, 5, 1, '#e03838');
  if (!inp.value) {
    if (IS_TOUCH && !inp.focused) drawText(ctx, 'dotknij, aby pisać', tx + 12, ty, 'h', { shadow: false });
    else if (Math.floor((GAME.frame - inp.born) / 60) % 2 === 0 && GAME.frame - inp.born > 90) drawText(ctx, 'pisz...', tx + 12, ty, 'h', { shadow: false });
  }
  drawText(ctx, '↵', r.x + r.w - 10, ty, 'h', { shadow: false });
}
export function drawMenu() {
  const m = UI.menu; if (!m) return;
  const w = m.w || Math.max(...m.options.map((o: any) => measure(o.label))) + 26;
  const h = m.options.length * 14 + 10 + (m.title ? 14 : 0);
  const x = m.x ?? SW - w - 4, y = m.y ?? 4;
  panel(x, y, w, h);
  let oy = y + 7; if (m.title) { drawText(ctx, m.title, x + 8, oy, 'b'); oy += 14; }
  m.options.forEach((o: any, i: number) => { if (i === m.idx) drawText(ctx, '►', x + 6, oy + i * 14, 'r'); drawText(ctx, o.label, x + 15, oy + i * 14, o.col || 'n'); });
}
export function drawToast() {
  if (!UI.toast || UI.toastT <= 0) return;
  UI.toastT--;
  const w = measure(UI.toast) + 12; panel(SW - w - 4, 4, w, 15); drawText(ctx, UI.toast, SW - w + 2, 8, 'n');
}

// ---------- boot-time listener wiring ----------
export function bootEngine() {
  window.addEventListener('keydown', e => {
    SND.init();
    if (document.activeElement === typein) return;
    const b = KEYMAP[e.code]; if (!b) return;
    if (UI.input && UI.input.active) {
      if (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); focusTyping(); insertChar(e.key); return; }
      if (e.key === 'Enter') { e.preventDefault(); submitTyping(); return; }
      focusTyping(); return;
    }
    e.preventDefault();
    if (!held[b]) pressed.add(b);
    held[b] = true;
    if (b === 'mute') { GAME.opts.music = !GAME.opts.music; SND.setMusic(GAME.opts.music); toast(GAME.opts.music ? '♪ Muzyka: WŁ.' : '♪ Muzyka: WYŁ.'); }
  });
  window.addEventListener('keyup', e => { const b = KEYMAP[e.code]; if (b) held[b] = false; });
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; });

  mountDpadControls({ held, pressed, onFirstTouch: () => SND.init() });
  mountDiacriticStrip({ onInsert: ch => { if (UI.input?.active) { insertChar(ch); focusTyping(); } } });
  cv.addEventListener('pointerdown', () => { SND.init(); if (UI.input && UI.input.active) focusTyping(); else if (GAME.mode === 'title' || UI.box || UI.screen) { pressed.add('a'); } });

  typein.addEventListener('keydown', e => {
    if (!UI.input || !UI.input.active) { e.preventDefault(); return; }
    if (e.altKey && ALT_MAP[e.code]) { e.preventDefault(); let ch = ALT_MAP[e.code]; if (e.shiftKey) ch = ch.toUpperCase(); insertChar(ch); return; }
    if (e.key === 'Enter') { e.preventDefault(); submitTyping(); return; }
    if (e.key === 'Escape') { e.preventDefault(); if (UI.input.cancelable) { const r = UI.input.resolve; closeTyping(); r(CANCEL); } return; }
    if (e.key === 'Tab') { e.preventDefault(); return; }
  });
  // The ↵ drawn at the right end of the field sits under the transparent
  // <input>, so catch taps on that end of the input itself.
  typein.addEventListener('pointerdown', e => {
    if (!UI.input || !UI.input.active) return;
    const box = typein.getBoundingClientRect(), r = inputRect();
    if (e.clientX < box.right - box.width * (22 / r.w)) return;
    e.preventDefault();
    if (typein.value.trim()) submitTyping(); else focusTyping();
  });
  typein.addEventListener('input', () => { if (UI.input) { UI.input.value = typein.value; SND.sfx('key'); } });
  typein.addEventListener('blur', () => { if (UI.input) UI.input.focused = false; });
  typein.addEventListener('focus', () => { if (UI.input) UI.input.focused = true; });
}
