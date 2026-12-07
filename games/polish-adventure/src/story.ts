// Scenes, quests, NPCs, typed conversations, object-interaction table.
import { SND } from './audio';
import { iconSprite } from './graphics';
import {
  UP, SPECIES, DAYS, DAYS_EN, DAYS_LOC, DAYS_W, DAYS_ACC, NUMS, COLORS, OBJ_COLORS, SENTENCES,
  dayIdx, greetPL, greetEN, isEvening, cap, naklejkiAcc,
} from '../../shared/src/content';
import { norm, strip, hintFor, checkAnswer } from '../../shared/src/answer-check';
import { GAME, CANCEL } from './state';
import { say, narr, typeInput, closeBox, wait } from './engine';
import {
  NPCDEF, NPCS, MAPS, facePlayer, playerStep, npcStep, npcWalk, emote, rerenderMap, fadeTo,
  setTalkTable, setWildEncounter, setNpcListResolver, setStartMenu, setSaveGame,
} from './world';

// Late-bound references to battle & menus to break import cycles.
let battleFn: (o: any) => Promise<string> = async () => 'win';
let makeCreatureFn: (sp: string, lv: number) => any = () => ({});
let startMenuFn: () => any = () => {};
let saveGameFn: (silent?: boolean) => void = () => {};
let recordFn: (id: string, ok: boolean) => void = () => {};
let creditsFn: () => Promise<any> = async () => {};
export function wireStory(opts: {
  battle: (o: any) => Promise<string>;
  makeCreature: (sp: string, lv: number) => any;
  startMenu: () => any;
  saveGame: (silent?: boolean) => void;
  record: (id: string, ok: boolean) => void;
  credits: () => Promise<any>;
}) {
  battleFn = opts.battle; makeCreatureFn = opts.makeCreature; startMenuFn = opts.startMenu;
  saveGameFn = opts.saveGame; recordFn = opts.record; creditsFn = opts.credits;
  setStartMenu(startMenuFn);
  setSaveGame(saveGameFn);
}

const THANKS = ['Dziękuję', 'Dziękuję bardzo', 'Bardzo dziękuję'];

async function askRaw(speaker: string | null, pl: string | null, en: string | null, o: any = {}): Promise<string> {
  if (!speaker && !pl) speaker = '► ' + UP(GAME.name || 'TY');
  await say(speaker, pl, en, { keep: true, icon: o.icon, swatch: o.swatch });
  const v = await typeInput({ cancelable: o.cancelable !== false && !GAME.noCancel });
  closeBox();
  if (v === (CANCEL as any)) throw CANCEL;
  return v;
}

async function askLoop(speaker: string | null, pl: string | null, en: string | null, answers: string[], o: any = {}): Promise<any> {
  const qq: any = { answers, strict: o.strict ?? false };
  let tries = 0; window.__lastAns = answers;
  outer: while (true) {
    const v = await askRaw(speaker, pl, en, o);
    const n = norm(v);
    if (!n && v.includes('?')) { SND.sfx('select'); await say(speaker, `Podpowiedź: ${hintFor(o.example || answers[0])}`, 'Hint: the first letter of each word.'); continue; }
    if (!n) continue;
    if (o.special) for (const s of o.special) { if (s.re.test(n)) { SND.sfx('wrong'); await say(speaker, s.pl, s.en); tries++; continue outer; } }
    const r = checkAnswer(v, qq);
    if (o.id) recordFn(o.id, r.res !== 'wrong'); else { GAME.answered++; if (r.res !== 'wrong') GAME.correct++; }
    if (r.res === 'ok') { SND.sfx('correct'); return { ...r, input: v }; }
    if (r.res === 'almost') { SND.sfx('almost'); await say(speaker, `Prawie! Pisze się: „${r.diff}”.`, 'Almost! The red letters were off — Polish letters matter.'); return { ...r, input: v }; }
    tries++; SND.sfx('wrong');
    if (tries === 1) await say(speaker, 'Hmm... Spróbuj jeszcze raz!', 'Hmm... Try again! ' + (o.hintEn || '(Type ? for a hint.)'));
    else await say(speaker, `Poprawna odpowiedź: „${o.example || answers[0]}”. Napisz to!`, `The answer is "${o.example || answers[0]}". Type it!`);
  }
}

async function askYesNo(speaker: string | null, pl: string | null, en: string | null): Promise<boolean> {
  window.__lastAns = ['tak'];
  while (true) {
    const v = strip(norm(await askRaw(speaker, pl, en, { cancelable: false })));
    if (/^(tak|no tak|tak prosze|tak poprosze|oczywiscie|jasne|chetnie|tak chetnie)\b/.test(v)) { SND.sfx('select'); GAME.answered++; GAME.correct++; return true; }
    if (/^(nie|nie dziekuje)\b/.test(v))                                                      { SND.sfx('select'); GAME.answered++; GAME.correct++; return false; }
    SND.sfx('wrong'); await say(speaker, 'Nie rozumiem. Tak czy nie?', "I don't understand. Yes (tak) or no (nie)?");
  }
}

const sayThanks = () => askLoop(null, null, '(Say thank you!)', THANKS);

async function greet(speaker: string, pl: string, en: string) {
  const g = greetPL(); const other = isEvening() ? 'dzień dobry' : 'dobry wieczór';
  return askLoop(speaker, pl, en + ' (Greet back in Polish!)', [g, g + ' pani', g + ' panu', g + ' babciu', g + ' mamo'], {
    special: [{
      re: new RegExp('^' + other + '( |$)'),
      pl: isEvening() ? 'Hmm, jest wieczór! Mówimy: „Dobry wieczór”.' : 'Hmm, jest dzień! Mówimy: „Dzień dobry”.',
      en: isEvening() ? "It's evening (after 6 pm), so we say Dobry wieczór." : "It's daytime, so we say Dzień dobry.",
    }],
  });
}

async function giveSticker(id: string) {
  if (GAME.stickers.includes(id)) return;
  GAME.stickers.push(id); SND.sfx('sticker'); GAME.flash = 0.5;
  await narr(`★ You got a STICKER! (${GAME.stickers.length}/5)`);
  await say(null, `Masz teraz ${naklejkiAcc(GAME.stickers.length)}!`, `You now have ${GAME.stickers.length} sticker${GAME.stickers.length > 1 ? 's' : ''}!`);
  saveGameFn(true);
}

function heal() { for (const c of GAME.team) c.hp = c.maxHp; }

function dayAnswers(): string[] { const out: string[] = []; for (const d of [...DAYS, 'jutro', 'weekend']) out.push(`Mój ulubiony dzień to ${d}`, `Mój ulubiony dzień tygodnia to ${d}`, d, `to ${d}`); return out; }

// ---------- Scenes ----------
export async function introScene() {
  GAME.noCancel = true;
  const n = NPCS.find((x: any) => x.id === 'mama');
  if (n) { facePlayer(n); }
  await greet('MAMA', `${greetPL()}, śpiochu!` + (isEvening() ? ' Już wieczór!' : ''), `${greetEN()}, sleepyhead!` + (isEvening() ? " It's already evening!" : ''));
  await say('MAMA', isEvening() ? 'Kolacja jest gotowa! Smacznego!' : 'Śniadanie jest gotowe! Smacznego!', isEvening() ? 'Dinner is ready! Enjoy your meal!' : 'Breakfast is ready! Enjoy your meal!');
  const r = await askLoop(null, null, '(What do you say back? "Thank you!")', [...THANKS, 'Nawzajem', 'Dziękuję, nawzajem', 'Dziękuję mamo', 'Dziękuję, mamo']);
  if (strip(norm(r.input)).includes('nawzajem')) await say('MAMA', 'Ooo, „nawzajem”! Bardzo dobrze!', 'Ooh, "nawzajem" (likewise)! Very good!');
  SND.sfx('item'); await narr('*Mmm... You eat a delicious meal.*');
  await say('MAMA', 'Pani Anatola czeka na ciebie w szkole.', 'Mrs. Anatola is waiting for you at the school.');
  await say('MAMA', 'Szkoła jest na prawo. Idź!', 'The school is to the right (east). Go!');
  GAME.flags.intro = true; saveGameFn(true);
  await narr('Walk: arrow keys / WASD (hold Shift to run). Talk: Z or Enter. Menu: Tab.');
}

async function anatolaIntro(walk: boolean = true) {
  const p = GAME.player; GAME.busy = true; GAME.noCancel = true;
  if (walk) for (const d of ['up', 'up', 'up', 'right', 'up']) await playerStep(d);
  p.dir = 'up';
  const a0 = NPCS.find((n: any) => n.id === 'anatola'); if (a0) a0.dir = 'down';
  await greet('PANI ANATOLA', `${greetPL()}! Witaj w szkole!`, `${greetEN()}! Welcome to school!`);
  await say('PANI ANATOLA', 'Jestem pani Anatola.', "I'm Mrs. Anatola, your teacher.");
  const v = await askRaw('PANI ANATOLA', 'Jak masz na imię?', "What's your name? (Answer: Mam na imię ...)", { cancelable: false });
  let raw = v.trim(); const nn = strip(norm(raw));
  let usedPhrase = false;
  for (const pre of ['mam na imie ', 'nazywam sie ', 'jestem ', 'to ja ']) { if (nn.startsWith(pre)) { usedPhrase = true; raw = raw.trim().split(/\s+/).slice(pre.trim().split(' ').length).join(' '); break; } }
  raw = raw.replace(/[.,!?]/g, '').trim().slice(0, 10);
  GAME.name = raw ? cap(raw) : 'Leo';
  if (usedPhrase) await say('PANI ANATOLA', 'Brawo! Ładnie powiedziane!', 'Bravo! Nicely said!');
  await say('PANI ANATOLA', `${GAME.name}... Piękne imię! Miło mi!`, `${GAME.name}... A beautiful name! Nice to meet you!`);
  await say('PANI ANATOLA', 'Świat jest pełen Słowostworów!', 'The world is full of Słowostwory — Word-creatures!');
  await say('PANI ANATOLA', 'Słowostwory kochają język polski. Walczą słowami!', 'Word-creatures love the Polish language. They fight with words!');
  await say('PANI ANATOLA', 'Mam tu trzy Słowostwory: Pierożek, Kropelka i Listek.', 'I have three Word-creatures here: Pierożek (little dumpling), Kropelka (little drop) and Listek (little leaf).');
  const r = await askLoop('PANI ANATOLA', 'Kogo wybierasz?', 'Who do you choose? (Type a name: Pierożek, Kropelka or Listek)',
    ['Pierożek', 'Kropelka', 'Listek', 'Wybieram Pierożka', 'Wybieram Kropelkę', 'Wybieram Listka'], { cancelable: false });
  const s = strip(norm(r.input || r.ans)); const sp = s.includes('pieroz') ? 'pierozek' : s.includes('kropel') ? 'kropelka' : 'listek';
  await say('PANI ANATOLA', `${UP(SPECIES[sp].nom)}? Doskonały wybór!`, `${UP(SPECIES[sp].nom)}? An excellent choice!`);
  GAME.team.push(makeCreatureFn(sp, 5)); GAME.caught[sp] = true; GAME.seen[sp] = true; GAME.flags.starter = sp;
  rerenderMap(); SND.sfx('item'); SND.sfx('cry', sp);
  await narr(`You received ${UP(SPECIES[sp].nom)}!`);
  const a = NPCS.find((n: any) => n.id === 'anatola');
  const b: any = { id: 'bartek', x: 5, y: 8, dir: 'up', def: NPCDEF.bartek, prog: 0, moving: false, mx: 0, my: 0, anim: 0 };
  NPCS.push(b); SND.sfx('door'); await wait(10);
  await npcWalk(b, ['up', 'up', 'up'], 2); await npcStep(b, 'right', 2); b.dir = 'up';
  p.dir = 'down'; emote(b, '!', 30); await wait(30);
  await say('BARTEK', 'Hej! Jestem Bartek.', "Hey! I'm Bartek.");
  await say('BARTEK', 'Mój tata kupił mi wszystko! Nawet Słowostwora!', 'My dad bought me everything! Even a Word-creature!');
  await narr('(Bartek is a "bananowe dziecko" — Polish slang for a spoiled rich kid!)');
  await say('BARTEK', 'Walczymy!', "Let's battle!");
  const res = await battleFn({ team: [makeCreatureFn('bananek', 3)], trainer: { name: 'Bartek', def: NPCDEF.bartek, lose: [['Co?! Nie rozumiem!', "What?! I don't understand!"]], win: [['Ha! Pieniądze to wszystko!', 'Ha! Money is everything!']] }, reward: 30 });
  GAME.flags.bartek1 = true;
  if (res === 'lose') { GAME.flags.starterTalkPending = true; return; }
  await say('BARTEK', 'Do zobaczenia!', 'See you!');
  await askLoop(null, null, '(Say "See you!" back.)', ['Do zobaczenia', 'Do widzenia', 'Cześć', 'Na razie']);
  await npcWalk(b, ['down', 'down', 'down', 'down'], 2); b.hidden = true; SND.sfx('door');
  if (a) a.dir = 'down'; p.dir = 'up';
  await anatolaQuest();
}

async function anatolaQuest() {
  await say('PANI ANATOLA', 'Brawo! Teraz pomóż ludziom w Krokowie.', 'Bravo! Now help the people of Krokowo.');
  await say('PANI ANATOLA', 'Za pomoc dostaniesz naklejkę.', 'For each person you help, you get a sticker.');
  await say('PANI ANATOLA', 'Zbierz pięć naklejek. Potem idź na siłownię!', 'Collect five stickers. Then go to the gym!');
  await say('PANI ANATOLA', 'Proszę, pięć pączków!', 'Here, five pączki (Polish doughnuts)! In battle, type "pączek" to eat one and heal.');
  GAME.items.paczek += 5; SND.sfx('item');
  await sayThanks();
  await say('PANI ANATOLA', 'Nie ma za co! Powodzenia!', "You're welcome! Good luck!");
  await narr('Tip: wild Word-creatures hide in the tall grass south of town. Babcia (pink roof) heals your team for free.');
  GAME.flags.quest = true; saveGameFn(true);
}

async function anatolaTalk() {
  if (!GAME.flags.starter) return anatolaIntro(false);
  if (GAME.flags.starterTalkPending) { GAME.flags.starterTalkPending = false; return anatolaQuest(); }
  const n = GAME.stickers.length;
  if (GAME.badge) await say('PANI ANATOLA', 'Masz Odznakę Tygodnia! Jestem dumna!', 'You have the Badge of the Week! I am proud!');
  else if (n === 0) await say('PANI ANATOLA', 'Nie masz jeszcze naklejek. Pomóż ludziom w Krokowie!', "You don't have any stickers yet. Help the people of Krokowo!");
  else if (n < 5)   await say('PANI ANATOLA', `Masz ${naklejkiAcc(n)}. Potrzebujesz pięciu!`, `You have ${n} sticker${n > 1 ? 's' : ''}. You need five!`);
  else              await say('PANI ANATOLA', 'Masz pięć naklejek! Idź na siłownię!', 'You have five stickers! Go to the gym (north of town)!');
  const yes = await askYesNo('PANI ANATOLA', 'Chcesz zrobić pracę domową?', 'Do you want to do homework? (tak / nie)');
  if (!yes) return say('PANI ANATOLA', 'Dobrze. Do zobaczenia!', 'Okay. See you!');
  await say('PANI ANATOLA', 'Przetłumacz pięć zdań!', 'Translate five sentences into Polish!');
  const pool = SENTENCES.slice(0, 11).map((_s, i) => i).sort(() => Math.random() - 0.5).slice(0, 5);
  let firstTry = 0;
  for (const i of pool) { const [en, a] = SENTENCES[i]; const r = await askLoop('PANI ANATOLA', 'Przetłumacz:', `"${en}"`, a, { id: 'zd' + i }); if (r.res === 'ok') firstTry++; }
  SND.sfx('item'); GAME.coins += 30;
  await say('PANI ANATOLA', 'Brawo! Proszę, 30 zł.', 'Bravo! Here are 30 zł.');
  await sayThanks();
}

async function guardTalk(n: any) {
  await say('STRAŻNIK', 'Stój! To jest siłownia.', 'Stop! This is the gym.');
  const c = GAME.stickers.length;
  if (c < 5) {
    if (c === 0) await say('STRAŻNIK', 'Nie masz naklejek!', "You don't have any stickers!");
    else         await say('STRAŻNIK', `Masz tylko ${naklejkiAcc(c)}.`, `You only have ${c}.`);
    return say('STRAŻNIK', 'Potrzebujesz pięciu naklejek.', 'You need five stickers. Help the people of Krokowo!');
  }
  await say('STRAŻNIK', `Masz ${naklejkiAcc(5)}. Dobrze!`, 'You have five stickers. Good!');
  const ans: string[] = []; for (const d of DAYS_W) { ans.push(d, `${d} idę na siłownię`, `idę na siłownię ${d}`, `${d} chodzę na siłownię`, `chodzę na siłownię ${d}`); }
  await askLoop('STRAŻNIK', 'Ostatnie pytanie: kiedy idziesz na siłownię?', 'Last question: when do you go to the gym? (Answer "on [day]", e.g. on Tuesday)', ans, {
    strict: true, example: 'We wtorek idę na siłownię',
    special: [
      { re: /^w wtorek/, pl: 'Nie „w wtorek”! Mówimy: „we wtorek”.', en: 'Not "w wtorek" — before wtorek we say "we": we wtorek.' },
      { re: /^w (sroda|środa|sobota|niedziela)\b/, pl: 'Po słowie „w” zmienia się końcówka: w środę, w sobotę, w niedzielę.', en: 'After "w" the ending changes: w środę, w sobotę, w niedzielę.' },
      { re: /^(on |monday|tuesday|wednesday|thursday|friday|saturday|sunday)/, pl: 'Po polsku, proszę!', en: 'In Polish, please!' },
    ],
  });
  await say('STRAŻNIK', 'Dobrze! Wchodź!', 'Good! Come in!');
  await npcStep(n, 'right'); n.dir = 'left'; GAME.flags.gymOpen = true; n.talk = () => say('STRAŻNIK', 'Powodzenia na siłowni!', 'Good luck at the gym!');
}

async function touristTalk() {
  if (GAME.stickers.includes('turysta')) return say('TURYSTA', 'Mówię trochę po polsku! Ha ha!', 'I speak a little Polish! Ha ha!');
  await greet('TURYSTA', `${greetPL()}!`, `${greetEN()}!`);
  await narr('(He looks lost and keeps checking a map. Maybe he speaks English?)');
  await askLoop(null, null, '(Ask him: "Do you speak English?")', ['Czy mówisz po angielsku', 'Mówisz po angielsku', 'Czy mówi pan po angielsku', 'Mówi pan po angielsku']);
  await say('TURYSTA', 'Nie, nie mówię po angielsku. Jestem z Brazylii!', "No, I don't speak English. I'm from Brazil!");
  await askLoop('TURYSTA', 'A ty? Mówisz po polsku?', 'And you? Do you speak Polish? (Say you speak a little Polish!)',
    ['Mówię trochę po polsku', 'Tak, mówię trochę po polsku', 'Tak, trochę', 'Trochę'], { example: 'Mówię trochę po polsku' });
  await say('TURYSTA', 'Super! Ja też mówię trochę po polsku!', 'Great! I speak a little Polish too!');
  await say('TURYSTA', 'Proszę, to dla ciebie. Naklejka z Brazylii!', 'Here, this is for you. A sticker from Brazil!');
  await giveSticker('turysta');
  await sayThanks();
  await say('TURYSTA', 'Do zobaczenia!', 'See you!');
  await askLoop(null, null, '(Say "See you!" back.)', ['Do zobaczenia', 'Do widzenia']);
}

async function kazikTalk(n: any) {
  await say('PAN KAZIK', 'Eee... eee... Przepraszam!', 'Uhh... uhh... Excuse me!');
  await narr('(He is hopping from foot to foot! He forgot how to ask "Where is the bathroom?" — say it for him!)');
  await askLoop(null, null, '(Type "Where is the bathroom?" in Polish)', ['Gdzie jest łazienka', 'Gdzie jest toaleta']);
  emote(n, '!', 30);
  await say('PAN KAZIK', 'TAK! Gdzie jest łazienka?!', 'YES! Where is the bathroom?!');
  await narr('(Someone points at the café.)');
  await say('PAN KAZIK', 'Dziękuję! Proszę, 20 zł!', 'Thank you! Here, 20 zł!');
  GAME.coins += 20; SND.sfx('coin');
  await sayThanks();
  GAME.flags.kazik = true;
  await npcWalk(n, ['right', 'right', 'right'], 4); await npcStep(n, 'up', 4); n.hidden = true; SND.sfx('door');
}

async function painterTalk() {
  if (GAME.stickers.includes('malarz')) return say('MALARZ', 'Mój obraz jest piękny, prawda?', "My painting is beautiful, isn't it?");
  await greet('MALARZ', `${greetPL()}!`, `${greetEN()}!`);
  await say('MALARZ', 'Jestem malarzem, ale... nie widzę kolorów!', "I'm a painter, but... I can't see colors!");
  await say('MALARZ', 'Pomóż mi, proszę!', 'Help me, please! Tell me the color of each thing.');
  const items: Array<[string, string, string, string]> = [['banan', 'żółty', 'banana', 'banan'], ['pomidor', 'czerwony', 'tomato', 'pomidor'], ['ogórek', 'zielony', 'cucumber', 'ogorek'], ['słoń', 'szary', 'elephant', 'slon']];
  for (const [o, c, en, ic] of items) {
    await askLoop('MALARZ', `Jaki kolor ma ${o}?`, `What color is ${/^[aeiou]/.test(en) ? 'an' : 'a'} ${en}?`, [c, `${cap(o)} jest ${c}`, `jest ${c}`, `on jest ${c}`, `to ${c}`], { strict: true, icon: iconSprite(ic, false), id: 'kob' + OBJ_COLORS.findIndex(x => x[0] === o) });
    await say('MALARZ', `Tak! ${cap(o)} jest ${c}.`, `Yes! The ${en} is ${COLORS.find(x => x.pl === c)!.en}.`, { icon: iconSprite(ic, true) });
  }
  await say('MALARZ', 'Mój obraz jest gotowy! Proszę, naklejka dla ciebie!', 'My painting is ready! Here, a sticker for you!');
  await giveSticker('malarz'); await sayThanks();
}

async function weekTalk() {
  if (GAME.stickers.includes('tydzien')) { const t = DAYS[(dayIdx() + 1) % 7]; return say('PAN TYDZIEŃ', `Jutro jest ${t}. Do zobaczenia!`, `Tomorrow is ${DAYS_EN[(dayIdx() + 1) % 7]}. See you!`); }
  await greet('PAN TYDZIEŃ', `${greetPL()}!`, `${greetEN()}!`);
  await say('PAN TYDZIEŃ', 'Jestem Pan Tydzień. Znam wszystkie dni!', "I'm Mr. Week. I know all the days!");
  await say('PAN TYDZIEŃ', 'Odpowiedz na moje pytania!', 'Answer my questions!');
  const d = DAYS[dayIdx()];
  await askLoop('PAN TYDZIEŃ', 'Jaki jest dziś dzień?', 'What day is it today? (Real life! "Dziś jest ...")', [`Dziś jest ${d}`, `Dzisiaj jest ${d}`, d], { strict: true, id: 'dtoday' });
  await say('PAN TYDZIEŃ', `Tak! Dziś jest ${d}.`, `Yes! Today is ${DAYS_EN[dayIdx()]}.`);
  const i = Math.floor(Math.random() * 7);
  await askLoop('PAN TYDZIEŃ', `Jaki dzień jest po ${DAYS_LOC[i]}?`, `What day comes after ${DAYS_EN[i]}?`, [DAYS[(i + 1) % 7], `Po ${DAYS_LOC[i]} jest ${DAYS[(i + 1) % 7]}`, `to ${DAYS[(i + 1) % 7]}`], { strict: true, id: 'dpo' + i });
  await askLoop('PAN TYDZIEŃ', 'Które dni to weekend?', 'Which days are the weekend?', ['Weekend to sobota i niedziela', 'Sobota i niedziela', 'Weekend to niedziela i sobota', 'Niedziela i sobota', 'To sobota i niedziela'], { strict: true, id: 'dweek' });
  const r = await askLoop('PAN TYDZIEŃ', 'Jaki jest twój ulubiony dzień tygodnia?', "What's your favorite day of the week? (Mój ulubiony dzień to ...)", dayAnswers(), { strict: true, example: 'Mój ulubiony dzień to sobota' });
  const s = norm(r.ans);
  if (s.includes('jutro'))        await say('PAN TYDZIEŃ', 'Ha ha! Jutro? Dobra odpowiedź!', 'Ha ha! Tomorrow? Good answer!');
  else if (s.includes('weekend')) await say('PAN TYDZIEŃ', 'Weekend? Ja też lubię weekend!', 'The weekend? I like the weekend too!');
  else { const k = DAYS.findIndex(x => s.endsWith(x)); if (k >= 0) await say('PAN TYDZIEŃ', `Ja też lubię ${DAYS_ACC[k]}!`, `I like ${DAYS_EN[k]} too!`); }
  await say('PAN TYDZIEŃ', 'Brawo! Proszę, naklejka!', 'Bravo! Here, a sticker!');
  await giveSticker('tydzien'); await sayThanks();
}

async function aniaTalk() {
  if (GAME.stickers.includes('ania')) return say('ANIA', 'Dziękuję jeszcze raz!', 'Thanks again!');
  await say('ANIA', 'Ojej! Moje okulary!', 'Oh no! My glasses!');
  await say('ANIA', 'Nie widzę numeru. Przeczytaj, proszę!', "I can't see the number. Read it to me, please! Say each digit in Polish.");
  const chunks: number[][] = [[6, 0, 2], [5, 1, 7], [3, 4, 9]];
  for (const [k, ch] of chunks.entries()) {
    await askLoop('ANIA', `Przeczytaj, proszę: ${ch.join(' ')}`, k === 0 ? '(Read the digits in Polish, e.g. "jeden dwa trzy")' : '(Read the digits in Polish)', [ch.map(dd => NUMS[dd]).join(' ')], { strict: true });
  }
  SND.sfx('ring'); await wait(70);
  await say('ANIA', 'Halo? Mamo? To ja, Ania!', "Hello? Mom? It's me, Ania!");
  await askLoop('ANIA', 'Dziękuję bardzo!', "Thank you very much! (What do you say back? \"You're welcome!\")", ['Nie ma za co', 'Proszę', 'Proszę bardzo'], { example: 'Nie ma za co' });
  await say('ANIA', 'Proszę, naklejka!', 'Here, a sticker!');
  await giveSticker('ania'); await sayThanks();
}

async function partyTalk() {
  if (GAME.flags.party) return say('GOŚĆ', 'Co za impreza!', 'What a party!');
  await greet('GOŚĆ', `${greetPL()}!`, `${greetEN()}!`);
  await say('GOŚĆ', 'Pan Zdzisław ma dziś urodziny!', 'Mr. Zdzisław has his birthday today!');
  await askLoop('GOŚĆ', 'Co śpiewamy?', 'What do we sing? (The Polish birthday song: "A hundred years!")', ['Sto lat'], { id: 'zw31' });
  SND.sfx('party'); GAME.flash = 0.4;
  await say('WSZYSCY', 'Sto lat! Sto lat!', '(Everyone sings!)');
  await say('PAN ZDZISŁAW', 'Dziękuję! Na zdrowie!', 'Thank you! Cheers! (Raise your glass and say it back!)');
  await askLoop(null, null, '(Say "Cheers!")', ['Na zdrowie'], { id: 'zw19' });
  await say('PAN ZDZISŁAW', 'Proszę, tort dla ciebie.', 'Here, cake for you.');
  await say('GOŚĆ', 'Smacznego!', 'Enjoy your meal! (What do you say?)');
  await sayThanks();
  await say('PAN ZDZISŁAW', 'I naklejka dla ciebie!', 'And a sticker for you!');
  await giveSticker('party'); await sayThanks();
  await say('PAN ZDZISŁAW', 'Nie ma za co!', "You're welcome!");
  GAME.flags.party = true;
}

async function baristaTalk() {
  await greet('BARISTKA', `${greetPL()}!`, `${greetEN()}!`);
  const opts: string[] = []; for (const d of ['kawa', 'herbata', 'kawę', 'herbatę']) opts.push(d, `${d} proszę`, `poproszę ${d}`);
  for (const d of ['kawę', 'herbatę']) opts.push(`chciałbym ${d}`, `chciałabym ${d}`);
  await askLoop('BARISTKA', 'Kawa czy herbata?', 'Coffee (kawa) or tea (herbata)?', opts, { example: 'Poproszę kawę' });
  await say('BARISTKA', 'Proszę bardzo!', 'Here you go!');
  await sayThanks();
  for (const c of GAME.team) c.hp = Math.min(c.maxHp, c.hp + 15); SND.sfx('heal');
  await say('BARISTKA', 'Twoja drużyna ma więcej energii!', 'Your team has more energy! (+15 HP)');
}

async function shopTalk() {
  await greet('SPRZEDAWCA', `${greetPL()}!`, `${greetEN()}!`);
  let prompt: [string, string] = ['Co podać?', 'What can I get you? (Type an item, ask "Ile to kosztuje?", or say "Do widzenia".)'];
  while (true) {
    const v = await askRaw('SPRZEDAWCA', prompt[0], prompt[1]);
    const s = strip(norm(v));
    if (!s) continue;
    if (/ile (to )?kosztuj/.test(s)) {
      await say('SPRZEDAWCA', 'Pączek kosztuje 10 zł. Pierogi kosztują 25 zł.', 'A pączek costs 10 zł. Pierogi cost 25 zł.');
      await say('SPRZEDAWCA', `Masz ${GAME.coins} zł.`, `You have ${GAME.coins} zł.`);
      prompt = ['Co podać?', 'What can I get you? (e.g. "Chciałbym pączka", "Poproszę pierogi")']; continue;
    }
    let item: string | null = null, price = 0;
    if (/pacz/.test(s))       { item = 'paczek'; price = 10; }
    else if (/pierog/.test(s)){ item = 'pierogi'; price = 25; }
    if (item) {
      if (GAME.coins < price) { SND.sfx('wrong'); await say('SPRZEDAWCA', 'Masz za mało pieniędzy!', "You don't have enough money!"); prompt = ['Coś jeszcze?', 'Anything else? (or "nie")']; continue; }
      GAME.coins -= price; GAME.items[item]++; SND.sfx('coin');
      await say('SPRZEDAWCA', 'Proszę bardzo!', item === 'paczek' ? 'Here you go! (+1 pączek — heals 25 HP)' : 'Here you go! (+1 pierogi — fully heals)');
      await sayThanks();
      prompt = ['Coś jeszcze?', 'Anything else? (Type an item, or "nie" / "Do widzenia")']; continue;
    }
    if (/^(nie|nic|to wszystko|do widzenia|dziekuje to wszystko|nie dziekuje|dziekuje)\b/.test(s)) {
      await say('SPRZEDAWCA', 'Do widzenia! Zapraszam ponownie!', 'Goodbye! Come again!');
      if (!/do widzenia/.test(s)) await askLoop(null, null, '(Say goodbye!)', ['Do widzenia']);
      return;
    }
    if (/^(chcialbym|chcialabym|poprosze)$/.test(s)) { await say('SPRZEDAWCA', 'Tak? Co podać?', 'Yes? What can I get you? (Add an item: "Chciałbym pączka")'); continue; }
    SND.sfx('wrong'); await say('SPRZEDAWCA', 'Nie rozumiem. Proszę powtórzyć.', "I don't understand. Please repeat. (Try: \"Chciałbym pączka\" or \"Ile to kosztuje?\")");
  }
}

async function babciaTalk() {
  if (!GAME.flags.babciaMet) {
    SND.sfx('chatter');
    await say('BABCIA', `${greetPL()}, kochanie! Masz ochotę na pierogi? Z serem, z mięsem, z kapustą, z jagodami...`, null, { speed: 14, auto: 28 });
    await narr("Whoa, she talks super fast! Tell her you don't understand, or ask her to repeat.");
    await askLoop(null, null, '(Type "I don\'t understand" or "Please repeat")', ['Nie rozumiem', 'Proszę powtórzyć', 'Nie rozumiem, proszę powtórzyć', 'Czy może pani powtórzyć', 'Proszę mówić wolniej', 'Czy możesz powtórzyć', 'Proszę powtórzyć wolniej']);
    await say('BABCIA', 'Dobrze, dobrze. Powoli...', 'Okay, okay. Slowly...');
    GAME.flags.babciaMet = true;
  } else await say('BABCIA', `${greetPL()}, kochanie!`, `${greetEN()}, sweetheart!`);
  const yes = await askYesNo('BABCIA', 'Masz ochotę na pierogi?', 'Do you fancy some pierogi? (tak / nie)');
  if (!yes) { await say('BABCIA', 'Szkoda! Do widzenia!', 'Too bad! Goodbye!'); return askLoop(null, null, '(Say goodbye!)', ['Do widzenia']); }
  await say('BABCIA', 'Proszę bardzo! Smacznego!', 'Here you go! Enjoy your meal!');
  await askLoop(null, null, '(Say thank you!)', [...THANKS, 'Dziękuję babciu', 'Dziękuję, babciu']);
  heal(); SND.sfx('heal'); GAME.flash = 0.3;
  await say('BABCIA', 'Twoja drużyna jest zdrowa!', 'Your team is fully healed!');
}

async function bartek2Talk(n: any) {
  if (GAME.flags.bartek2) return;
  await say('BARTEK', 'Znowu ty?', 'You again?');
  await say('BARTEK', 'Mój tata kupił mi nowego Słowostwora!', 'My dad bought me a new Word-creature!');
  const res = await battleFn({ team: [makeCreatureFn('slowko', 6), makeCreatureFn('bananek', 7)], trainer: { name: 'Bartek', def: NPCDEF.bartek, lose: [['Nie rozumiem! Jak to możliwe?!', "I don't understand! How is that possible?!"]], win: [['Ha! Mój tata jest bogaty!', 'Ha! My dad is rich!']] }, reward: 70 });
  if (res !== 'win') return;
  GAME.flags.bartek2 = true;
  await say('BARTEK', 'Do widzenia!', 'Goodbye!');
  await npcWalk(n, ['right', 'right', 'down', 'down'], 2); n.hidden = true;
}

async function marekTalk(_n: any) {
  if (GAME.flags.marek) return say('MAREK', 'Muszę więcej ćwiczyć!', 'I need to exercise more!');
  await say('MAREK', 'Hej! Chodzę na siłownię codziennie!', 'Hey! I go to the gym every day!');
  await say('MAREK', 'Walczymy!', "Let's battle!");
  const res = await battleFn({ team: [makeCreatureFn('dzionek', 6), makeCreatureFn('cyferka', 7)], trainer: { name: 'Marek', def: NPCDEF.marek, lose: [['Ojej! Muszę więcej ćwiczyć!', 'Oh no! I need to exercise more!']], win: [['Ha! Ćwiczę codziennie!', 'Ha! I train every day!']] } });
  if (res === 'win') GAME.flags.marek = true;
}

async function olaTalk() {
  if (!GAME.badge) {
    await say('TRENERKA OLA', 'Witaj na siłowni! Jestem Ola.', "Welcome to the gym! I'm Ola, the gym leader.");
    await say('TRENERKA OLA', 'Tutaj ćwiczymy język polski codziennie.', 'Here we exercise the Polish language every day.');
    await say('TRENERKA OLA', 'Pokaż, co umiesz!', 'Show me what you can do! (My dragon uses full sentences!)');
    const res = await battleFn({ boss: true, team: [makeCreatureFn('kolorek', 8), makeCreatureFn('slowko', 8), makeCreatureFn('smok', 10)], trainer: { name: 'Trenerka Ola', def: NPCDEF.ola, lose: [['Brawo! Naprawdę dobrze mówisz po polsku!', 'Bravo! You really speak Polish well!']], win: [['Spróbuj jeszcze raz!', 'Try again!']] }, reward: 100 });
    if (res !== 'win') return;
    await say('TRENERKA OLA', 'Proszę: Odznaka Tygodnia!', 'Here: the Badge of the Week!');
    GAME.badge = true; SND.sfx('badge'); GAME.flash = 0.6; await wait(60);
    await narr('★ You received the BADGE OF THE WEEK! ★');
    await sayThanks();
    await say('TRENERKA OLA', 'Nie ma za co!', "You're welcome!");
    saveGameFn(true);
    await creditsFn();
    return;
  }
  const yes = await askYesNo('TRENERKA OLA', 'Jeszcze raz?', 'Once more? (a rematch: tak / nie)');
  if (!yes) return say('TRENERKA OLA', 'Do zobaczenia!', 'See you!');
  const k = (GAME.flags.olaRematch || 0) + 1; const top = Math.max(...GAME.team.map((c: any) => c.level));
  const L = Math.min(40, Math.max(11, top) + 1);
  const res = await battleFn({ boss: true, team: [makeCreatureFn('dzionek', L - 2), makeCreatureFn('kolorek', L - 1), makeCreatureFn('smok', L + 1)], trainer: { name: 'Trenerka Ola', def: NPCDEF.ola, lose: [['Brawo! Jeszcze raz jutro?', 'Bravo! Again tomorrow?']], win: [['Ha! Ćwicz więcej!', 'Ha! Practice more!']] }, reward: 60 + k * 10 });
  if (res === 'win') GAME.flags.olaRematch = k;
}

async function wildEncounter() {
  const pool: Array<[string, number]> = [['kolorek', 30], ['dzionek', 25], ['cyferka', 25], ['slowko', 20]];
  let r = Math.random() * 100, sp = 'kolorek'; for (const [s, w] of pool) { if (r < w) { sp = s; break; } r -= w; }
  const lvl = 2 + Math.floor(Math.random() * 3) + Math.floor(GAME.stickers.length * 0.8) + (GAME.badge ? 4 : 0);
  await battleFn({ team: [makeCreatureFn(sp, lvl)] });
}

// ---------- object talk ----------
const TALK: Record<string, (o?: any) => any> = {
  bed: async () => {
    if (!GAME.flags.intro) return say('MAMA', 'Wstawaj, śpiochu!', 'Get up, sleepyhead!');
    const yes = await askYesNo(null, 'Chcesz spać?', 'Do you want to sleep? (tak / nie) — sleeping heals your team and saves.');
    if (!yes) return;
    await askLoop('MAMA', 'Dobranoc, kochanie!', 'Good night, sweetheart! (Say good night back.)', ['Dobranoc', 'Dobranoc mamo', 'Dobranoc, mamo']);
    SND.sfx('sleep'); await fadeTo(1, 30); heal(); await wait(50); await fadeTo(0, 30);
    saveGameFn(); SND.sfx('save'); await narr('Your team is rested. Game saved!');
  },
  tv:             () => say(null, 'W telewizji: „Prognoza pogody. Jutro będzie słonecznie!”', 'On TV: "Weather forecast. Tomorrow will be sunny!"'),
  homeBooks:      () => say(null, '„Polski krok po kroku”. Dobra książka!', '"Polski krok po kroku" — a good book!'),
  board:          () => say(null, 'Na tablicy: poniedziałek, wtorek, środa, czwartek, piątek, sobota, niedziela.', 'On the board: Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.'),
  schoolBooks:    () => say(null, 'Książki po polsku. Wszystko po polsku!', 'Books in Polish. Everything in Polish!'),
  starterTable:   () => GAME.flags.starter ? say(null, 'Dwa Słowostwory śpią na stole.', 'Two Word-creatures are sleeping on the table.') : say(null, 'Trzy Słowostwory śpią na stole.', 'Three Word-creatures are sleeping on the table.'),
  shelf:          () => say(null, 'Pączki, pierogi, ogórki, banany... Wszystko!', 'Doughnuts, pierogi, cucumbers, bananas... Everything!'),
  babciaStove:    () => say(null, 'Pachnie pierogami!', 'It smells of pierogi!'),
  cake:           () => say(null, 'Tort urodzinowy. Mniam!', 'A birthday cake. Yum!'),
  tower:          () => say(null, `Zegar tyka. Dziś jest ${DAYS[dayIdx()]}.`, `The clock ticks. Today is ${DAYS_EN[dayIdx()]}.`),
  signTown:       () => say(null, 'KROKOWO. Miasteczko, gdzie każdy krok się liczy.', 'KROKOWO. The little town where every step counts.'),
  signGym:        () => say(null, 'SIŁOWNIA KROKOWO. Trenerka: OLA. „Ćwiczymy język codziennie!”', 'KROKOWO GYM. Leader: OLA. "We exercise language every day!"'),
  signMeadow:     () => say(null, 'ŁĄKA. Uwaga: dzikie Słowostwory!', 'MEADOW. Warning: wild Word-creatures!'),
  booth:          () => say(null, 'Budka telefoniczna. Halo?', 'A phone booth. Hello?'),
  easel:          () => GAME.stickers.includes('malarz') ? say(null, 'Piękny obraz: banan, pomidor, ogórek i słoń.', 'A beautiful painting: a banana, a tomato, a cucumber and an elephant.') : say(null, 'Obraz jest szary...', 'The painting is grey...'),
  pond:           () => say(null, 'Woda jest niebieska.', 'The water is blue.'),
  poster: async () => {
    await say(null, 'DNI TYGODNIA I KOLORY:', 'DAYS OF THE WEEK AND COLORS (from your lesson!)');
    await say(null, 'poniedziałek – {r}żółty{n}, wtorek – {g}zielony{n}, środa – {r}czerwony{n}, czwartek – {b}niebieski{n},', null);
    await say(null, 'piątek – brązowy, sobota – czarny, niedziela – biały.', null);
  },
  gate1: async () => {
    await say('BRAMA', 'Jestem czerwona!', 'I am red!');
    await askLoop('BRAMA', 'Jaki to dzień?', 'Which day is red? (Check the poster by the entrance!)', ['środa', 'to środa', 'środa jest czerwona'], { strict: true });
    SND.sfx('door'); await say('BRAMA', 'Tak! Otwieram się!', 'Yes! I am opening!'); GAME.flags.gate1 = true; rerenderMap();
  },
  gate2: async () => {
    if (!GAME.flags.marek) return say('BRAMA', 'Najpierw pokonaj Marka!', 'First, defeat Marek!');
    await say('BRAMA', 'Jestem brązowa!', 'I am brown!');
    await askLoop('BRAMA', 'Jaki to dzień?', 'Which day is brown? (Check the poster!)', ['piątek', 'to piątek', 'piątek jest brązowy'], { strict: true });
    SND.sfx('door'); await say('BRAMA', 'Tak! Otwieram się!', 'Yes! I am opening!'); GAME.flags.gate2 = true; rerenderMap();
  },
};

// ---------- NPC definitions per map ----------
const NPC_LIST: Record<string, any[]> = {
  home: [
    { id: 'mama', x: 5, y: 3, dir: 'left', def: NPCDEF.mama, turns: ['left', 'down'], talk: async () => {
      if (!GAME.flags.intro) return introScene();
      if (GAME.badge) return say('MAMA', 'Masz odznakę? Brawo, kochanie!', 'You have a badge? Bravo, sweetheart!');
      await say('MAMA', 'Pa, pa! Uważaj na siebie!', 'Bye-bye! Take care!');
    } },
  ],
  school: [
    { id: 'anatola', x: 6, y: 2, dir: 'down', def: NPCDEF.anatola, talk: anatolaTalk },
  ],
  shop:   [{ id: 'seller',   x: 1, y: 3, dir: 'right', def: NPCDEF.seller, talk: shopTalk }],
  babcia: [{ id: 'babcia',   x: 5, y: 3, dir: 'down',  def: NPCDEF.babcia, turns: ['down', 'left', 'right'], talk: babciaTalk }],
  cafe: [
    { id: 'guest',   x: 6, y: 4, dir: 'right', def: NPCDEF.guest, talk: partyTalk },
    { id: 'zdzislaw', x: 8, y: 3, dir: 'down', def: NPCDEF.zdzislaw, talk: async () => { if (GAME.flags.party) return say('PAN ZDZISŁAW', 'Dziękuję za wszystko!', 'Thank you for everything!'); await say('PAN ZDZISŁAW', 'Dziś mam urodziny!', 'Today is my birthday!'); } },
    { id: 'guest2',  x: 10, y: 4, dir: 'left', def: NPCDEF.guest2, turns: ['left', 'down'], talk: async () => { if (GAME.flags.party) return say('GOŚĆ', 'Sto lat! Ha ha!', 'A hundred years! Ha ha!'); await say('GOŚĆ', 'Porozmawiaj z nią!', 'Talk to her! (the woman on the left)'); } },
    { id: 'barista', x: 2, y: 2, dir: 'down', def: NPCDEF.barista, talk: baristaTalk },
  ],
  gym: [
    { id: 'marek', x: 5, y: 7, dir: 'down', def: NPCDEF.marek, sight: 2, trainer: { cond: () => !GAME.flags.marek }, talk: marekTalk },
    { id: 'ola',   x: 5, y: 3, dir: 'down', def: NPCDEF.ola, talk: olaTalk },
  ],
  town: [
    { id: 'kid',  x: 16, y: 21, dir: 'up',   def: NPCDEF.kid, cond: () => !GAME.flags.starter, talk: async () => { await say('CHŁOPIEC', 'Stój! Wysoka trawa jest niebezpieczna!', 'Stop! The tall grass is dangerous!'); await say('CHŁOPIEC', 'Nie masz Słowostwora. Idź do szkoły!', "You don't have a Word-creature. Go to the school! (top right of town)"); } },
    { id: 'kid2', x: 17, y: 20, dir: 'left', def: NPCDEF.kid, turns: ['left', 'down', 'up'], cond: () => !!GAME.flags.starter, talk: async () => { await say('CHŁOPIEC', 'Masz Słowostwora? Super! Powodzenia!', 'You have a Word-creature? Great! Good luck!'); await say('CHŁOPIEC', 'Na łące są dzikie Słowostwory.', 'There are wild Word-creatures in the meadow.'); } },
    { id: 'guard',   x: 16, y: 6, dir: 'down', def: NPCDEF.guard, cond: () => !GAME.flags.gymOpen, talk: guardTalk },
    { id: 'guard2',  x: 17, y: 6, dir: 'left', def: NPCDEF.guard, cond: () => !!GAME.flags.gymOpen, talk: () => say('STRAŻNIK', 'Powodzenia na siłowni!', 'Good luck at the gym!') },
    { id: 'turysta', x: 20, y: 10, dir: 'left', def: NPCDEF.turysta, turns: ['left', 'down', 'right'], talk: touristTalk },
    { id: 'kazik',   x: 7, y: 14, dir: 'down', def: NPCDEF.kazik, turns: ['left', 'right', 'down'], cond: () => !GAME.flags.kazik, talk: kazikTalk },
    { id: 'malarz',  x: 24, y: 18, dir: 'left', def: NPCDEF.malarz, talk: painterTalk },
    { id: 'tydzien', x: 15, y: 12, dir: 'down', def: NPCDEF.tydzien, turns: ['down', 'right', 'left'], talk: weekTalk },
    { id: 'ania',    x: 11, y: 18, dir: 'left', def: NPCDEF.ania, talk: aniaTalk },
    { id: 'bartek2', x: 19, y: 12, dir: 'left', def: NPCDEF.bartek, sight: 4, cond: () => GAME.stickers.length >= 3 && !GAME.flags.bartek2, trainer: { cond: () => !GAME.flags.bartek2 }, talk: bartek2Talk },
  ],
};

// Hook map-entry callbacks. The world runs `map.onEnter?.()` so only maps
// with real logic need an entry — home doesn't, so it's left undefined.
MAPS.school.onEnter = async () => { if (!GAME.flags.starter) await anatolaIntro(); };

// Expose to world.ts via setters.
setTalkTable(TALK);
setWildEncounter(wildEncounter);
setNpcListResolver(() => NPC_LIST);

export { askRaw, askLoop, askYesNo, sayThanks, greet, giveSticker, heal, THANKS, wildEncounter };
