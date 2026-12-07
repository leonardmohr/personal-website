// Difficulty curve for the bridge game.
//
// The game is 5 levels × 10 bridges = 50 bridges. The 10th bridge of each
// level (indices 9, 19, 29, 39, 49) is a boss gauntlet. Each level has its
// own difficulty window, and within a level items are picked easiest-first.
import { ALL_ITEMS, itemsFor, itemToQuestion } from './content';
import type { Item, Question, TopicSlug, Difficulty } from './types';

export const LEVELS = 5;
export const BRIDGES_PER_LEVEL = 10;
export const FINAL_BRIDGE = LEVELS * BRIDGES_PER_LEVEL; // 50
export const BOSS_QUESTIONS = 5;

/** Level number 1..5 for the given bridge index (0..49). */
export function levelOf(bridgeIndex: number): number {
  return Math.min(LEVELS, Math.floor(bridgeIndex / BRIDGES_PER_LEVEL) + 1);
}

/** Position within the current level, 0..9. */
export function posInLevel(bridgeIndex: number): number {
  return bridgeIndex % BRIDGES_PER_LEVEL;
}

/** Is this bridge a boss gauntlet? */
export function isBossBridge(bridgeIndex: number): boolean {
  // The LAST bridge of each level is a boss: indices 9, 19, 29, 39, 49.
  return posInLevel(bridgeIndex) === BRIDGES_PER_LEVEL - 1;
}

/** Per-level difficulty window. */
export function difficultyWindow(level: number): { min: Difficulty; max: Difficulty } {
  switch (level) {
    case 1: return { min: 1, max: 2 };
    case 2: return { min: 1, max: 3 };
    case 3: return { min: 2, max: 3 };
    case 4: return { min: 2, max: 4 };
    case 5: return { min: 3, max: 5 };
    default: return { min: 1, max: 5 };
  }
}

/** Clamp a pool to a difficulty window, with graceful fallback when empty. */
function withinWindow(pool: Item[], min: Difficulty, max: Difficulty): Item[] {
  const narrow = pool.filter(it => it.difficulty >= min && it.difficulty <= max);
  if (narrow.length) return narrow;
  // Fall back: widen in both directions until we have items.
  for (let widen = 1; widen <= 4; widen++) {
    const widened = pool.filter(
      it => it.difficulty >= Math.max(1, min - widen) && it.difficulty <= Math.min(5, max + widen),
    );
    if (widened.length) return widened;
  }
  return pool;
}

/** Sort items by difficulty asc; stable within same difficulty. */
function byDifficultyAsc(items: Item[]): Item[] {
  return items.slice().sort((a, b) => a.difficulty - b.difficulty);
}

/** Pick a non-boss bridge question — the primary game-loop call. */
export function pickBridgeQuestion(opts: {
  bridgeIndex: number;
  topic: TopicSlug | 'random';
}): Question {
  const { bridgeIndex, topic } = opts;
  const lvl = levelOf(bridgeIndex);
  const { min, max } = difficultyWindow(lvl);

  const pool = withinWindow(itemsFor(topic), min, max);
  if (!pool.length) {
    // Absolute worst case: nothing in the whole corpus. Keep the game from crashing.
    return itemToQuestion({ id: 'fallback', topic: 'greetings', difficulty: 1, en: 'Hi', pl: ['Cześć'], strict: true });
  }

  // Step through easiest→hardest as the player progresses within the level,
  // then round-robin within the same difficulty bucket. Add a tiny random
  // offset so repeated runs don't feel identical.
  const sorted = byDifficultyAsc(pool);
  const pos = posInLevel(bridgeIndex);                    // 0..9  (we never ask this on the boss slot)
  // Map posInLevel 0..8 onto sorted indices; last-slot (9) is boss, skipped here.
  const stride = Math.max(1, Math.floor(sorted.length / (BRIDGES_PER_LEVEL - 1)) || 1);
  const base = Math.min(sorted.length - 1, pos * stride);
  const jitter = Math.floor(Math.random() * Math.min(3, Math.max(1, sorted.length - base)));
  const idx = Math.min(sorted.length - 1, base + jitter);
  return itemToQuestion(sorted[idx]);
}

/** Pick the 5 boss questions: the hardest items of the current level's window. */
export function pickBossQuestions(level: number, topic: TopicSlug | 'random'): Question[] {
  const { min, max } = difficultyWindow(level);
  const pool = withinWindow(itemsFor(topic), min, max);
  const sorted = byDifficultyAsc(pool).reverse(); // hardest first

  // Prefer the top of the window, but shuffle a little so each boss feels fresh.
  const topSlice = sorted.slice(0, Math.min(sorted.length, BOSS_QUESTIONS * 3));
  // Shuffle topSlice
  for (let i = topSlice.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [topSlice[i], topSlice[j]] = [topSlice[j], topSlice[i]];
  }
  const picks = topSlice.slice(0, BOSS_QUESTIONS);

  // If we somehow got fewer than 5, pad from the full pool.
  while (picks.length < BOSS_QUESTIONS && ALL_ITEMS.length) {
    picks.push(ALL_ITEMS[Math.floor(Math.random() * ALL_ITEMS.length)]);
  }
  return picks.map(itemToQuestion);
}

/** Returned by {@link bossFor} — stays exported so consumers can type the result. */
export interface BossInfo {
  level: number;
  name: string;
  nameEn: string;
  color: string;      // primary sprite color
  accent: string;     // secondary sprite color
}

const BOSSES: readonly BossInfo[] = [
  { level: 1, name: 'PIEROŻEK XL', nameEn: 'Giant Dumpling',  color: '#f0d890', accent: '#b89050' },
  { level: 2, name: 'DZIONEK XL',  nameEn: 'Giant Day',       color: '#f8d040', accent: '#d08020' },
  { level: 3, name: 'CYFERKA XL',  nameEn: 'Giant Number',    color: '#60b8f0', accent: '#3070c0' },
  { level: 4, name: 'BURZA',       nameEn: 'The Storm',       color: '#8898b8', accent: '#404860' },
  { level: 5, name: 'SMOK WAWELSKI',nameEn: 'Wawel Dragon',   color: '#60c060', accent: '#206020' },
];

export function bossFor(level: number): BossInfo {
  return BOSSES[Math.max(0, Math.min(BOSSES.length - 1, level - 1))];
}
