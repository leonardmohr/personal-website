// Shared types for the game. Keep intentionally loose — the port from JS
// prefers correctness-by-preservation over strict typing.

export type Ctx = CanvasRenderingContext2D;

export interface Lesson {
  id?: string;
  date?: string;
  title?: string;
  phrases?: Array<[string, string[]]>;
  objColors?: Array<[string, string, string]>;
  sentences?: Array<[string, string[]]>;
  items?: Item[];
}

export type Difficulty = 1 | 2 | 3 | 4 | 5;

export type TopicSlug =
  | 'greetings' | 'classroom' | 'intro' | 'numbers'
  | 'days-colors' | 'months-seasons' | 'weather' | 'time' | 'shopping';

export interface Item {
  id: string;
  topic: TopicSlug;
  difficulty: Difficulty;
  en: string;
  pl: string[];
  strict?: boolean;
  big?: boolean;
}

export interface Question {
  id?: string;
  deck?: string;
  prompt: string;
  promptEn: string;
  strict?: boolean;
  target?: string;
  answers: string[];
  hint?: string;
  swatch?: string;
  example?: string;
  wcheck?: boolean;
  big?: boolean;
  dynamic?: 'today' | 'seq';
  [k: string]: any;
}

export interface Species {
  nom: string;
  voc: string;
  g: 'm' | 'f' | 'n';
  move: string;
  moveEn: string;
  desc: string;
  descEn: string;
  deck?: string;
}

declare global {
  interface Window {
    LESSONS?: Lesson[];
    __G?: unknown;
    __lastAns?: any;
    webkitAudioContext?: typeof AudioContext;
  }
}
