// Shared mutable state. Importing modules read/write these objects directly.

export const SW = 240;
export const SH = 160;
export const IS_TOUCH = matchMedia('(pointer: coarse)').matches;

export const CANCEL: unique symbol = Symbol('cancel') as any;
export type CancelT = typeof CANCEL;

export const GAME: any = {
  mode: 'title', frame: 0, map: null, mapId: null,
  player: {
    x: 2, y: 3, dir: 'down', mx: 0, my: 0, moving: false, prog: 0, step: 0, anim: 0,
    def: { hair: '#5a3a28', shirt: '#3c78d8', pants: '#2c3450', cap: true, capColor: '#e84848' },
  },
  flags: {}, team: [], items: { paczek: 3, pierogi: 0 }, coins: 50, stickers: [], badge: false, name: 'Leo',
  seen: {}, caught: {}, stats: {}, correct: 0, answered: 0, steps: 0,
  opts: { hints: true, music: true, sfx: true, speed: 1 },
  fade: 0, busy: false, flash: 0, shake: 0, wipe: 0, emotes: [],
};

export const BT: any = {};

export const UI: any = {
  box: null, input: null, menu: null, toast: null, toastT: 0, icon: null, screen: null,
};

// Input state (shared with engine)
export const held: Record<string, boolean> = {};
export const pressed: Set<string> = new Set();
