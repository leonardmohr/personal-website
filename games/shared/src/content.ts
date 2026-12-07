// Polish learning content (from Leo's lessons) and the question-deck builder.
// Vocabulary lives in public/lessons.js (window.LESSONS); everything else is
// baked into the game.
import type { Lesson, Question, Species, Item, TopicSlug } from './types';

export const DAYS     = ['poniedziałek','wtorek','środa','czwartek','piątek','sobota','niedziela'];
export const DAYS_ACC = ['poniedziałek','wtorek','środę','czwartek','piątek','sobotę','niedzielę'];
export const DAYS_W   = ['w poniedziałek','we wtorek','w środę','w czwartek','w piątek','w sobotę','w niedzielę'];
export const DAYS_LOC = ['poniedziałku','wtorku','środzie','czwartku','piątku','sobocie','niedzieli'];
export const DAYS_EN  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
// tutor's mapping: pon-żółty, wt-zielony, śr-czerwony, czw-niebieski, pt-brązowy, sob-czarny, nd-biały
export const DAY_COLOR_IDX = [0, 1, 2, 3, 4, 5, 6];

export interface ColorDef { pl: string; en: string; hex: string; fem: string }
export const COLORS: ColorDef[] = [
  { pl: 'żółty',     en: 'yellow', hex: '#f0d030', fem: 'żółta' },
  { pl: 'zielony',   en: 'green',  hex: '#40b050', fem: 'zielona' },
  { pl: 'czerwony',  en: 'red',    hex: '#e04040', fem: 'czerwona' },
  { pl: 'niebieski', en: 'blue',   hex: '#4070e0', fem: 'niebieska' },
  { pl: 'brązowy',   en: 'brown',  hex: '#8a5a30', fem: 'brązowa' },
  { pl: 'czarny',    en: 'black',  hex: '#202024', fem: 'czarna' },
  { pl: 'biały',     en: 'white',  hex: '#f8f8f8', fem: 'biała' },
  { pl: 'szary',     en: 'grey',   hex: '#909098', fem: 'szara' },
];

export const NUMS = ['zero','jeden','dwa','trzy','cztery','pięć','sześć','siedem','osiem','dziewięć','dziesięć'];

export function dayIdx(d: Date = new Date()): number { return (d.getDay() + 6) % 7; }
export function isEvening(): boolean { const h = new Date().getHours(); return h >= 18 || h < 4; }
export function greetPL(): string { return isEvening() ? 'Dobry wieczór' : 'Dzień dobry'; }
export function greetEN(): string { return isEvening() ? 'Good evening' : 'Good morning'; }
export function cap(s: string): string { return s.charAt(0).toUpperCase() + s.slice(1); }
export const UP = (s: string) => s.toUpperCase();

// number agreement for "naklejka" (sticker), accusative after "masz"
export function naklejkiAcc(n: number): string {
  if (n === 1) return 'jedną naklejkę';
  const word = ['zero', 'jedną', 'dwie', 'trzy', 'cztery', 'pięć'][n] || String(n);
  if (n >= 2 && n <= 4) return word + ' naklejki';
  return word + ' naklejek';
}

// ---------- Species ----------
export const SPECIES: Record<string, Species> = {
  pierozek: { nom: 'Pierożek', voc: 'Pierożku', g: 'm', move: 'Gorący Farsz', moveEn: 'Hot Filling', desc: 'Ciepły i przyjazny. Kocha babcię.', descEn: 'Warm and friendly. Loves grandma.' },
  kropelka: { nom: 'Kropelka', voc: 'Kropelko', g: 'f', move: 'Wodny Strzał', moveEn: 'Water Shot', desc: 'Mała kropla wody. Lubi deszcz.', descEn: 'A little drop of water. Likes rain.' },
  listek:   { nom: 'Listek', voc: 'Listku', g: 'm', move: 'Wir Liści', moveEn: 'Leaf Whirl', desc: 'Zielony i spokojny. Lubi park.', descEn: 'Green and calm. Likes the park.' },
  kolorek:  { nom: 'Kolorek', voc: 'Kolorku', g: 'm', move: 'Tęczowy Cios', moveEn: 'Rainbow Punch', deck: 'kolory', desc: 'Zmienia kolor co sekundę!', descEn: 'Changes color every second!' },
  dzionek:  { nom: 'Dzionek', voc: 'Dzionku', g: 'm', move: 'Poranny Promień', moveEn: 'Morning Ray', deck: 'dni', desc: 'Zna wszystkie dni tygodnia.', descEn: 'Knows every day of the week.' },
  cyferka:  { nom: 'Cyferka', voc: 'Cyferko', g: 'f', move: 'Liczbowy Wir', moveEn: 'Number Whirl', deck: 'liczby', desc: 'Liczy od zera do dziesięciu.', descEn: 'Counts from zero to ten.' },
  slowko:   { nom: 'Słówko', voc: 'Słówko', g: 'n', move: 'Gadanina', moveEn: 'Chatter', deck: 'zwroty', desc: 'Mówi bardzo dużo!', descEn: 'Talks a LOT!' },
  bananek:  { nom: 'Bananek', voc: 'Bananku', g: 'm', move: 'Skórka od Banana', moveEn: 'Banana Peel', deck: 'bananek', desc: 'Bananowe dziecko. Ma wszystko.', descEn: 'A rich kid. Has everything.' },
  smok:     { nom: 'Smok', voc: 'Smoku', g: 'm', move: 'Ognisty Oddech', moveEn: 'Fiery Breath', deck: 'smok', desc: 'Mieszka pod Wawelem. Bardzo groźny!', descEn: 'Lives under Wawel Castle. Very fierce!' },
};
export const SPECIES_ORDER = ['pierozek', 'kropelka', 'listek', 'kolorek', 'dzionek', 'cyferka', 'slowko', 'bananek', 'smok'];

export const G = { // gendered battle phrases
  appear: { m: 'Pojawił się dziki', f: 'Pojawiła się dzika', n: 'Pojawiło się dzikie' },
  wild:   { m: 'Dziki', f: 'Dzika', n: 'Dzikie' },
  faint:  { m: 'zemdlał', f: 'zemdlała', n: 'zemdlało' },
};

// ---------- Question decks ----------
export const ASK_PL = 'Jak to powiesz po polsku?';
export const ASK_EN = 'How would you say it in Polish?';

export const LESSONS: Lesson[] = (window.LESSONS ?? []);
export const PHRASES: Array<[string, string[]]>           = LESSONS.flatMap(l => l.phrases    || []);
export const OBJ_COLORS: Array<[string, string, string]>  = LESSONS.flatMap(l => l.objColors  || []);
export const SENTENCES: Array<[string, string[]]>         = LESSONS.flatMap(l => l.sentences  || []);

export const ACTIVITIES = ['gotuję','pracuję','śpię','sprzątam','spaceruję','jeżdżę na rowerze','odpoczywam','idę do pracy','idę na siłownię',
  'idę do sklepu','idę do domu','idę do kościoła','czytam','uczę się polskiego','gram w squasha','chodzę na spacer'];

export function q(id: string, deck: string, o: Partial<Question>): Question {
  return { id, deck, prompt: ASK_PL, promptEn: ASK_EN, strict: false, answers: [], ...o };
}

export const DECKS: Record<string, Question[]> = { zwroty: [], kolory: [], dni: [], liczby: [], zdania: [], pytania: [] };

PHRASES.forEach(([en, a], i) => DECKS.zwroty.push(q('zw' + i, 'zwroty', { target: en, answers: a, strict: a[0].length < 6 })));
COLORS.forEach((c, i) => {
  DECKS.kolory.push(q('ken' + i, 'kolory', { target: c.en, answers: [c.pl], strict: true }));
  DECKS.kolory.push(q('ksw' + i, 'kolory', { prompt: 'Jaki to kolor?', promptEn: 'What color is it?', target: '', swatch: c.hex, answers: [c.pl], strict: true }));
});
OBJ_COLORS.forEach(([o, c, en], i) => {
  DECKS.kolory.push(q('kob' + i, 'kolory', {
    prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:',
    target: `Jaki kolor ma ${o}?`, hint: `What color is ${en}?`,
    answers: [c, `${cap(o)} jest ${c}`, `jest ${c}`, `on jest ${c}`, `to ${c}`], strict: true,
  }));
});
DAYS.forEach((d, i) => {
  DECKS.dni.push(q('den' + i, 'dni', { target: DAYS_EN[i], answers: [d], strict: true }));
  DECKS.dni.push(q('dpo' + i, 'dni', {
    prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:',
    target: `Jaki dzień jest po ${DAYS_LOC[i]}?`, hint: `What day comes after ${DAYS_EN[i]}?`,
    answers: [DAYS[(i + 1) % 7], `Po ${DAYS_LOC[i]} jest ${DAYS[(i + 1) % 7]}`, `to ${DAYS[(i + 1) % 7]}`], strict: true,
  }));
  DECKS.dni.push(q('dw' + i, 'dni', { target: 'on ' + DAYS_EN[i], answers: [DAYS_W[i]], strict: true, wcheck: true }));
});
DECKS.dni.push(q('dweek', 'dni', {
  prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:',
  target: 'Które dni to weekend?', hint: 'Which days are the weekend?',
  answers: ['Weekend to sobota i niedziela', 'Sobota i niedziela', 'Weekend to niedziela i sobota', 'Niedziela i sobota', 'To sobota i niedziela'], strict: true,
}));
DECKS.dni.push(q('dtoday', 'dni', {
  prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:',
  target: 'Jaki jest dziś dzień?', hint: 'What day is it today?', dynamic: 'today', strict: true,
}));
for (let n = 0; n <= 10; n++) {
  DECKS.liczby.push(q('n' + n, 'liczby', { prompt: 'Przeczytaj, proszę:', promptEn: 'Read it, please:', target: String(n), big: true, answers: [NUMS[n]], strict: true }));
}
DECKS.liczby.push(q('nseq',  'liczby', { prompt: 'Przeczytaj, proszę:', promptEn: 'Read it, please:', dynamic: 'seq', big: true, strict: true, answers: [] }));
DECKS.liczby.push(q('nseq2', 'liczby', { prompt: 'Przeczytaj, proszę:', promptEn: 'Read it, please:', dynamic: 'seq', big: true, strict: true, answers: [] }));
SENTENCES.forEach(([en, a], i) => DECKS.zdania.push(q('zd' + i, 'zdania', { target: en, answers: a })));

// open questions with enumerated valid answers
function colorAnswers(): string[] { const out: string[] = []; for (const c of COLORS) out.push(`Mój ulubiony kolor to ${c.pl}`, c.pl, `to ${c.pl}`); return out; }
function dayAnswers(): string[]   { const out: string[] = []; for (const d of [...DAYS, 'jutro', 'weekend']) out.push(`Mój ulubiony dzień to ${d}`, `Mój ulubiony dzień tygodnia to ${d}`, d, `to ${d}`); return out; }
DECKS.pytania.push(q('pkol',   'pytania', { prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:', target: 'Jaki jest twój ulubiony kolor?', hint: "What's your favorite color?", answers: colorAnswers(), example: 'Mój ulubiony kolor to zielony', strict: true }));
DECKS.pytania.push(q('pdz',    'pytania', { prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:', target: 'Jaki jest twój ulubiony dzień tygodnia?', hint: "What's your favorite day of the week?", answers: dayAnswers(), example: 'Mój ulubiony dzień to sobota', strict: true }));
DECKS.pytania.push(q('ppl',    'pytania', { prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:', target: 'Mówisz po polsku?', hint: 'Do you speak Polish?', answers: ['Tak, mówię trochę po polsku', 'Mówię trochę po polsku', 'Tak', 'Trochę', 'Tak, trochę', 'Tak, mówię po polsku'], example: 'Tak, mówię trochę po polsku', strict: false }));
DECKS.pytania.push(q('pweek',  'pytania', { prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:', target: 'Które dni to weekend?', hint: 'Which days are the weekend?', answers: ['Weekend to sobota i niedziela', 'Sobota i niedziela', 'Weekend to niedziela i sobota', 'Niedziela i sobota'], strict: true }));
DECKS.pytania.push(q('ptoday', 'pytania', { prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:', target: 'Jaki jest dziś dzień?', hint: 'What day is it today?', dynamic: 'today', strict: true, answers: [] }));
[5, 6, 1].forEach(i => {
  const W = DAYS_W[i];
  const ans: string[] = []; for (const a of ACTIVITIES) ans.push(`${W} ${a}`, `${a} ${W}`, a);
  DECKS.pytania.push(q('pco' + i, 'pytania', { prompt: 'Odpowiedz po polsku:', promptEn: 'Answer in Polish:', target: `Co robisz ${W}?`, hint: `What do you do ${'on ' + DAYS_EN[i]}?`, answers: ans, example: `${cap(W)} odpoczywam`, strict: false }));
});

export const BANANEK_EXTRA = q('rich', 'bananek', { target: 'rich kid (slang)', answers: ['bananowe dziecko'], strict: false });

export function deckFor(name: string): Question[] {
  if (name === 'bananek') return [...DECKS.kolory, ...DECKS.zwroty.slice(0, 12), BANANEK_EXTRA, BANANEK_EXTRA];
  if (name === 'smok')    return [...DECKS.zdania, ...DECKS.pytania];
  if (name === 'mix')     return [...DECKS.zwroty, ...DECKS.kolory, ...DECKS.dni, ...DECKS.liczby];
  return DECKS[name] || DECKS.zwroty;
}

// resolve dynamic questions to concrete answers
export function materialize(qq: Question): Question {
  const x: Question = { ...qq };
  if (qq.dynamic === 'today') { const d = DAYS[dayIdx()]; x.answers = [`Dziś jest ${d}`, `Dzisiaj jest ${d}`, d]; }
  if (qq.dynamic === 'seq')   { const ds = [0, 1, 2].map(() => Math.floor(Math.random() * 10)); x.target = ds.join(' '); x.answers = [ds.map(d => NUMS[d]).join(' ')]; }
  return x;
}

// ===== Topic-tagged item pool (for the bridge game) =====================
// Separate from the legacy DECKS. ALL_ITEMS is flattened from
// window.LESSONS[].items — see games/shared/public/lessons.js.

export const ALL_ITEMS: Item[] = LESSONS.flatMap(l => l.items || []);

export const TOPICS: ReadonlyArray<{ slug: TopicSlug | 'random'; label: string; hint: string }> = [
  { slug: 'greetings',       label: 'Powitania',           hint: 'greetings' },
  { slug: 'classroom',       label: 'Na lekcji',           hint: 'classroom' },
  { slug: 'intro',           label: 'Poznajmy się',        hint: 'introductions' },
  { slug: 'numbers',         label: 'Liczby',              hint: '0 – 100' },
  { slug: 'days-colors',     label: 'Dni i kolory',        hint: 'days, colors' },
  { slug: 'months-seasons',  label: 'Miesiące i pory roku',hint: 'months, seasons' },
  { slug: 'weather',         label: 'Pogoda',              hint: 'weather' },
  { slug: 'time',            label: 'Godzina',             hint: 'telling the time' },
  { slug: 'shopping',        label: 'Zakupy i podróż',     hint: 'shopping, travel' },
  { slug: 'random',          label: 'Losowo',              hint: 'everything, mixed' },
] as const;

export function itemsFor(topic: TopicSlug | 'random'): Item[] {
  if (topic === 'random') return ALL_ITEMS.slice();
  return ALL_ITEMS.filter(it => it.topic === topic);
}

/** Convert an Item into the Question shape consumed by the game loop. */
export function itemToQuestion(it: Item): Question {
  return {
    id: it.id,
    deck: 'bridge-' + it.topic,
    prompt: it.big ? 'Przeczytaj, proszę:' : ASK_PL,
    promptEn: it.big ? 'Read it, please:' : ASK_EN,
    target: it.en,
    answers: it.pl,
    strict: !!it.strict,
    big: !!it.big,
  };
}
