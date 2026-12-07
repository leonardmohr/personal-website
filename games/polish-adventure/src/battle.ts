// Battle system: typing Polish is attacking.
import { SND } from './audio';
import { R, shade, creatureSprite, charSprite } from './graphics';
import { SPECIES, G, UP, deckFor, materialize } from '../../shared/src/content';
import { norm, checkAnswer, hintFor } from '../../shared/src/answer-check';
import { GAME, BT, UI } from './state';
import { ctx, panel, say, typeInput, wait, narr } from './engine';
import { drawText, measure, LINE_H } from '../../shared/src/font';
import { fadeTo, loadMap } from './world';
import { askYesNo } from './story';

export function hpFor(sp: string, lv: number): number { return 16 + lv * 4 + (sp === 'smok' ? 12 : 0) + (sp === 'bananek' ? 2 : 0); }
export function atkFor(lv: number): number { return 8 + lv * 2; }
export function edmgFor(lv: number): number { return Math.round(5 + lv * 1.7); }
export function xpNeed(lv: number): number { return lv * 20; }
export function makeCreature(sp: string, lv: number): any { const c: any = { sp, level: lv, xp: 0 }; c.maxHp = hpFor(sp, lv); c.hp = c.maxHp; return c; }
export function cname(c: any): string { return UP(SPECIES[c.sp].nom); }
export function cvoc(c: any): string { return UP(SPECIES[c.sp].voc); }

function resetBT() {
  Object.assign(BT, {
    enemy: null, me: null, eX: 0, mX: 0, eY: 0, mY: 0, eHide: false, mHide: false,
    eFlash: 0, mFlash: 0, eShake: 0, mShake: 0,
    trainer: null, tX: 200, showTrainer: false, asking: null, combo: 0, fx: [],
    eHpShown: 0, mHpShown: 0, bg: 0, wild: false, flame: 0,
  });
}
resetBT();

function lead() { return GAME.team.find((c: any) => c.hp > 0); }

function pickQuestion(deckName: string): any {
  const deck = deckFor(deckName);
  BT.recent = BT.recent || [];
  let best: any = null, bestW = -1;
  for (let tries = 0; tries < 12; tries++) {
    const qq = deck[Math.floor(Math.random() * deck.length)];
    if (BT.recent.includes(qq.id!) && tries < 10) continue;
    const st = GAME.stats[qq.id!] || { c: 0, w: 0 };
    const w = (1 + st.w * 1.5) / (1 + st.c * 0.35) + Math.random() * 0.8;
    if (w > bestW) { bestW = w; best = qq; }
  }
  BT.recent.push(best.id); if (BT.recent.length > 6) BT.recent.shift();
  return materialize(best);
}

let saveGameFn: (silent?: boolean) => void = () => {};
export function setBattleSaveGame(fn: (silent?: boolean) => void) { saveGameFn = fn; }

export function record(qid: string, ok: boolean) {
  const s = GAME.stats[qid] || (GAME.stats[qid] = { c: 0, w: 0 });
  if (ok) s.c++; else s.w++;
  GAME.answered++; if (ok) GAME.correct++;
}

async function animHP(who: 'e' | 'm') {
  for (let i = 0; i < 40; i++) {
    const c = who === 'e' ? BT.enemy : BT.me; const key = who === 'e' ? 'eHpShown' : 'mHpShown';
    const d = c.hp - BT[key]; if (Math.abs(d) < 0.5) { BT[key] = c.hp; break; }
    BT[key] += Math.sign(d) * Math.max(0.5, Math.abs(d) / 8); await wait(1);
  }
}

async function bsay(pl: string | null, en: string | null, o: any = {}) { await say(null, pl, en, o); }

async function battleTransition() {
  SND.music(null);
  SND.sfx('encounter');
  for (let i = 0; i < 3; i++) { GAME.flash = 1; await wait(4); GAME.flash = 0; await wait(4); }
  for (let i = 0; i <= 24; i++) { GAME.wipe = i / 24; await wait(1); }
}

export async function battle(o: any): Promise<string> {
  if (!lead()) return 'lose';
  await battleTransition();
  resetBT();
  GAME.prevMode = 'world'; GAME.mode = 'battle'; GAME.wipe = 0;
  BT.wild = !o.trainer; BT.trainer = o.trainer || null; BT.bg = o.boss ? 1 : 0;
  SND.music(o.boss ? 'boss' : 'battle');
  const foes = o.team; let fi = 0;
  BT.enemy = foes[0]; BT.me = lead(); BT.eHpShown = BT.enemy.hp; BT.mHpShown = BT.me.hp;
  GAME.seen[BT.enemy.sp] = true;
  BT.eX = -150; BT.mX = 150; BT.eHide = !!o.trainer; BT.showTrainer = !!o.trainer; BT.tX = o.trainer ? -150 : 0;
  for (let i = 0; i <= 30; i++) { const k = 1 - Math.pow(1 - i / 30, 2); if (o.trainer) BT.tX = -150 + 150 * k; else BT.eX = -150 + 150 * k; BT.mX = 150 - 150 * k; await wait(1); }
  BT.mHide = true; BT.mX = 0;
  if (o.trainer) {
    await bsay(`${UP(o.trainer.name)} chce walczyć!`, `${UP(o.trainer.name)} wants to battle!`);
    for (const [pl, en] of (o.trainer.intro || [])) await say(UP(o.trainer.name), pl, en);
    for (let i = 0; i <= 20; i++) { BT.tX = i * 8; await wait(1); } BT.showTrainer = false; BT.eX = 0;
    await sendOut('e', `${UP(o.trainer.name)}: Naprzód, ${cvoc(BT.enemy)}!`, `${UP(o.trainer.name)}: Go, ${cname(BT.enemy)}!`);
  } else {
    BT.eHide = false; SND.sfx('cry', BT.enemy.sp);
    const g = SPECIES[BT.enemy.sp].g;
    await bsay(`${G.appear[g]} ${cname(BT.enemy)}!`, `A wild ${cname(BT.enemy)} appeared!`);
  }
  await sendOut('m', `Naprzód, ${cvoc(BT.me)}!`, `Go, ${cname(BT.me)}!`);
  while (true) {
    const deck = SPECIES[BT.enemy.sp].deck || 'mix';
    const qq = pickQuestion(o.deck || deck);
    const r = await battleAsk(qq);
    if (r.cmd === 'run') {
      if (o.trainer) { await bsay('Nie uciekniesz! To walka z trenerem!', "You can't run from a trainer battle!"); continue; }
      SND.sfx('run'); await bsay('Udało się uciec!', 'Got away safely!'); await endBattle(); return 'run';
    }
    if (r.cmd === 'item') {
      const it = r.item; const me = BT.me;
      if (!GAME.items[it]) { await bsay(it === 'paczek' ? 'Nie masz pączków!' : 'Nie masz pierogów!', it === 'paczek' ? "You don't have any pączki!" : "You don't have any pierogi!"); continue; }
      GAME.items[it]--; SND.sfx('heal');
      const heal = it === 'paczek' ? 25 : me.maxHp; me.hp = Math.min(me.maxHp, me.hp + heal); await animHP('m');
      await bsay(it === 'paczek' ? 'Mniam! Pyszny pączek!' : 'Mniam! Pyszne pierogi!', `Yum! ${cname(me)} recovers HP.`);
      if (await enemyAttack()) { const res = await playerFainted(o); if (res) return res; }
      continue;
    }
    if (r.res === 'ok' || r.res === 'almost') {
      BT.combo++;
      const fast = r.time < (4000 + qq.answers[0].length * 180) && !r.hinted;
      const crit = r.res === 'ok' && (fast || (BT.combo >= 3 && Math.random() < 0.35));
      const mult = (r.res === 'almost' ? 0.5 : 1) * (crit ? 1.5 : 1) * (1 + Math.min(BT.combo - 1, 5) * 0.1);
      if (r.res === 'ok') {
        SND.sfx('correct');
        const praise = ['Dobrze!', 'Brawo!', 'Świetnie!', 'Super!', 'Doskonale!', 'Tak jest!'][Math.floor(Math.random() * 6)];
        await bsay(praise + (BT.combo >= 2 ? `  Kombo ×${BT.combo}!` : ''), null, { auto: 40 });
      } else {
        SND.sfx('almost');
        await bsay(`Prawie! Pisze się: „${r.diff || norm(r.ans)}”.`, `Almost! Watch the spelling.`);
      }
      const sp = SPECIES[BT.me.sp];
      await bsay(`${cname(BT.me)} atakuje! ${sp.move}!`, null, { auto: 30 });
      await attackAnim('m', crit);
      const dmg = Math.round(atkFor(BT.me.level) * mult * (0.9 + Math.random() * 0.2));
      BT.enemy.hp = Math.max(0, BT.enemy.hp - dmg); await animHP('e');
      if (crit) await bsay('Trafienie krytyczne!', 'A critical hit!', { auto: 45 });
      if (BT.enemy.hp <= 0) {
        SND.sfx('faint');
        for (let i = 0; i < 20; i++) { BT.eY += 3; await wait(1); } BT.eHide = true; BT.eY = 0;
        const g = SPECIES[BT.enemy.sp].g;
        await bsay(`${BT.wild ? G.wild[g] + ' ' : ''}${cname(BT.enemy)} ${G.faint[g]}!`, `${BT.wild ? 'The wild ' : ''}${cname(BT.enemy)} fainted!`);
        await gainXP(BT.enemy);
        fi++;
        if (o.trainer && fi < foes.length) {
          BT.enemy = foes[fi]; BT.eHpShown = BT.enemy.hp; GAME.seen[BT.enemy.sp] = true;
          await sendOut('e', `${UP(o.trainer.name)}: Naprzód, ${cvoc(BT.enemy)}!`, `${UP(o.trainer.name)}: Go, ${cname(BT.enemy)}!`);
          continue;
        }
        SND.music(null); SND.sfx('victory');
        if (o.trainer) {
          BT.showTrainer = true; BT.tX = 160;
          for (let i = 0; i <= 20; i++) { BT.tX = 160 - i * 8; await wait(1); }
          await bsay('Zwycięstwo!', 'You won!');
          for (const [pl, en] of (o.trainer.lose || [])) await say(UP(o.trainer.name), pl, en);
          const money = o.reward || foes[foes.length - 1].level * 10;
          GAME.coins += money; SND.sfx('coin'); await bsay(`Dostajesz ${money} zł!`, `You got ${money} zł!`);
        } else {
          const money = BT.enemy.level * 3 + 2; GAME.coins += money; SND.sfx('coin');
          await bsay(`Zwycięstwo! Dostajesz ${money} zł!`, `Victory! You got ${money} zł!`);
          GAME.caught[BT.enemy.sp] = GAME.caught[BT.enemy.sp] || false;
          if (GAME.team.length < 6) {
            BT.eHide = false; BT.eFlash = 0; SND.sfx('cry', BT.enemy.sp);
            const yes = await askYesNo(null, `${cname(BT.enemy)} chce do ciebie dołączyć! Zgadzasz się?`, `${cname(BT.enemy)} wants to join you! Do you agree? (tak / nie)`);
            if (yes) {
              const c = makeCreature(BT.enemy.sp, BT.enemy.level);
              c.hp = Math.ceil(c.maxHp / 2);
              GAME.team.push(c); GAME.caught[c.sp] = true; SND.sfx('item');
              await bsay(`Witaj w drużynie, ${cvoc(c)}!`, `Welcome to the team, ${cname(c)}!`);
            } else await bsay('Dobrze. Do widzenia!', 'Okay. Goodbye!');
          }
        }
        await endBattle(); return 'win';
      }
      continue;
    }
    BT.combo = 0; SND.sfx('wrong');
    if (r.special) await bsay(r.special[0], r.special[1]);
    const shown = qq.example ? `Na przykład: „${qq.example}”.` : `Poprawna odpowiedź: „${qq.answers[0]}”.`;
    await bsay(`Niestety nie! ${shown}`, qq.example ? 'Not quite! Here is an example answer.' : 'Not quite! That was the correct answer.');
    if (await enemyAttack()) { const res = await playerFainted(o); if (res) return res; }
  }
}

async function sendOut(who: 'e' | 'm', pl: string, en: string) {
  if (who === 'e') {
    BT.eHide = false; BT.eX = 0;
    for (let i = 0; i < 8; i++) { BT.eFlash = i % 2; await wait(2); } BT.eFlash = 0;
    SND.sfx('cry', BT.enemy.sp); BT.eHpShown = BT.enemy.hp; await bsay(pl, en);
  } else {
    BT.mHide = false; BT.mX = 0; SND.sfx('ball');
    for (let i = 0; i < 8; i++) { BT.mFlash = i % 2; await wait(2); } BT.mFlash = 0;
    SND.sfx('cry', BT.me.sp); BT.mHpShown = BT.me.hp; await bsay(pl, en, { auto: 50 });
  }
}

async function attackAnim(who: 'e' | 'm', crit: boolean) {
  const dir = who === 'm' ? 1 : -1; const key = who === 'm' ? 'mX' : 'eX';
  for (let i = 0; i < 6; i++) { BT[key] += dir * 2; await wait(1); }
  if (who === 'e' && BT.enemy.sp === 'smok') BT.flame = 12;
  SND.sfx(crit ? 'crit' : (who === 'm' ? 'hit' : 'hurt'));
  const tgt = who === 'm' ? 'e' : 'm';
  for (let i = 0; i < 6; i++) { BT[key] -= dir * 2; await wait(1); }
  BT.fx.push({ tgt, t: 0, crit });
  GAME.shake = crit ? 8 : 4;
  for (let i = 0; i < 12; i++) { BT[tgt + 'Flash'] = (i % 4 < 2) ? 1 : 0; BT[tgt + 'Shake'] = (i % 2 ? 2 : -2); await wait(2); }
  BT[tgt + 'Flash'] = 0; BT[tgt + 'Shake'] = 0;
}

async function enemyAttack(): Promise<boolean> {
  const e = BT.enemy, g = SPECIES[e.sp].g;
  await bsay(`${BT.wild ? G.wild[g] + ' ' : ''}${cname(e)} atakuje! ${SPECIES[e.sp].move}!`, `${BT.wild ? 'The wild ' : ''}${cname(e)} attacks! ${SPECIES[e.sp].moveEn}!`, { auto: 45 });
  await attackAnim('e', false);
  const dmg = Math.round(edmgFor(e.level) * (0.85 + Math.random() * 0.3));
  BT.me.hp = Math.max(0, BT.me.hp - dmg); await animHP('m');
  return BT.me.hp <= 0;
}

async function playerFainted(o: any): Promise<string | null> {
  SND.sfx('faint'); for (let i = 0; i < 20; i++) { BT.mY += 3; await wait(1); } BT.mHide = true; BT.mY = 0;
  const g = SPECIES[BT.me.sp].g; await bsay(`${cname(BT.me)} ${G.faint[g]}!`, `${cname(BT.me)} fainted!`);
  const next = lead();
  if (next) { BT.me = next; BT.combo = 0; await sendOut('m', `Naprzód, ${cvoc(next)}!`, `Go, ${cname(next)}!`); return null; }
  await bsay('Wszystkie twoje Słowostwory zemdlały...', 'All your Word-creatures fainted...');
  if (o.trainer) for (const [pl, en] of (o.trainer.win || [])) await say(UP(o.trainer.name), pl, en);
  await fadeTo(1, 20); GAME.mode = 'world'; SND.music(null);
  loadMap('babcia'); const p = GAME.player; p.x = 4; p.y = 4; p.dir = 'up';
  for (const c of GAME.team) c.hp = c.maxHp;
  await fadeTo(0, 20);
  await say('BABCIA', 'Ojej! Wszystko w porządku?', 'Oh dear! Are you all right?');
  await say('BABCIA', 'Zjedz pierogi, kochanie!', 'Eat some pierogi, sweetheart!');
  SND.sfx('heal');
  await narr('Your team was fully healed.');
  saveGameFn(true);
  return 'lose';
}

async function gainXP(foe: any) {
  const gain = foe.level * 8 + 6;
  const me = BT.me; me.xp += gain;
  await bsay(`${cname(me)}: +${gain} PD`, `${cname(me)} gained ${gain} XP!`, { auto: 40 });
  while (me.xp >= xpNeed(me.level)) {
    me.xp -= xpNeed(me.level); me.level++;
    const old = me.maxHp; me.maxHp = hpFor(me.sp, me.level); me.hp += me.maxHp - old; BT.mHpShown = me.hp;
    SND.sfx('levelup'); BT.fx.push({ tgt: 'm', t: 0, lvl: true });
    await bsay(`${cname(me)} osiąga poziom ${me.level}!`, `${cname(me)} grew to level ${me.level}!`);
  }
}

async function endBattle() {
  await fadeTo(1, 15); GAME.mode = 'world'; resetBT(); SND.music(GAME.map.music);
  await fadeTo(0, 15); saveGameFn(true);
}

function boxGeom() { const lines = GAME.mode === 'battle' ? 4 : 3; const h = lines * LINE_H + 9; return { x: 2, y: 160 - h - 2, w: 240 - 4, h, lines }; }

function battleAsk(qq: any): Promise<any> {
  return new Promise(async res => {
    BT.asking = { q: qq, hinted: false, hintText: null }; window.__lastAns = [qq.answers[0]];
    const t0 = performance.now(); let hinted = false;
    while (true) {
      const v = await typeInput({ inBattle: true });
      const n = norm(v);
      if (n === '?' || (n === '' && v.includes('?'))) { hinted = true; BT.asking.hinted = true; BT.asking.hintText = hintFor(qq.example || qq.answers[0]); SND.sfx('select'); continue; }
      if (!n) continue;
      if (/^(uciekaj|uciekam|ucieczka)$/.test(n))     { BT.asking = null; res({ cmd: 'run' }); return; }
      if (/^(paczek|paczka|paczki)$/.test(n))         { BT.asking = null; res({ cmd: 'item', item: 'paczek' }); return; }
      if (/^(pierogi|pierog|pierogow)$/.test(n))      { BT.asking = null; res({ cmd: 'item', item: 'pierogi' }); return; }
      const r: any = checkAnswer(v, qq); r.time = performance.now() - t0; r.hinted = hinted;
      if (r.res === 'wrong' && qq.wcheck) {
        if (/^w wtorek/.test(n)) r.special = ['Przed słowem „wtorek” mówimy „we”: „we wtorek”.', 'Before "wtorek" we say "we": we wtorek.'];
        else if (/^w (sroda|środa|sobota|niedziela)$/.test(n)) r.special = ['Po słowie „w” zmienia się końcówka: w środę, w sobotę, w niedzielę.', 'After "w" the ending changes: w środę, w sobotę, w niedzielę.'];
      }
      record(qq.id, r.res === 'ok' || r.res === 'almost');
      BT.asking = null; res(r); return;
    }
  });
}

// ---------- battle drawing ----------
function drawHPBar(x: number, y: number, w: number, hp: number, max: number) {
  R(ctx, x - 1, y - 1, w + 2, 5, '#404858'); R(ctx, x, y, w, 3, '#e8e8e8');
  const f = Math.max(0, hp / max); const col = f > 0.5 ? '#58d068' : f > 0.2 ? '#f0c030' : '#f05038';
  R(ctx, x, y, Math.round(w * f), 3, col); R(ctx, x, y, Math.round(w * f), 1, shade(col, 1.35));
}

export function drawBattle() {
  const SW = 240, SH = 160;
  const sky = BT.bg ? ['#f0d8d0', '#f8e8e0'] : ['#e0f0d0', '#f0f8e8'];
  R(ctx, 0, 0, SW, SH, sky[0]); for (let y = 0; y < 100; y += 8) R(ctx, 0, y, SW, 4, sky[1]);
  const plat = (cx: number, cy: number, rx: number, ry: number) => {
    for (let y = -ry; y <= ry; y++) {
      const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry)));
      R(ctx, cx - w, cy + y, w * 2, 1, y < -ry * 0.3 ? (BT.bg ? '#e8c0a8' : '#c8e8a0') : (BT.bg ? '#c89878' : '#98c870'));
    }
    R(ctx, cx - rx + 6, cy + ry, rx * 2 - 12, 1, BT.bg ? '#a07858' : '#78a850');
  };
  plat(182, 56, 46, 9); plat(58, 90, 54, 10);
  const sh = GAME.shake > 0 ? (GAME.shake % 2 ? 1 : -1) : 0; if (GAME.shake > 0) GAME.shake--;
  if (BT.showTrainer && BT.trainer) { const img = charSprite(BT.trainer.def, 'down', 0); ctx.drawImage(img, 158 + BT.tX, 0, 48, 60); }
  if (BT.enemy && !BT.eHide && !BT.eFlash) {
    const f = BT.enemy.sp === 'kolorek' ? Math.floor(GAME.frame / 20) : (BT.flame > 0 ? 1 : Math.floor(GAME.frame / 30) % 2);
    if (BT.flame > 0) BT.flame--;
    const img = creatureSprite(BT.enemy.sp, false, BT.enemy.sp === 'kolorek' ? f % 8 : f);
    const bob = Math.floor(GAME.frame / 24) % 2;
    ctx.drawImage(img, 154 + BT.eX + BT.eShake + sh, 4 + BT.eY + bob);
  }
  if (BT.me && !BT.mHide && !BT.mFlash) {
    const img = creatureSprite(BT.me.sp, true, Math.floor(GAME.frame / 30) % 2);
    const bob = Math.floor(GAME.frame / 28) % 2;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, SW, 98); ctx.clip();
    ctx.drawImage(img, 0, 0, 56, 56, 26 + BT.mX + BT.mShake, 34 + BT.mY + bob, 64, 64);
    ctx.restore();
  }
  for (const f of BT.fx) {
    const [cx, cy] = f.tgt === 'e' ? [182, 32] : [58, 66]; f.t++;
    if (f.lvl) { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + f.t * 0.1; drawText(ctx, '★', cx + Math.cos(a) * (10 + f.t) - 3, cy + Math.sin(a) * (8 + f.t * 0.6) - 4, 'y'); } }
    else for (let i = 0; i < (f.crit ? 8 : 5); i++) { const a = i / (f.crit ? 8 : 5) * Math.PI * 2; const r = 4 + f.t * 1.6; drawText(ctx, '★', cx + Math.cos(a) * r - 3, cy + Math.sin(a) * r - 4, f.crit ? 'r' : 'y'); }
  }
  BT.fx = BT.fx.filter((f: any) => f.t < (f.lvl ? 40 : 14));
  if (BT.enemy && !BT.eHide) {
    panel(4, 6, 106, 30, 'battle'); const e = BT.enemy;
    drawText(ctx, cname(e), 10, 10, 'n'); const lv = 'Poz.' + e.level; drawText(ctx, lv, 104 - measure(lv), 10, 'n');
    if (GAME.caught[e.sp]) drawText(ctx, '♥', 10 + measure(cname(e)) + 4, 10, 'r', { shadow: false });
    drawText(ctx, 'HP', 12, 23, 'r', { shadow: false }); drawHPBar(26, 24, 76, BT.eHpShown, e.maxHp);
  }
  if (BT.me && !BT.mHide) {
    panel(128, 58, 108, 38, 'battle'); const m = BT.me;
    drawText(ctx, cname(m), 134, 62, 'n'); const lv = 'Poz.' + m.level; drawText(ctx, lv, 230 - measure(lv), 62, 'n');
    drawText(ctx, 'HP', 136, 75, 'r', { shadow: false }); drawHPBar(150, 76, 78, BT.mHpShown, m.maxHp);
    const hpT = Math.ceil(BT.mHpShown) + '/' + m.maxHp; drawText(ctx, hpT, 230 - measure(hpT), 82, 'n', { shadow: false });
    R(ctx, 134, 92, 96, 2, '#c8d0e0'); R(ctx, 134, 92, Math.round(96 * Math.min(1, m.xp / xpNeed(m.level))), 2, '#4898f0');
  }
  if (BT.asking && UI.input) {
    const g = boxGeom(); panel(g.x, g.y, g.w, g.h);
    const qq = BT.asking.q; const x = g.x + 8; let y = g.y + 6;
    drawText(ctx, qq.prompt, x, y, 'n');
    if (GAME.opts.hints && qq.promptEn && !qq.hint && measure(qq.prompt) + measure(qq.promptEn) + 10 < g.w - 14) drawText(ctx, '(' + qq.promptEn + ')', x + measure(qq.prompt) + 6, y, 'h', { shadow: false });
    y += LINE_H;
    if (qq.swatch) { R(ctx, x, y - 1, 22, 10, '#303040'); R(ctx, x + 1, y, 20, 8, qq.swatch); drawText(ctx, '?', x + 28, y, 'b'); }
    else if (qq.big) { drawText(ctx, qq.target, x, y, 'r'); }
    else drawText(ctx, qq.target.startsWith('Jaki') || qq.target.startsWith('Co ') || qq.target.startsWith('Któr') || qq.target.startsWith('Mówisz') ? qq.target : '„' + qq.target + '”', x, y, 'b');
    y += LINE_H;
    if (BT.asking.hintText) drawText(ctx, 'Podpowiedź: ' + BT.asking.hintText, x, y, 'g', { shadow: false });
    else if (GAME.opts.hints && qq.hint) drawText(ctx, '(' + qq.hint + ')', x, y, 'h', { shadow: false });
    else drawText(ctx, '? = podpowiedź', x, y, 'h', { shadow: false });
  }
}
