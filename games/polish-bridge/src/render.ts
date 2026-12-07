// Side-scrolling bridge-game rendering. 240x160 canvas, pixel font from shared.
// Camera scrolls horizontally; fiery pit sits below bridges; bridges drift away
// as the drift timer advances.
import { drawText, measure, wrapText, LINE_H } from '../../shared/src/font';
import { hintFor } from '../../shared/src/answer-check';
import type { Question, Ctx } from '../../shared/src/types';

export const SW = 240;
export const SH = 160;

// ---------- Layout ----------
export const BRIDGE_W       = 56;   // width of a bridge in world pixels
export const BRIDGE_TOP_Y   = 68;   // top edge of a bridge; deep void below so falls feel real
export const BRIDGE_H       = 6;    // bridge thickness
export const BRIDGE_LEG_H   = 4;    // short decorative stubs; bridges are "floating" platforms
export const PIT_TOP_Y      = 136;  // top of fiery pit
export const BASE_GAP       = 36;   // starting gap between bridges
export const GAP_GROWTH     = 1.4;  // per bridge
export const MAX_GAP        = 90;   // bridge drift cap before auto-fall
export const PLAYER_SCREEN_X = 72;  // player stays at this screen-x when standing

export interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; col: string; }

// ---------- Primitives ----------
function R(ctx: Ctx, x: number, y: number, w: number, h: number, c: string) {
  ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0);
}
function P(ctx: Ctx, x: number, y: number, c: string) {
  ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1);
}

// Each bridge's left-edge world X.
export function bridgeLeftX(index: number, drift: number): number {
  let x = 20;
  for (let i = 0; i < index; i++) {
    x += BRIDGE_W + (BASE_GAP + i * GAP_GROWTH);
  }
  return x + (index === 0 ? 0 : 0) + (index > 0 ? drift : 0);
}

// ---------- Backgrounds ----------
export function drawCave(ctx: Ctx, frame: number, cameraX: number) {
  // Sky-to-pit vertical gradient
  for (let y = 0; y < SH; y++) {
    const t = y / SH;
    const col = lerpColor('#1a0820', '#3a0a0a', Math.max(0, (t - 0.55) * 2.2));
    const base = lerpColor('#0e0514', '#2a0a16', t);
    R(ctx, 0, y, SW, 1, y > 90 ? col : base);
  }
  // Rocky ceiling silhouette with torches
  for (let x = 0; x < SW + 30; x += 20) {
    const wx = x + ((cameraX * 0.3) | 0) % 20;
    const h = 6 + ((Math.sin(x * 0.7) + 1) * 4) | 0;
    R(ctx, wx - 20, 0, 22, h, '#140410');
    R(ctx, wx - 20, h, 22, 2, '#1e081a');
  }
  // Torch flickers on ceiling
  for (let i = 0; i < 4; i++) {
    const tx = ((i * 72 - cameraX * 0.5) % (SW + 72) + SW + 72) % (SW + 72) - 36;
    if (tx < -10 || tx > SW + 10) continue;
    const flick = Math.sin((frame + i * 30) * 0.5) > 0 ? 1 : 0;
    R(ctx, tx, 10, 2, 5, '#4a2010');
    R(ctx, tx - 1, 7 - flick, 4, 4, '#f08030');
    R(ctx, tx, 6 - flick, 2, 2, '#f8d040');
  }
  // Distant stalactites
  for (let i = 0; i < 6; i++) {
    const sx = ((i * 48 - cameraX * 0.5) % (SW + 48) + SW + 48) % (SW + 48) - 24;
    if (sx < -8 || sx > SW + 8) continue;
    for (let k = 0; k < 6; k++) R(ctx, sx + k, 0, Math.max(1, 6 - k), 1 + k, '#1a0818');
  }
}

export function drawPit(ctx: Ctx, frame: number) {
  // Deep void above: bridges live at y~68, pit opens at y=PIT_TOP_Y so the
  // character has a full second of falling to see on the way down.
  const pitTop = PIT_TOP_Y;
  const flameCap = 8; // max pixels flames rise above pitTop
  // Pit background
  R(ctx, 0, pitTop, SW, SH - pitTop, '#1a0404');
  // Flames (palette-cycle)
  for (let x = 0; x < SW; x += 2) {
    const noise = (Math.sin((x + frame * 0.3) * 0.21) + Math.cos((x * 0.13 + frame * 0.2)) + Math.sin((x * 0.5 + frame * 0.6) * 0.3)) / 3;
    const h = 2 + ((noise + 1) * 5) | 0;         // 2..12
    const rise = Math.min(flameCap, h);
    const flameTop = pitTop - rise;
    const flameBtm = pitTop + 14;
    for (let y = flameTop; y < flameBtm; y++) {
      const t = (y - flameTop) / (flameBtm - flameTop);
      if (t < 0.2)      P(ctx, x, y,     '#fff2b0');
      else if (t < 0.45) P(ctx, x, y,    '#f8d040');
      else if (t < 0.75) P(ctx, x, y,    '#f06030');
      else              P(ctx, x, y,     '#c02820');
      if (x + 1 < SW) {
        if (t < 0.2)      P(ctx, x + 1, y, '#f8d040');
        else if (t < 0.45) P(ctx, x + 1, y, '#f06030');
        else              P(ctx, x + 1, y, '#a01818');
      }
    }
  }
  // Lava base
  for (let y = pitTop + 14; y < SH; y++) {
    const col = y < pitTop + 22 ? '#c02820' : y < pitTop + 32 ? '#801410' : '#400808';
    R(ctx, 0, y, SW, 1, col);
  }
  // Bubbles
  for (let i = 0; i < 6; i++) {
    const bx = ((i * 59 + frame * 1.3) % (SW + 20)) - 10;
    const by = pitTop + 18 + Math.floor(Math.sin((frame + i * 20) * 0.08) * 5);
    if (bx > -2 && bx < SW) { R(ctx, bx, by, 2, 2, '#f8a040'); P(ctx, bx, by - 1, '#f8d060'); }
  }
  // Pit edge highlight
  R(ctx, 0, pitTop, SW, 1, '#f08020');
  R(ctx, 0, pitTop + 1, SW, 1, '#a0401c');
}

// ---------- Bridge ----------
export function drawBridge(ctx: Ctx, worldX: number, cameraX: number, state: 'current' | 'next' | 'past' | 'checkpoint') {
  const sx = (worldX - cameraX) | 0;
  if (sx > SW + 10 || sx + BRIDGE_W < -10) return;
  const y = BRIDGE_TOP_Y;
  // Short decorative leg stubs (bridges are floating platforms over the void)
  R(ctx, sx + 4,              y + BRIDGE_H, 3, BRIDGE_LEG_H, '#4a2818');
  R(ctx, sx + BRIDGE_W - 7,   y + BRIDGE_H, 3, BRIDGE_LEG_H, '#4a2818');
  // Deck
  const base = state === 'checkpoint' ? '#487048' : state === 'past' ? '#50382a' : '#785038';
  const topc = state === 'checkpoint' ? '#58a060' : state === 'past' ? '#70503a' : '#b07048';
  const dark = state === 'checkpoint' ? '#204820' : '#30201a';
  R(ctx, sx, y,                  BRIDGE_W, BRIDGE_H, base);
  R(ctx, sx, y,                  BRIDGE_W, 1,        topc);
  R(ctx, sx, y + BRIDGE_H - 1,   BRIDGE_W, 1,        dark);
  // Plank grain
  for (let i = 0; i < BRIDGE_W; i += 8) {
    P(ctx, sx + i, y + 2, dark); P(ctx, sx + i, y + 3, dark);
  }
  // Checkpoint flag
  if (state === 'checkpoint') {
    const fx = sx + BRIDGE_W / 2;
    R(ctx, fx, y - 14, 1, 14, '#404040');
    R(ctx, fx + 1, y - 13, 7, 5, '#f0d040');
    drawText(ctx, '★', fx - 1, y - 14, 'y', { shadow: false });
  }
}

/** Draw the English prompt plaque floating above the NEXT bridge. */
export function drawBridgePrompt(ctx: Ctx, worldX: number, cameraX: number, q: Question, showHint: boolean) {
  const sx = (worldX - cameraX) + BRIDGE_W / 2;
  if (sx < -40 || sx > SW + 40) return;
  const en = q.target || '';
  const lines = wrapText(en, SW - 40);
  const maxW = Math.min(SW - 14, Math.max(...lines.map(l => measure(l))) + 14);
  const h = lines.length * LINE_H + 5 + (showHint ? LINE_H : 0);
  let px = (sx - maxW / 2) | 0, py = BRIDGE_TOP_Y - h - 12;
  // Clamp to screen so prompts stay readable while bridge drifts
  if (px < 4) px = 4;
  if (px + maxW > SW - 4) px = SW - 4 - maxW;
  if (py < 22) py = 22;  // keep clear of the HUD / timer bar
  // Plaque
  R(ctx, px, py, maxW, h, '#141020');
  R(ctx, px, py, maxW, 1, '#3a3050');
  R(ctx, px, py + h - 1, maxW, 1, '#060208');
  R(ctx, px + maxW - 1, py, 1, h, '#060208');
  R(ctx, px, py, 1, h, '#3a3050');
  // Rope to bridge (visual connector)
  R(ctx, (sx | 0), py + h, 1, BRIDGE_TOP_Y - (py + h), '#60502c');
  // Text
  lines.forEach((ln, i) => drawText(ctx, ln, px + ((maxW - measure(ln)) / 2) | 0, py + 3 + i * LINE_H, 'w', { shadow: false }));
  if (showHint) {
    const hint = hintFor(q.answers[0] || '');
    drawText(ctx, hint, px + ((maxW - measure(hint)) / 2) | 0, py + 3 + lines.length * LINE_H, 'y', { shadow: false });
  }
}

// ---------- Player ----------
export function drawPlayer(ctx: Ctx, x: number, y: number, state: 'idle' | 'leap' | 'fall' | 'land', frame: number) {
  const sx = x | 0, sy = y | 0;
  // Shadow (only on ground)
  if (state === 'idle' || state === 'land') R(ctx, sx - 5, sy + 2, 10, 2, 'rgba(0,0,0,0.4)');
  // Legs
  if (state === 'leap') {
    // Tucked
    R(ctx, sx - 3, sy - 5, 2, 3, '#2c3450');
    R(ctx, sx + 1, sy - 4, 2, 3, '#2c3450');
  } else if (state === 'fall') {
    // Flailing
    const w = Math.sin(frame * 0.4);
    R(ctx, sx - 4, sy - 4 + (w > 0 ? -1 : 1), 2, 4, '#2c3450');
    R(ctx, sx + 2, sy - 4 + (w > 0 ? 1 : -1), 2, 4, '#2c3450');
  } else {
    const bob = Math.floor(frame / 10) % 2;
    R(ctx, sx - 3, sy - 4,        2, 4, '#2c3450');
    R(ctx, sx + 1, sy - 4 + bob,  2, 4, '#2c3450');
  }
  // Body
  R(ctx, sx - 3, sy - 10, 6, 7, '#3c78d8');
  // Head
  R(ctx, sx - 3, sy - 15, 6, 6, '#f8c8a0');
  // Cap
  R(ctx, sx - 3, sy - 15, 6, 2, '#e04040');
  R(ctx, sx + 3, sy - 14, 1, 1, '#e04040');
  // Eyes
  if (state === 'fall') {
    P(ctx, sx - 2, sy - 12, '#1a1a24'); P(ctx, sx + 1, sy - 12, '#1a1a24');
    P(ctx, sx - 2, sy - 11, '#1a1a24'); P(ctx, sx + 1, sy - 11, '#1a1a24'); // wide
    // Open mouth
    R(ctx, sx - 1, sy - 10, 2, 1, '#1a1a24');
  } else {
    P(ctx, sx - 2, sy - 12, '#1a1a24');
    P(ctx, sx + 1, sy - 12, '#1a1a24');
  }
  // Arms during leap
  if (state === 'leap') {
    R(ctx, sx - 5, sy - 9, 2, 2, '#3c78d8');
    R(ctx, sx + 3, sy - 9, 2, 2, '#3c78d8');
  }
}

// ---------- HUD ----------
export function drawLives(ctx: Ctx, lives: number) {
  for (let i = 0; i < 3; i++) {
    const on = i < lives;
    drawText(ctx, '♥', 4 + i * 10, 4, on ? 'r' : 'h', { shadow: false });
  }
}

export function drawScore(ctx: Ctx, score: number, combo: number, bridge: number, final: number) {
  const s = String(score).padStart(5, '0');
  drawText(ctx, s, SW - 6 - measure(s), 4, 'y', { shadow: false });
  if (combo >= 2) {
    const c = `×${combo}`;
    drawText(ctx, c, SW - 6 - measure(c), 14, 'r', { shadow: false });
  }
  const b = `${bridge}/${final}`;
  drawText(ctx, b, (SW - measure(b)) / 2, 4, 'w', { shadow: false });
}

/** Timer bar: a thin bar on the bridge's plaque indicating urgency. */
export function drawTimerBar(ctx: Ctx, remaining: number, total: number) {
  // Bar centered near the top of the canvas, under the score
  const w = 80;
  const x = (SW - w) / 2, y = 14;
  R(ctx, x - 1, y - 1, w + 2, 4, '#20202a');
  const frac = Math.max(0, Math.min(1, remaining / total));
  const col = frac > 0.5 ? '#50c060' : frac > 0.25 ? '#f0c030' : '#e04040';
  R(ctx, x, y, Math.round(w * frac), 2, col);
}

/**
 * Letter-slot template of the answer, drawn below the bridge.
 * - First letter of each word pre-filled in gray (always-on hint).
 * - Remaining letters as dim underscores.
 * - As the user types, their characters replace the slots left-to-right in white.
 * - Picks whichever accepted answer the typed text is currently a prefix of.
 */
export function drawLetterTemplate(
  ctx: Ctx,
  playerScreenX: number,
  answers: string[],
  typed: string,
  frame: number,
) {
  const answer = pickBestTemplate(answers, typed);
  if (!answer) return;

  const tagged = buildTaggedTemplate(answer, typed);

  // Blinking caret just after the last typed character
  const caretOn = Math.floor(frame / 24) % 2 === 0;

  const w = measure(tagged) + 10;
  const x = Math.max(6, Math.min(SW - 6 - w, (playerScreenX - w / 2) | 0));
  const y = 86; // Under the bridge, well above the pit

  // Soft background so the text stays readable regardless of what's behind it
  R(ctx, x, y, w, 12, 'rgba(0,0,0,0.5)');
  R(ctx, x, y, w, 1, 'rgba(255,255,255,0.08)');
  drawText(ctx, tagged, x + 5, y + 2, 'n', { shadow: false });

  if (caretOn) {
    const caretX = x + 5 + caretOffset(answer, typed);
    R(ctx, caretX, y + 2, 1, 7, '#f0c030');
  }
}

/** Pick whichever accepted answer `typed` is currently a prefix of (case-insensitive).
 *  Falls back to answers[0] when no match.  */
function pickBestTemplate(answers: string[], typed: string): string | null {
  if (!answers || !answers.length) return null;
  if (!typed) return answers[0];
  const t = typed.toLowerCase();
  const match = answers.find(a => a.toLowerCase().startsWith(t));
  return match || answers[0];
}

/** Produce a color-tagged template string.
 *  - typed characters: 'w' (white)
 *  - first-letter-of-word hints: 'h' (gray)
 *  - blank positions: 'k' (dark) underscore
 *  - spaces preserved
 */
function buildTaggedTemplate(answer: string, typed: string): string {
  let out = '';
  let last: string | null = null;
  const put = (color: string, ch: string) => {
    if (color !== last) { out += '{' + color + '}'; last = color; }
    out += ch;
  };
  let wordStart = true;
  for (let i = 0; i < answer.length; i++) {
    const a = answer[i];
    if (a === ' ') { out += ' '; wordStart = true; continue; }
    if (i < typed.length) {
      put('w', typed[i]);
    } else if (wordStart) {
      put('h', a);
    } else {
      put('k', '_');
    }
    wordStart = false;
  }
  // If user has typed MORE than the template (alt answer longer, or just extra chars), show the tail in red
  if (typed.length > answer.length) {
    for (let i = answer.length; i < typed.length; i++) put('r', typed[i]);
  }
  return out;
}

function caretOffset(answer: string, typed: string): number {
  // Render the prefix up to caret position and measure it.
  const prefix = buildTaggedTemplate(answer, typed).replace(/\{[a-z]\}/g, '');
  // Prefix = characters at positions [0..max(typed.length, 0)]
  const consumed = Math.min(typed.length, answer.length);
  // Build a plain-text prefix
  let visible = '';
  let wordStart = true;
  for (let i = 0; i < consumed; i++) {
    const a = answer[i];
    if (a === ' ') { visible += ' '; wordStart = true; continue; }
    visible += typed[i] ?? a;
    wordStart = false;
  }
  // Append extra typed chars beyond answer length
  if (typed.length > answer.length) visible += typed.slice(answer.length);
  // Suppress unused variable warning
  void prefix;
  return measure(visible);
}

export function drawBanner(ctx: Ctx, text: string, color: string = 'w', y: number = 44) {
  const w = measure(text) + 20;
  const x = ((SW - w) / 2) | 0;
  R(ctx, 0, y, SW, 20, 'rgba(0,0,0,0.65)');
  drawText(ctx, text, x + 10, y + 5, color);
}

export function drawParticles(ctx: Ctx, ps: Particle[], cameraX: number) {
  for (const p of ps) R(ctx, p.x - cameraX, p.y, 1, 1, p.col);
}

export function drawGameOver(ctx: Ctx, score: number, bridge: number, frame: number) {
  R(ctx, 0, 0, SW, SH, 'rgba(10,2,8,0.85)');
  const t = 'KONIEC GRY';
  const s = 2;
  const w = measure(t) * s;
  drawText(ctx, t, ((SW - w) / 2) | 0, 30, 'r', { scale: s });
  drawText(ctx, 'GAME OVER', ((SW - measure('GAME OVER')) / 2) | 0, 52, 'h', { shadow: false });
  drawText(ctx, `Wynik: ${score}`,       ((SW - measure(`Wynik: ${score}`)) / 2) | 0,       72, 'y', { shadow: false });
  drawText(ctx, `Dotarłeś do mostu ${bridge}`, ((SW - measure(`Dotarłeś do mostu ${bridge}`)) / 2) | 0, 86, 'w', { shadow: false });
  if (Math.floor(frame / 30) % 2 === 0) {
    const r = 'Press Enter to retry';
    drawText(ctx, r, ((SW - measure(r)) / 2) | 0, 112, 'w', { shadow: false });
  }
}

export function drawWinScreen(ctx: Ctx, score: number, combo: number, lives: number, frame: number) {
  R(ctx, 0, 0, SW, SH, 'rgba(8,12,24,0.9)');
  const title = 'GRATULACJE';
  drawText(ctx, title, ((SW - measure(title) * 2) / 2) | 0, 24, 'y', { scale: 2 });
  drawText(ctx, 'You crossed every bridge!', ((SW - measure('You crossed every bridge!')) / 2) | 0, 52, 'h', { shadow: false });
  const lines = [
    `Wynik:   ${score}`,
    `Combo:   ×${combo}`,
    `Życia:   ${lives}/3`,
  ];
  lines.forEach((l, i) => drawText(ctx, l, ((SW - measure(l)) / 2) | 0, 72 + i * LINE_H, 'w', { shadow: false }));
  if (Math.floor(frame / 30) % 2 === 0) drawText(ctx, 'Press Enter to play again', ((SW - measure('Press Enter to play again')) / 2) | 0, 124, 'w', { shadow: false });
}

// ========== PAUSE OVERLAY ==========

export function drawPauseOverlay(ctx: Ctx, frame: number) {
  // Dim the world behind
  ctx.fillStyle = 'rgba(10, 8, 20, 0.65)';
  ctx.fillRect(0, 0, SW, SH);
  // Banner
  const title = 'PAUZA';
  const sc = 2;
  const tw = measure(title) * sc;
  const bx = ((SW - tw - 20) / 2) | 0;
  R(ctx, bx - 2, 58, tw + 24, 24, '#c81e38');
  R(ctx, bx - 2, 58, tw + 24, 2,  '#f54860');
  R(ctx, bx - 2, 80, tw + 24, 2,  '#800f20');
  drawText(ctx, title, ((SW - tw) / 2) | 0, 62, 'w', { scale: sc, shadow: false });
  // Hint
  if (Math.floor(frame / 30) % 2 === 0) {
    const t = 'P · aby wznowić';
    drawText(ctx, t, ((SW - measure(t)) / 2) | 0, 94, 'w', { shadow: false });
  }
}

// ========== START MENU ==========

export interface MenuOption { label: string; hint: string }

export function drawStartMenu(
  ctx: Ctx,
  options: MenuOption[],
  cursor: number,
  frame: number,
) {
  // Backdrop: muted fiery glow at the bottom so the menu feels "in the world".
  for (let y = 0; y < SH; y++) {
    const t = y / SH;
    R(ctx, 0, y, SW, 1, t < 0.75 ? '#120618' : '#2a0a0e');
  }
  for (let i = 0; i < 40; i++) {
    const x = ((i * 37 + frame * 0.3) % SW) | 0;
    const y = ((i * 71) % SH) | 0;
    if ((i * 13) % 7 === 0) P(ctx, x, y, '#50406a');
  }

  // Title band
  R(ctx, 0, 6, SW, 20, '#c81e38');
  R(ctx, 0, 6, SW, 2, '#f54860');
  R(ctx, 0, 24, SW, 2, '#800f20');
  const title = 'MOSTKI';
  const sc = 2;
  drawText(ctx, title, ((SW - measure(title) * sc) / 2) | 0, 10, 'w', { scale: sc, shadow: false });

  // Subtitle
  const sub = 'wybierz temat';
  drawText(ctx, sub, ((SW - measure(sub)) / 2) | 0, 30, 'y', { shadow: false });

  // Options
  const rows = options.length;
  const rowH = 11;
  const colW = (SW - 24) / 2 | 0; // two columns on narrow menu
  const twoCol = rows > 6;

  for (let i = 0; i < rows; i++) {
    const col = twoCol ? i % 2 : 0;
    const row = twoCol ? Math.floor(i / 2) : i;
    const x = 12 + col * (colW + 2);
    const y = 46 + row * rowH;
    const active = i === cursor;
    if (active) {
      R(ctx, x - 2, y - 1, colW, rowH, 'rgba(200, 30, 60, 0.4)');
      drawText(ctx, '►', x, y, 'r', { shadow: false });
    }
    drawText(ctx, options[i].label, x + 7, y, active ? 'w' : 'n', { shadow: false });
  }

  // Hint for highlighted option
  const hint = options[cursor]?.hint || '';
  if (hint) drawText(ctx, hint, ((SW - measure(hint)) / 2) | 0, SH - 22, 'h', { shadow: false });

  // Start prompt (blinking)
  if (Math.floor(frame / 30) % 2 === 0) {
    const t = 'Enter / tap · aby zagrać';
    drawText(ctx, t, ((SW - measure(t)) / 2) | 0, SH - 10, 'w', { shadow: false });
  }
}

// ========== CASTLE BACKDROP (parallax, far right) ==========

/** Fixed-screen castle in the upper-right. Grows in detail as level advances. */
export function drawCastleBackdrop(ctx: Ctx, level: number, frame: number) {
  // Place at top-right so it doesn't crowd the HUD or the player path.
  const cx = SW - 44, cy = 22;
  // Hazy aura
  for (let r = 10; r > 0; r--) {
    if ((r + frame / 60) % 3 === 0) continue;
    R(ctx, cx - r, cy - r, r * 2, 1, 'rgba(255,220,180,0.03)');
  }
  // Castle walls
  const wallCol = '#2a1826';
  const stoneCol = '#403040';
  R(ctx, cx - 10, cy,     20, 14, wallCol);
  R(ctx, cx - 10, cy,     20, 2,  stoneCol);
  // Crenellations on top
  for (let i = 0; i < 5; i++) R(ctx, cx - 10 + i * 4, cy - 2, 2, 2, wallCol);
  // Central keep tower, grows with level
  const keepH = 10 + level * 2;
  R(ctx, cx - 3, cy - keepH, 6, keepH, wallCol);
  R(ctx, cx - 3, cy - keepH, 6, 1, stoneCol);
  // Flag on the keep (sways with frame)
  const flagSway = (Math.floor(frame / 15) % 2 === 0) ? 1 : 0;
  R(ctx, cx, cy - keepH - 4, 1, 4, '#605040');
  R(ctx, cx + 1, cy - keepH - 4 + flagSway, 4, 3, '#c81e38');
  // Window on keep
  if (level >= 2) R(ctx, cx - 1, cy - keepH + 4, 2, 2, '#f8d040');
  // Side turrets at level 3+
  if (level >= 3) {
    R(ctx, cx - 12, cy - 4, 4, 4, wallCol);
    R(ctx, cx + 8,  cy - 4, 4, 4, wallCol);
  }
  // Princess appears at level 4+, visible in the top window
  if (level >= 4) {
    const pcx = cx, pcy = cy - keepH + 4;
    R(ctx, pcx - 1, pcy, 2, 2, '#f0c030');  // hair/crown
    R(ctx, pcx - 1, pcy + 2, 2, 1, '#f8c8a0'); // face
    // Wave on each few frames
    if (Math.floor(frame / 30) % 4 < 2) P(ctx, pcx + 2, pcy + 1, '#f8c8a0');
  }
}

// ========== BOSS SPRITES + HUD ==========

export interface BossRenderOpts {
  level: number;        // 1..5
  name: string;
  nameEn: string;
  hp: number;
  maxHp: number;
  flashT: number;       // >0 = recently hit; flicker white
  shakeX: number;       // -2..+2 side-to-side
  shrinkT: number;      // 0..1, progress toward defeat animation
  frame: number;
}

/** Draw the boss creature centered on the next-bridge platform. */
export function drawBoss(
  ctx: Ctx,
  worldX: number,
  cameraX: number,
  boss: BossRenderOpts,
) {
  const sx = ((worldX - cameraX) + BRIDGE_W / 2) | 0;
  if (sx < -40 || sx > SW + 40) return;
  const baseY = BRIDGE_TOP_Y - 4; // sits on top of the bridge
  const scale = 1 - boss.shrinkT * 0.6;
  const fx = Math.floor(boss.frame / 20) % 2; // 0/1 bob
  const cy = baseY - 20 - fx;
  const flick = boss.flashT > 0 && (boss.flashT % 2 === 0);

  switch (boss.level) {
    case 1: drawDumplingBoss(ctx, sx + boss.shakeX, cy, scale, flick); break;
    case 2: drawDayBoss(ctx,      sx + boss.shakeX, cy, scale, flick, boss.frame); break;
    case 3: drawNumberBoss(ctx,   sx + boss.shakeX, cy, scale, flick, boss.frame); break;
    case 4: drawStormBoss(ctx,    sx + boss.shakeX, cy, scale, flick, boss.frame); break;
    default: drawDragonBoss(ctx,  sx + boss.shakeX, cy, scale, flick, boss.frame);
  }
}

/** Draw the English question for the boss at a safe top-center location so the
 *  boss sprite doesn't cover it. Appears right below the HP pips. */
export function drawBossPrompt(ctx: Ctx, q: Question) {
  const en = q.target || '';
  const lines = wrapText(en, SW - 20);
  const maxW = Math.min(SW - 10, Math.max(...lines.map(l => measure(l))) + 14);
  const h = lines.length * LINE_H + 5;
  const px = ((SW - maxW) / 2) | 0, py = 44;
  R(ctx, px, py, maxW, h, '#141020');
  R(ctx, px, py, maxW, 1, '#3a3050');
  R(ctx, px, py + h - 1, maxW, 1, '#060208');
  R(ctx, px + maxW - 1, py, 1, h, '#060208');
  R(ctx, px, py, 1, h, '#3a3050');
  lines.forEach((ln, i) => drawText(ctx, ln, px + ((maxW - measure(ln)) / 2) | 0, py + 3 + i * LINE_H, 'w', { shadow: false }));
}

/** HP pips + boss name banner at the top of the screen (under the score). */
export function drawBossHud(ctx: Ctx, boss: BossRenderOpts) {
  const { name, hp, maxHp, frame } = boss;
  // Boss name banner (center-top under timer area)
  const t = 'BOSS · ' + name;
  const tw = measure(t) + 10;
  const bx = ((SW - tw) / 2) | 0;
  R(ctx, bx, 22, tw, 11, '#1a0a0f');
  R(ctx, bx, 22, tw, 1, '#c81e38');
  const pulse = Math.floor(frame / 20) % 2 === 0 ? 'r' : 'y';
  drawText(ctx, t, bx + 5, 24, pulse, { shadow: false });
  // HP pips
  const pipW = 14, pipH = 5, gap = 2;
  const totalW = maxHp * pipW + (maxHp - 1) * gap;
  const px = ((SW - totalW) / 2) | 0, py = 36;
  for (let i = 0; i < maxHp; i++) {
    const on = i < hp;
    R(ctx, px + i * (pipW + gap), py, pipW, pipH, on ? '#e04040' : '#302030');
    if (on) R(ctx, px + i * (pipW + gap), py, pipW, 1, '#f08060');
  }
}

/** Celebration flash + bones particles when boss falls. */
export function drawBossDefeat(ctx: Ctx, frame: number, t: number) {
  // Golden rays from the center
  const cx = SW / 2, cy = 60;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + t * 0.05;
    const r = 10 + t * 2;
    const x = (cx + Math.cos(a) * r) | 0;
    const y = (cy + Math.sin(a) * r) | 0;
    drawText(ctx, '★', x - 3, y - 4, 'y', { shadow: false });
  }
  void frame;
}

// ----- Boss sprite primitives (each ~40x40 pixels) -----

function drawDumplingBoss(ctx: Ctx, cx: number, cy: number, s: number, flick: boolean) {
  const base = flick ? '#ffffff' : '#f0d890';
  const dark = flick ? '#ffffff' : '#a87838';
  const crimp= flick ? '#ffffff' : '#805030';
  const w = (36 * s) | 0, h = (24 * s) | 0;
  const x = cx - w / 2, y = cy;
  // Oval body (approximated via stacked rects)
  for (let i = 0; i < h; i++) {
    const t = i / h;
    const r = Math.max(2, (w / 2) * Math.sin(Math.PI * t));
    R(ctx, (cx - r) | 0, (y + i) | 0, (r * 2) | 0, 1, base);
  }
  // Top crimp line
  R(ctx, x + 2, y + 2, w - 4, 2, crimp);
  // Shadow under
  R(ctx, x, y + h, w, 1, dark);
  // Eyes
  R(ctx, cx - 7, y + 10, 3, 3, '#1a1a24');
  R(ctx, cx + 4, y + 10, 3, 3, '#1a1a24');
  R(ctx, cx - 6, y + 10, 1, 1, 'white');
  R(ctx, cx + 5, y + 10, 1, 1, 'white');
  // Mouth
  R(ctx, cx - 3, y + 16, 6, 1, '#4a1810');
}

function drawDayBoss(ctx: Ctx, cx: number, cy: number, s: number, flick: boolean, frame: number) {
  const base = flick ? '#ffffff' : '#f8d040';
  const rim  = flick ? '#ffffff' : '#c08020';
  const r = (16 * s) | 0;
  // Spinning rays
  const rot = frame * 0.05;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + rot;
    const rx = (cx + Math.cos(a) * (r + 4)) | 0;
    const ry = (cy + 12 + Math.sin(a) * (r + 4)) | 0;
    R(ctx, rx - 1, ry - 1, 3, 3, base);
  }
  // Disc
  for (let yy = -r; yy <= r; yy++) {
    const ww = Math.sqrt(r * r - yy * yy) | 0;
    R(ctx, cx - ww, cy + 12 + yy, ww * 2, 1, base);
  }
  // Rim
  for (let yy = -r; yy <= r; yy++) {
    const ww = Math.sqrt(r * r - yy * yy) | 0;
    P(ctx, cx - ww, cy + 12 + yy, rim);
    P(ctx, cx + ww - 1, cy + 12 + yy, rim);
  }
  // Face
  R(ctx, cx - 5, cy + 10, 2, 2, '#1a1a24');
  R(ctx, cx + 3, cy + 10, 2, 2, '#1a1a24');
  R(ctx, cx - 3, cy + 16, 6, 1, '#4a1810');
}

function drawNumberBoss(ctx: Ctx, cx: number, cy: number, s: number, flick: boolean, frame: number) {
  const base = flick ? '#ffffff' : '#60b8f0';
  const edge = flick ? '#ffffff' : '#306090';
  // Big digit "3"
  const cycle = Math.floor(frame / 30) % 10;
  const digit = String(cycle);
  const w = Math.max(18, (26 * s) | 0);
  R(ctx, cx - w / 2 - 2, cy, w + 4, 32, '#1a1030');
  R(ctx, cx - w / 2, cy, w, 32, base);
  // Border
  R(ctx, cx - w / 2, cy, w, 1, edge);
  R(ctx, cx - w / 2, cy + 31, w, 1, edge);
  // Digit (big text via pixel font, 2x scale)
  drawText(ctx, digit, cx - 5, cy + 7, 'k', { scale: 2, shadow: false });
  // Two eyes to the side
  R(ctx, cx - w / 2 - 6, cy + 4, 3, 3, 'white');
  R(ctx, cx + w / 2 + 3, cy + 4, 3, 3, 'white');
  R(ctx, cx - w / 2 - 5, cy + 5, 1, 1, '#1a1a24');
  R(ctx, cx + w / 2 + 4, cy + 5, 1, 1, '#1a1a24');
}

function drawStormBoss(ctx: Ctx, cx: number, cy: number, s: number, flick: boolean, frame: number) {
  const base = flick ? '#ffffff' : '#404860';
  const hi   = flick ? '#ffffff' : '#7888a8';
  const w = (40 * s) | 0, h = (18 * s) | 0;
  // Fluffy cloud (three bumps)
  for (let i = 0; i < 3; i++) {
    const bcx = cx + (i - 1) * 10;
    const r = 8;
    for (let yy = -r; yy <= r; yy++) {
      const ww = Math.sqrt(r * r - yy * yy) | 0;
      R(ctx, bcx - ww, cy + 10 + yy, ww * 2, 1, base);
    }
  }
  // Highlight top
  R(ctx, cx - w / 2, cy + 2, w, 2, hi);
  // Angry eyes
  R(ctx, cx - 8, cy + 12, 3, 2, '#f0f0ff');
  R(ctx, cx + 5, cy + 12, 3, 2, '#f0f0ff');
  R(ctx, cx - 7, cy + 13, 1, 1, '#1a1a24');
  R(ctx, cx + 6, cy + 13, 1, 1, '#1a1a24');
  // Lightning bolts hanging down, flicker
  const bolt = Math.floor(frame / 12) % 3;
  const boltCol = '#f8d040';
  if (bolt !== 0) {
    R(ctx, cx - 10, cy + 20, 2, 4, boltCol);
    R(ctx, cx - 12, cy + 24, 4, 2, boltCol);
  }
  if (bolt !== 1) {
    R(ctx, cx + 8,  cy + 20, 2, 4, boltCol);
    R(ctx, cx + 6,  cy + 24, 4, 2, boltCol);
  }
  void h;
}

function drawDragonBoss(ctx: Ctx, cx: number, cy: number, s: number, flick: boolean, frame: number) {
  const scale = flick ? '#ffffff' : '#60c060';
  const dark  = flick ? '#ffffff' : '#206020';
  const belly = flick ? '#ffffff' : '#c0f0a0';
  // Body (oval)
  const w = (22 * s) | 0, h = (18 * s) | 0;
  for (let yy = 0; yy < h; yy++) {
    const t = yy / h;
    const r = Math.max(2, (w) * Math.sin(Math.PI * t));
    R(ctx, (cx - r) | 0, (cy + 12 + yy) | 0, (r * 2) | 0, 1, scale);
  }
  // Belly stripe
  R(ctx, cx - 6, cy + 18, 12, 6, belly);
  // Head on a neck
  R(ctx, cx - 4, cy + 4, 8, 10, scale);
  R(ctx, cx - 6, cy,     12, 6,  scale);
  R(ctx, cx - 6, cy,     12, 1,  dark);
  // Horns
  R(ctx, cx - 6, cy - 3, 2, 3, dark);
  R(ctx, cx + 4, cy - 3, 2, 3, dark);
  // Glowing eyes
  const eyeBlink = Math.floor(frame / 50) % 10 === 0;
  if (!eyeBlink) {
    R(ctx, cx - 4, cy + 2, 2, 2, '#f03020');
    R(ctx, cx + 2, cy + 2, 2, 2, '#f03020');
    R(ctx, cx - 4, cy + 2, 1, 1, '#f8f8a0');
    R(ctx, cx + 2, cy + 2, 1, 1, '#f8f8a0');
  }
  // Wings (flap)
  const flap = Math.floor(frame / 10) % 2;
  R(ctx, cx - w - 2, cy + 10 + flap, 4, 10, dark);
  R(ctx, cx + w - 2, cy + 10 + flap, 4, 10, dark);
  // Fire breath occasionally
  if (Math.floor(frame / 60) % 3 === 0) {
    R(ctx, cx - 1, cy + 6, 2, 1, '#f8d040');
    R(ctx, cx - 2, cy + 7, 4, 1, '#f08030');
    R(ctx, cx - 3, cy + 8, 6, 1, '#f04020');
  }
}

// ========== LEVEL HUD label ==========

/** Compact level + topic label at top center-right. */
export function drawLevelLabel(ctx: Ctx, level: number, topicLabel: string) {
  const t = `L${level} · ${topicLabel}`;
  const tw = measure(t) + 6;
  const x = SW - 72 - tw;  // leaves room for score to the right
  if (x < 60) return;      // give up if there's no room (shouldn't happen at 240px wide)
  R(ctx, x - 2, 3, tw, 9, 'rgba(10,10,20,0.45)');
  drawText(ctx, t, x, 4, 'w', { shadow: false });
}

// ========== PRINCESS RESCUE SCREEN ==========

export interface PrincessStats {
  score: number;
  longestCombo: number;
  totalFalls: number;
  topicLabel: string;
}

export function drawPrincessScreen(ctx: Ctx, stats: PrincessStats, frame: number) {
  // Sky
  for (let y = 0; y < SH; y++) {
    const t = y / SH;
    R(ctx, 0, y, SW, 1, t < 0.3 ? '#50306a' : t < 0.6 ? '#c84858' : '#f0c460');
  }
  // Sunburst
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2 + frame * 0.015;
    const x = (120 + Math.cos(a) * 120) | 0;
    const y = (60 + Math.sin(a) * 120) | 0;
    drawText(ctx, '★', x - 3, y - 4, 'y', { shadow: false });
  }
  // Big castle at the bottom
  const cx = 120, cy = 110;
  const wallCol = '#3a2030';
  const roofCol = '#8a2030';
  // Main keep
  R(ctx, cx - 30, cy - 10, 60, 30, wallCol);
  R(ctx, cx - 30, cy - 10, 60, 3, '#5a3040');
  // Towers
  R(ctx, cx - 36, cy - 20, 10, 40, wallCol);
  R(ctx, cx + 26, cy - 20, 10, 40, wallCol);
  // Tower tops (roofs)
  R(ctx, cx - 36, cy - 24, 10, 4, roofCol);
  R(ctx, cx + 26, cy - 24, 10, 4, roofCol);
  // Central keep (tall tower)
  R(ctx, cx - 6, cy - 34, 12, 24, wallCol);
  R(ctx, cx - 6, cy - 38, 12, 4, roofCol);
  R(ctx, cx - 1, cy - 44, 1, 6, '#5a3040');
  // Flag
  const flag = Math.floor(frame / 15) % 2;
  R(ctx, cx, cy - 44 + flag, 5, 3, '#c81e38');
  // Windows glow
  for (const [wx, wy] of [[-24, 0], [-14, 0], [-4, 0], [6, 0], [16, 0], [-32, -8], [30, -8], [-1, -24]] as const) {
    R(ctx, cx + wx, cy + wy, 2, 3, '#f8d040');
  }
  // Princess on the central balcony — waves
  const px = cx, py = cy - 10;
  R(ctx, px - 2, py - 6, 4, 2, '#f0c030'); // crown/hair
  R(ctx, px - 2, py - 4, 4, 3, '#f8c8a0'); // face
  R(ctx, px - 2, py - 1, 4, 4, '#f06090'); // dress top
  R(ctx, px - 3, py + 3, 6, 3, '#f06090'); // skirt
  const wave = Math.floor(frame / 20) % 2;
  if (wave) R(ctx, px + 3, py - 5, 1, 2, '#f8c8a0'); else R(ctx, px - 4, py - 5, 1, 2, '#f8c8a0');

  // Little hero figure on the ground
  const hx = cx - 60, hy = cy + 16;
  R(ctx, hx - 2, hy - 6, 4, 2, '#e04040'); // cap
  R(ctx, hx - 2, hy - 4, 4, 3, '#f8c8a0'); // face
  R(ctx, hx - 2, hy - 1, 4, 4, '#3c78d8'); // shirt
  R(ctx, hx - 2, hy + 3, 2, 3, '#2c3450'); // legs
  R(ctx, hx + 0, hy + 3, 2, 3, '#2c3450');

  // Title banner
  const title = 'URATOWAŁEŚ KSIĘŻNICZKĘ!';
  const titleW = measure(title) + 10;
  R(ctx, ((SW - titleW) / 2) | 0, 4, titleW, 11, '#c81e38');
  drawText(ctx, title, ((SW - measure(title)) / 2) | 0, 6, 'w', { shadow: false });
  const subtitle = 'You saved the princess!';
  drawText(ctx, subtitle, ((SW - measure(subtitle)) / 2) | 0, 18, 'y', { shadow: false });

  // Stats (bottom left)
  const stLines = [
    `Wynik: ${stats.score}`,
    `Combo: ×${stats.longestCombo}`,
    `Upadki: ${stats.totalFalls}`,
    `Temat: ${stats.topicLabel}`,
  ];
  stLines.forEach((l, i) => drawText(ctx, l, 6, 30 + i * 10, 'w', { shadow: false }));

  // Prompt
  if (Math.floor(frame / 30) % 2 === 0) {
    const p = 'Enter / tap · zagraj znowu';
    drawText(ctx, p, ((SW - measure(p)) / 2) | 0, SH - 8, 'w', { shadow: false });
  }
}

// ---------- helpers ----------
function parseHex(h: string): [number, number, number] {
  const c = h.replace('#', '');
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}
function toHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.max(0, Math.min(255, n | 0)).toString(16).padStart(2, '0');
  return '#' + h(r) + h(g) + h(b);
}
function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = parseHex(a); const [r2, g2, b2] = parseHex(b);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
