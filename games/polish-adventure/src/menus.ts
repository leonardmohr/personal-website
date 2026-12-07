// Menus, screens, title, credits, save/load, and the main update/draw loop.
import { SND, initMusic } from './audio';
import { R, P, creatureSprite, iconSprite, charSprite } from './graphics';
import {
  PHRASES, OBJ_COLORS, SENTENCES, DAYS, DAYS_EN, DAYS_W, NUMS, COLORS,
  SPECIES, SPECIES_ORDER,
} from '../../shared/src/content';
import { GAME, UI, BT, SW, SH, IS_TOUCH, pressed, held } from './state';
import {
  ctx, panel, drawBox, drawInput, drawMenu, drawToast, menu, say, toast, btnp,
  updateBox, updateMenu, pumpWaits, pumpBtnWaiters, waitA, bootEngine, wait, narr,
} from './engine';
import { drawText, measure, wrapText, stripTags, LINE_H } from '../../shared/src/font';
import {
  MAPS, NPCDEF, NPCS, loadMap, drawWorld, updatePlayer, updateNPCs, tickWorld,
  runScript, warp, rerenderMap, fadeTo, renderMap, setStartMenu, setSaveGame,
} from './world';
import { introScene, wireStory, wildEncounter } from './story';
import { drawBattle, battle, makeCreature, setBattleSaveGame, record } from './battle';
import { checkAnswer } from '../../shared/src/answer-check';

// ---------- save/load ----------
const SAVE_KEY = 'slowostwory-save-v1';

function saveData() {
  const p = GAME.player;
  return {
    v: 1, mapId: GAME.mapId, p: { x: p.x, y: p.y, dir: p.dir },
    flags: GAME.flags, team: GAME.team, items: GAME.items, coins: GAME.coins,
    stickers: GAME.stickers, badge: GAME.badge, name: GAME.name,
    seen: GAME.seen, caught: GAME.caught, stats: GAME.stats,
    correct: GAME.correct, answered: GAME.answered, opts: GAME.opts,
  };
}

export function saveGame(_silent?: boolean) {
  if (!GAME.mapId || GAME.mode === 'title') return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(saveData())); } catch (e) {}
}

function hasSave(): boolean { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }

function loadGame(): boolean {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (!d) return false;
    Object.assign(GAME, {
      flags: d.flags || {}, team: d.team || [], items: d.items || { paczek: 0, pierogi: 0 },
      coins: d.coins ?? 50, stickers: d.stickers || [], badge: !!d.badge, name: d.name || 'Leo',
      seen: d.seen || {}, caught: d.caught || {}, stats: d.stats || {},
      correct: d.correct || 0, answered: d.answered || 0, opts: { ...GAME.opts, ...(d.opts || {}) },
    });
    GAME.mapId = d.mapId || 'home'; Object.assign(GAME.player, d.p || {});
    return true;
  } catch (e) { return false; }
}

// ---------- screens ----------
function screen(type: string, o: any = {}): Promise<void> {
  return new Promise(res => { UI.screen = { type, idx: 0, page: 0, scroll: 0, res, ...o }; SND.sfx('menu'); });
}

// Built once lazily; content comes from static lesson data, so one cache
// entry lives for the life of the page (saves ~6 allocs per dex frame).
let VOCAB_LIST: any[] | null = null;
function vocabList(): any[] {
  if (VOCAB_LIST) return VOCAB_LIST;
  const out: any[] = [];
  PHRASES.forEach(([en, a], i) => out.push({ id: 'zw' + i, pl: a[0], en }));
  COLORS.forEach((c, i) => out.push({ id: 'ken' + i, pl: c.pl, en: c.en }));
  DAYS.forEach((d, i) => out.push({ id: 'den' + i, pl: d, en: DAYS_EN[i] }));
  DAYS_W.forEach((d, i) => out.push({ id: 'dw' + i, pl: d, en: 'on ' + DAYS_EN[i] }));
  NUMS.forEach((n, i) => out.push({ id: 'n' + i, pl: n, en: String(i) }));
  SENTENCES.forEach(([en, a], i) => out.push({ id: 'zd' + i, pl: a[0], en }));
  VOCAB_LIST = out;
  return out;
}

function stars(id: string): number {
  const s = GAME.stats[id]; if (!s) return 0;
  if (s.c >= 5 && s.c >= s.w * 2) return 3;
  if (s.c >= 2 && s.c > s.w) return 2;
  if (s.c >= 1) return 1;
  return 0;
}

function lead() { return GAME.team.find((c: any) => c.hp > 0); }
function cname(c: any): string { return SPECIES[c.sp].nom.toUpperCase(); }

function bagItems(): any[] {
  const L = lead() || GAME.team[0];
  const use = (key: string, amount: number) => () => {
    if (!GAME.items[key]) { SND.sfx('wrong'); toast('Nie masz!'); return; }
    if (!L) { toast('Nie masz Słowostworów!'); return; }
    if (L.hp >= L.maxHp) { SND.sfx('wrong'); toast(`${cname(L)}: HP 100%`); return; }
    GAME.items[key]--; L.hp = Math.min(L.maxHp, L.hp + amount); SND.sfx('heal');
    toast(key === 'paczek' ? 'Mniam! Pyszny pączek!' : 'Mniam! Pyszne pierogi!');
  };
  const out: any[] = [
    { label: `Pączki: ${GAME.items.paczek || 0}`, en: 'Heals 25 HP. In battle type "pączek".', use: use('paczek', 25) },
    { label: `Pierogi: ${GAME.items.pierogi || 0}`, en: 'Full heal. In battle type "pierogi".', use: use('pierogi', 999) },
    { label: `Naklejki: ${GAME.stickers.length}/5`, en: 'Stickers from people you helped.' },
  ];
  if (GAME.badge) out.push({ label: 'Odznaka Tygodnia', en: 'Badge of the Week — you beat Ola!' });
  out.push({ label: `Pieniądze: ${GAME.coins} zł`, en: 'Money (złoty). Shop: pączek 10 zł, pierogi 25 zł.' });
  return out;
}

function updateScreen() {
  const s = UI.screen; if (!s) return;
  const close = () => { SND.sfx('close'); UI.screen = null; s.res(); };
  if (btnp('b') || btnp('start')) { pressed.delete('b'); pressed.delete('start'); return close(); }
  if (s.type === 'howto') { if (btnp('a')) { pressed.delete('a'); close(); } return; }
  const n = s.type === 'dex' ? (s.page === 0 ? SPECIES_ORDER.length : vocabList().length)
    : s.type === 'team' ? GAME.team.length
    : s.type === 'bag' ? bagItems().length
    : s.type === 'opts' ? 4 : 0;
  if (btnp('up') && n)   { s.idx = (s.idx + n - 1) % n; SND.sfx('cursor'); }
  if (btnp('down') && n) { s.idx = (s.idx + 1) % n; SND.sfx('cursor'); }
  if (s.type === 'dex' && (btnp('left') || btnp('right'))) { s.page = 1 - s.page; s.idx = 0; s.scroll = 0; SND.sfx('swap'); }
  if (btnp('a')) {
    pressed.delete('a');
    if (s.type === 'team' && GAME.team.length > 1 && s.idx > 0) { const c = GAME.team.splice(s.idx, 1)[0]; GAME.team.unshift(c); s.idx = 0; SND.sfx('swap'); toast(`Teraz walczy ${cname(c)}.`); }
    if (s.type === 'bag')  { const it = bagItems()[s.idx]; if (it && it.use) it.use(); }
    if (s.type === 'opts') {
      const o = GAME.opts;
      if (s.idx === 0) o.hints = !o.hints;
      if (s.idx === 1) { o.music = !o.music; SND.setMusic(o.music); }
      if (s.idx === 2) o.sfx = !o.sfx;
      if (s.idx === 3) o.speed = (o.speed + 1) % 4;
      SND.sfxOn = o.sfx; SND.sfx('select'); saveGame();
    }
  }
}

function drawHPBar(x: number, y: number, w: number, hp: number, max: number) {
  R(ctx, x - 1, y - 1, w + 2, 5, '#404858'); R(ctx, x, y, w, 3, '#e8e8e8');
  const f = Math.max(0, hp / max); const col = f > 0.5 ? '#58d068' : f > 0.2 ? '#f0c030' : '#f05038';
  R(ctx, x, y, Math.round(w * f), 3, col);
}

function drawScreen() {
  const s = UI.screen; if (!s) return;
  R(ctx, 0, 0, SW, SH, '#30406a'); for (let y = 0; y < SH; y += 4) R(ctx, 0, y, SW, 1, '#34467a');
  if (s.type === 'howto') {
    panel(6, 4, SW - 12, SH - 8);
    const L: Array<[string, string]> = IS_TOUCH ? [
      ['{r}JAK GRAĆ?{n}  (How to play)', 'n'],
      ['Move: D-pad   Run: hold B while moving', 'n'],
      ['Talk / next: A (or tap the screen)', 'n'],
      ['Menu: START', 'n'],
      ['When asked something, {b}TAP{n} the answer box,', 'n'],
      ['TYPE your answer in Polish, press Enter.', 'n'],
      ['Polish letters: buttons under the screen', 'n'],
      ['(or hold a key on your keyboard: a → ą)', 'n'],
      ['Stuck? Type {g}?{n} for a hint.', 'n'],
      ['Battle: right answer = attack!', 'n'],
      ['"pączek" = heal   "uciekaj" = run away', 'n'],
    ] : [
      ['{r}JAK GRAĆ?{n}  (How to play)', 'n'],
      ['Move: arrows/WASD   Run: hold Shift', 'n'],
      ['Talk / next: Z, Enter or Space', 'n'],
      ['Menu: Tab   Music on/off: M', 'n'],
      ['When asked something, {b}TYPE{n} your answer', 'n'],
      ['in Polish and press Enter.', 'n'],
      ['Polish letters: buttons under the screen', 'n'],
      ['or {b}Alt{n}+a c e l n o s z x = ą ć ę ł ń ó ś ż ź', 'n'],
      ['Stuck? Type {g}?{n} for a hint.', 'n'],
      ['Battle: right answer = attack!', 'n'],
      ['"pączek" = heal   "uciekaj" = run away', 'n'],
    ];
    L.forEach(([t, c], i) => drawText(ctx, t, 14, (11 + i * 12.4) | 0, c));
    drawText(ctx, '▼', SW - 22, SH - 16 + (Math.floor(GAME.frame / 15) % 2), 'r');
    return;
  }
  if (s.type === 'dex') {
    panel(2, 2, SW - 4, 16); drawText(ctx, s.page === 0 ? '{r}SŁOWNIK{n}  ◄ Słowostwory ►' : '{r}SŁOWNIK{n}  ◄ Słówka ►', 8, 6, 'n');
    if (s.page === 0) {
      panel(2, 20, 96, SH - 22);
      SPECIES_ORDER.forEach((sp, i) => {
        const y = 26 + i * 14; const seen = GAME.seen[sp] || GAME.caught[sp];
        if (i === s.idx) drawText(ctx, '►', 7, y, 'r');
        drawText(ctx, seen ? SPECIES[sp].nom : '???', 16, y, 'n');
        if (GAME.caught[sp]) drawText(ctx, '★', 86, y, 'y');
      });
      panel(100, 20, SW - 102, SH - 22);
      const sp = SPECIES_ORDER[s.idx]; const seen = GAME.seen[sp] || GAME.caught[sp];
      if (seen) {
        ctx.drawImage(creatureSprite(sp, false, Math.floor(GAME.frame / (sp === 'kolorek' ? 20 : 30)) % (sp === 'kolorek' ? 8 : 2)), 140, 24);
        const lines = wrapText(SPECIES[sp].desc, SW - 116); lines.forEach((l, i) => drawText(ctx, l, 108, 84 + i * 12, 'n'));
        if (GAME.opts.hints) wrapText(SPECIES[sp].descEn, SW - 116).forEach((l, i) => drawText(ctx, l, 108, 84 + lines.length * 12 + i * 12, 'h', { shadow: false }));
        drawText(ctx, GAME.caught[sp] ? 'Złapany ★' : 'Widziany', 108, 140, GAME.caught[sp] ? 'g' : 'h');
      } else { drawText(ctx, '???', 158, 60, 'h'); drawText(ctx, 'Nie widziano.', 108, 90, 'h'); }
      const cnt = SPECIES_ORDER.filter(x => GAME.caught[x]).length; drawText(ctx, `${cnt}/9`, SW - 28, 6, 'b');
    } else {
      const list = vocabList(); const rows = 10;
      if (s.idx < s.scroll) s.scroll = s.idx; if (s.idx >= s.scroll + rows) s.scroll = s.idx - rows + 1;
      panel(2, 20, SW - 4, SH - 22);
      for (let i = 0; i < rows; i++) {
        const k = s.scroll + i; const it = list[k]; if (!it) break; const y = (25 + i * 13.2) | 0;
        if (k === s.idx) drawText(ctx, '►', 6, y, 'r');
        const st = stars(it.id); drawText(ctx, '★'.repeat(st) + '·'.repeat(3 - st), 14, y, st === 3 ? 'y' : 'h', { shadow: false });
        let pl = it.pl; while (measure(pl) > 150 && pl.length) pl = pl.slice(0, -1); if (pl !== it.pl) pl += '…';
        drawText(ctx, pl, 40, y, 'n');
      }
      const it = list[s.idx];
      if (it) { let en = it.en; while (measure(en) > SW - 60) en = en.slice(0, -1); drawText(ctx, en, SW - 8 - measure(en), SH - 12, 'h', { shadow: false }); }
      const mastered = list.filter(x => stars(x.id) === 3).length;
      drawText(ctx, `★${mastered}/${list.length}`, SW - 8 - measure(`★${mastered}/${list.length}`), 6, 'b');
    }
    return;
  }
  if (s.type === 'team') {
    panel(2, 2, SW - 4, 16); drawText(ctx, '{r}DRUŻYNA{n}  (A = make lead)', 8, 6, 'n');
    GAME.team.forEach((c: any, i: number) => {
      const y = 20 + i * 23; panel(4, y, SW - 8, 22);
      if (i === s.idx) drawText(ctx, '►', 8, y + 7, 'r');
      ctx.drawImage(creatureSprite(c.sp, false, c.sp === 'kolorek' ? Math.floor(GAME.frame / 20) % 8 : 0), 0, 0, 56, 56, 16, y + 1, 20, 20);
      drawText(ctx, cname(c), 42, y + 4, 'n'); drawText(ctx, 'Poz.' + c.level, 42, y + 13, 'h', { shadow: false });
      drawHPBar(130, y + 6, 70, c.hp, c.maxHp); const t = c.hp + '/' + c.maxHp; drawText(ctx, t, SW - 12 - measure(t), y + 12, 'n', { shadow: false });
      if (i === 0) drawText(ctx, '♥', SW - 18, y + 3, 'r', { shadow: false });
    });
    return;
  }
  if (s.type === 'bag') {
    panel(2, 2, SW - 4, 16); drawText(ctx, '{r}PLECAK{n}', 8, 6, 'n');
    const items = bagItems(); panel(2, 20, SW - 4, SH - 22);
    items.forEach((it, i) => { const y = 28 + i * 16; if (i === s.idx) drawText(ctx, '►', 8, y, 'r'); drawText(ctx, it.label, 18, y, 'n'); });
    const it = items[s.idx]; if (it) wrapText(it.en, SW - 24).forEach((l, i) => drawText(ctx, l, 12, SH - 30 + i * 12, 'h', { shadow: false }));
    for (let i = 0; i < 5; i++) {
      const sx = SW - 104 + i * 19, sy = 26;
      R(ctx, sx, sy, 16, 16, i < GAME.stickers.length ? ['#f0c030', '#e05050', '#50a0e0', '#60c060', '#c070d0'][i] : '#d8dce4');
      if (i < GAME.stickers.length) drawText(ctx, '★', sx + 5, sy + 5, 'w', { shadow: false });
    }
    return;
  }
  if (s.type === 'opts') {
    panel(2, 2, SW - 4, 16); drawText(ctx, '{r}OPCJE{n}', 8, 6, 'n'); panel(2, 20, SW - 4, SH - 22);
    const o = GAME.opts; const on = (b: boolean) => b ? 'WŁ.' : 'WYŁ.';
    const L: Array<[string, string]> = [
      ['Tłumaczenie: ' + on(o.hints), 'English hints under Polish text'],
      ['Muzyka: ' + on(o.music),      'Background music (or press M)'],
      ['Dźwięki: ' + on(o.sfx),       'Sound effects'],
      ['Szybkość tekstu: ' + ['WOLNA', 'ŚREDNIA', 'SZYBKA', 'BŁYSKAWICZNA'][o.speed], 'Text speed'],
    ];
    L.forEach(([t, _e], i) => { const y = 30 + i * 18; if (i === s.idx) drawText(ctx, '►', 8, y, 'r'); drawText(ctx, t, 18, y, 'n'); });
    drawText(ctx, L[s.idx][1], 12, SH - 16, 'h', { shadow: false });
  }
}

// ---------- start menu ----------
let startIdx = 0;
export async function startMenu() {
  while (true) {
    const opts = [
      { label: 'SŁOWNIK', value: 'dex' }, { label: 'DRUŻYNA', value: 'team' }, { label: 'PLECAK', value: 'bag' },
      { label: 'ZAPISZ', value: 'save' }, { label: 'OPCJE', value: 'opts' }, { label: 'ZAMKNIJ', value: null },
    ];
    const v = await menu(opts, { idx: startIdx });
    startIdx = Math.max(0, opts.findIndex(o => o.value === v));
    if (!v) return;
    if (v === 'save') { saveGame(); SND.sfx('save'); await say(null, 'Zapisano grę!', 'Game saved!'); return; }
    if (v === 'team' && !GAME.team.length) { await say(null, 'Nie masz jeszcze Słowostworów.', "You don't have any Word-creatures yet."); continue; }
    await screen(v);
  }
}

// ---------- title ----------
let titleBg: HTMLCanvasElement | null = null;
function drawTitle() {
  if (!titleBg) {
    const m = MAPS.town; m.h = m.grid.length; m.w = m.grid[0].length;
    titleBg = renderMap(m, 0);
  }
  const ox = (GAME.frame * 0.25) % (titleBg.width - SW);
  ctx.drawImage(titleBg, -ox, -150);
  ctx.fillStyle = 'rgba(20,24,60,0.55)'; ctx.fillRect(0, 0, SW, SH);
  const t = 'SŁOWOSTWORY'; const sc = 2; const w = measure(t) * sc; const x = (SW - w) / 2 | 0, y = 22;
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2], [2, -2], [-2, 2], [0, 4], [2, 4], [-2, 4]]) {
    drawText(ctx, t, x + dx, y + dy, 'k', { scale: sc, shadow: false, color: '#283060' });
  }
  drawText(ctx, t, x, y, 'y', { scale: sc, shadow: false, color: '#f8d838' });
  R(ctx, x, y + 15, w, 2, '#e05040');
  const sub = 'POLSKA PRZYGODA'; drawText(ctx, sub, (SW - measure(sub)) / 2 | 0, y + 26, 'w');
  const sps = ['pierozek', 'kolorek', 'kropelka', 'dzionek', 'listek', 'slowko', 'cyferka'];
  sps.forEach((sp, i) => {
    const bx = ((i * 44 + GAME.frame * 0.6) % (SW + 60)) - 50;
    const by = 82 + Math.round(Math.abs(Math.sin((GAME.frame + i * 20) / 12)) * -6);
    ctx.drawImage(creatureSprite(sp, false, sp === 'kolorek' ? Math.floor(GAME.frame / 20) % 8 : Math.floor(GAME.frame / 30) % 2), bx, by, 40, 40);
  });
  if (!UI.menu && Math.floor(GAME.frame / 30) % 2 === 0) {
    const s = IS_TOUCH ? 'Dotknij ekranu' : 'Naciśnij Enter';
    drawText(ctx, s, (SW - measure(s)) / 2 | 0, 132, 'w');
  }
  drawText(ctx, 'nauka polskiego', 4, SH - 10, 'h', { shadow: false });
}

// ---------- credits ----------
const CRED: { y: number; lines: Array<[string, string]> } = { y: 0, lines: [] };

async function credits() {
  SND.music('town');
  CRED.lines = [
    ['{y}GRATULACJE!', 'Congratulations!'],
    ['Masz Odznakę Tygodnia!', 'You have the Badge of the Week!'],
    ['', ''],
    [`Poprawne odpowiedzi: ${GAME.correct}`, 'Correct answers'],
    [`Słowostwory w drużynie: ${GAME.team.length}`, 'Word-creatures on your team'],
    [`Złapane gatunki: ${SPECIES_ORDER.filter(x => GAME.caught[x]).length}/9`, 'Species caught'],
    ['', ''],
    ['Słowa z lekcji:', 'Words from your lessons:'],
    ['dni tygodnia, kolory, liczby,', 'days, colors, numbers,'],
    ['zwroty i zdania.', 'phrases and sentences.'],
    ['', ''],
    ['Dziękuję za grę!', 'Thanks for playing!'],
    ['Do zobaczenia!', 'See you!'],
    ['', ''],
    ['{r}KONIEC?', 'THE END?'],
  ];
  GAME.mode = 'credits'; CRED.y = SH + 10;
  const total = CRED.lines.length * 24 + SH;
  for (let i = 0; i < total * 2; i++) {
    CRED.y -= 0.5; await wait(1);
    if (held.a) CRED.y -= 1.5;
    if (CRED.y < -CRED.lines.length * 24 + 40) break;
  }
  await narr('Keep exploring! Rematch Ola, do homework with Mrs. Anatola, and fill your Słownik.');
  GAME.mode = 'world'; SND.music(GAME.map.music);
}

function drawCredits() {
  R(ctx, 0, 0, SW, SH, '#101830');
  for (let i = 0; i < 40; i++) { const sx = (i * 53 + GAME.frame * 0.2 * (1 + i % 3)) % SW, sy = (i * 37) % SH; P(ctx, sx | 0, sy, '#506090'); }
  CRED.lines.forEach(([pl, en], i) => {
    const y = CRED.y + i * 24; if (y < -20 || y > SH) return; const plain = stripTags(pl);
    drawText(ctx, pl, (SW - measure(plain)) / 2 | 0, y | 0, 'w');
    if (en && GAME.opts.hints) drawText(ctx, en, (SW - measure(en)) / 2 | 0, (y + 11) | 0, 'h', { shadow: false });
  });
  ctx.drawImage(creatureSprite(lead() ? lead().sp : 'pierozek', false, Math.floor(GAME.frame / 30) % 2), SW - 60, SH - 58);
}

function drawWipe() {
  const n = 10;
  for (let i = 0; i < n; i++) {
    const k = Math.max(0, Math.min(1, GAME.wipe * 1.6 - i * 0.06));
    const w = Math.ceil(k * SW);
    ctx.fillStyle = '#101018';
    if (i % 2) ctx.fillRect(SW - w, i * 16, w, 16);
    else ctx.fillRect(0, i * 16, w, 16);
  }
}

// ---------- main loop ----------
function update() {
  GAME.frame++;
  pumpWaits();
  pumpBtnWaiters();
  tickWorld();
  if (UI.menu) updateMenu();
  else if (UI.screen) updateScreen();
  else if (UI.box) updateBox();
  if (GAME.mode === 'world' && GAME.map && !UI.screen) { updatePlayer(); updateNPCs(); }
  pressed.clear();
}

function draw() {
  ctx.save();
  if (GAME.mode === 'title') drawTitle();
  else if (GAME.mode === 'battle') drawBattle();
  else if (GAME.mode === 'credits') drawCredits();
  else if (GAME.mode === 'world' && GAME.map) drawWorld();
  else R(ctx, 0, 0, SW, SH, '#000');
  drawScreen(); drawBox(); drawInput(); drawMenu(); drawToast();
  if (GAME.wipe > 0) drawWipe();
  if (GAME.fade > 0) { ctx.fillStyle = `rgba(8,8,16,${GAME.fade})`; ctx.fillRect(0, 0, SW, SH); }
  if (GAME.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, GAME.flash)})`; ctx.fillRect(0, 0, SW, SH); GAME.flash = Math.max(0, GAME.flash - 0.06); }
  ctx.restore();
}

let lastT = performance.now(), acc = 0;
function loop(t: number) {
  acc += Math.min(100, t - lastT); lastT = t;
  let n = 0; while (acc >= 1000 / 60 && n < 5) { update(); acc -= 1000 / 60; n++; }
  draw(); requestAnimationFrame(loop);
}

export async function boot() {
  bootEngine();
  initMusic();
  wireStory({ battle, makeCreature, startMenu, saveGame, record, credits });
  setStartMenu(startMenu);
  setSaveGame(saveGame);
  setBattleSaveGame(saveGame);
  for (const id in MAPS) { const m = MAPS[id]; m.h = m.grid.length; m.w = m.grid[0].length; }
  requestAnimationFrame(loop);
  while (true) {
    GAME.mode = 'title'; GAME.fade = 0;
    await waitA();
    SND.init(); SND.sfx('title'); SND.music('town');
    const has = hasSave();
    let v: any = 'new';
    if (has) v = await menu([{ label: 'KONTYNUUJ', value: 'cont' }, { label: 'NOWA GRA', value: 'new' }], { x: 75, y: 104, w: 92, cancel: true });
    if (!v) continue;
    if (v === 'new' && has) {
      const ok = await menu([{ label: 'TAK', value: true }, { label: 'NIE', value: false }], { x: 75, y: 94, w: 92, title: 'NOWA GRA?' });
      if (!ok) continue;
    }
    await fadeTo(1, 15);
    if (v === 'cont' && loadGame()) {
      SND.setMusic(GAME.opts.music); SND.sfxOn = GAME.opts.sfx;
      GAME.mode = 'world'; loadMap(GAME.mapId); await fadeTo(0, 15);
      toast(`Witaj z powrotem, ${GAME.name}!`);
      break;
    }
    Object.assign(GAME, {
      flags: {}, team: [], items: { paczek: 3, pierogi: 0 }, coins: 50,
      stickers: [], badge: false, name: 'Leo', seen: {}, caught: {}, stats: {},
      correct: 0, answered: 0,
    });
    GAME.mode = 'blank'; GAME.fade = 0;
    await screen('howto');
    GAME.fade = 1; GAME.mode = 'world'; loadMap('home');
    Object.assign(GAME.player, { x: 1, y: 3, dir: 'right', mx: 0, my: 0, moving: false });
    await fadeTo(0, 25);
    runScript(introScene);
    break;
  }

  // Debug export, matching the original.
  window.__G = {
    GAME, BT, MAPS, NPCS: () => NPCS, runScript, loadMap, battle, makeCreature,
    UI, checkAnswer, warp, creatureSprite, iconSprite, charSprite, NPCDEF, wildEncounter,
  };
}
