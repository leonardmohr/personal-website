// Bitmap pixel font with Polish diacritics.
// Glyph spec: "startRow:row/row/..." rows 0..8 (0-6 cap height, 7-8 descender). Accents drawn in rows -2..-1.
import type { Ctx } from './types';

const GLYPH_SRC: Record<string, string> = {
  'A':'0:.###./#...#/#...#/#####/#...#/#...#/#...#',
  'B':'0:####./#...#/#...#/####./#...#/#...#/####.',
  'C':'0:.###./#...#/#..../#..../#..../#...#/.###.',
  'D':'0:####./#...#/#...#/#...#/#...#/#...#/####.',
  'E':'0:#####/#..../#..../####./#..../#..../#####',
  'F':'0:#####/#..../#..../####./#..../#..../#....',
  'G':'0:.###./#...#/#..../#.###/#...#/#...#/.####',
  'H':'0:#...#/#...#/#...#/#####/#...#/#...#/#...#',
  'I':'0:###/.#./.#./.#./.#./.#./###',
  'J':'0:..###/...#./...#./...#./#..#./#..#./.##..',
  'K':'0:#...#/#..#./#.#../##.../#.#../#..#./#...#',
  'L':'0:#..../#..../#..../#..../#..../#..../#####',
  'M':'0:#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
  'N':'0:#...#/##..#/##..#/#.#.#/#..##/#..##/#...#',
  'O':'0:.###./#...#/#...#/#...#/#...#/#...#/.###.',
  'P':'0:####./#...#/#...#/####./#..../#..../#....',
  'Q':'0:.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
  'R':'0:####./#...#/#...#/####./#.#../#..#./#...#',
  'S':'0:.####/#..../#..../.###./....#/....#/####.',
  'T':'0:#####/..#../..#../..#../..#../..#../..#..',
  'U':'0:#...#/#...#/#...#/#...#/#...#/#...#/.###.',
  'V':'0:#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
  'W':'0:#...#/#...#/#...#/#.#.#/#.#.#/#.#.#/.#.#.',
  'X':'0:#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  'Y':'0:#...#/#...#/.#.#./..#../..#../..#../..#..',
  'Z':'0:#####/....#/...#./..#../.#.../#..../#####',
  'Ł':'0:.#.../.#.../.##../##.../.#.../.#.../.####',
  'a':'2:.###./....#/.####/#...#/.####',
  'b':'0:#..../#..../####./#...#/#...#/#...#/####.',
  'c':'2:.###/#.../#.../#.../.###',
  'd':'0:....#/....#/.####/#...#/#...#/#...#/.####',
  'e':'2:.###./#...#/#####/#..../.###.',
  'f':'0:..##/.#../####/.#../.#../.#../.#..',
  'g':'2:.####/#...#/#...#/#...#/.####/....#/.###.',
  'h':'0:#..../#..../####./#...#/#...#/#...#/#...#',
  'i':'0:#/./#/#/#/#/#',
  'j':'0:..#/.../..#/..#/..#/..#/..#/#.#/.#.',
  'k':'0:#.../#.../#..#/#.#./##../#.#./#..#',
  'l':'0:#/#/#/#/#/#/#',
  'ł':'0:.#./.#./.##/##./.#./.#./.#.',
  'm':'2:##.#./#.#.#/#.#.#/#.#.#/#.#.#',
  'n':'2:###./#..#/#..#/#..#/#..#',
  'o':'2:.##./#..#/#..#/#..#/.##.',
  'p':'2:###./#..#/#..#/#..#/###./#.../#...',
  'q':'2:.###/#..#/#..#/#..#/.###/...#/...#',
  'r':'2:#.##/##../#.../#.../#...',
  's':'2:.###/#.../.##./...#/###.',
  't':'0:.#./.#./###/.#./.#./.#./..#',
  'u':'2:#..#/#..#/#..#/#..#/.###',
  'v':'2:#...#/#...#/#...#/.#.#./..#..',
  'w':'2:#...#/#...#/#.#.#/#.#.#/.#.#.',
  'x':'2:#...#/.#.#./..#../.#.#./#...#',
  'y':'2:#..#/#..#/#..#/#..#/.###/...#/.##.',
  'z':'2:####/..#./.#../#.../####',
  '0':'0:.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
  '1':'0:..#../.##../..#../..#../..#../..#../.###.',
  '2':'0:.###./#...#/....#/...#./..#../.#.../#####',
  '3':'0:#####/...#./..#../...#./....#/#...#/.###.',
  '4':'0:...#./..##./.#.#./#..#./#####/...#./...#.',
  '5':'0:#####/#..../####./....#/....#/#...#/.###.',
  '6':'0:..##./.#.../#..../####./#...#/#...#/.###.',
  '7':'0:#####/....#/...#./..#../.#.../.#.../.#...',
  '8':'0:.###./#...#/#...#/.###./#...#/#...#/.###.',
  '9':'0:.###./#...#/#...#/.####/....#/...#./.##..',
  '.':'6:#', ',':'6:.#/#.', '!':'0:#/#/#/#/#/./#', '?':'0:.###./#...#/....#/...#./..#../...../..#..',
  ':':'3:#/././#', ';':'3:.#/../../.#/#.', '-':'3:###', "'":'0:#/#', '"':'0:#.#/#.#',
  '„':'6:#.#/#.#', '”':'0:#.#/#.#', '“':'0:#.#/#.#', '’':'0:#/#', '‘':'0:#/#',
  '(':'0:.#/#./#./#./#./#./.#', ')':'0:#./.#/.#/.#/.#/.#/#.', '/':'0:..#/..#/.#./.#./.#./#../#..',
  '+':'2:.#./###/.#.', '=':'2:###/.../###', '*':'1:#.#/.#./#.#', '_':'7:####', '%':'0:##..#/##.#./...#./..#../.#.../.#.##/#..##',
  '►':'0:#.../##../###./####/###./##../#...', '◄':'0:...#/..##/.###/####/.###/..##/...#', '…':'6:#.#.#', '▼':'2:#####/.###./..#..', '▲':'2:..#../.###./#####',
  '★':'1:..#../.###./#####/.###./.#.#.', '·':'3:#', '×':'2:#.#/.#./#.#', '–':'3:####', '—':'3:#####',
  '<':'1:..#/.#./#../.#./..#', '>':'1:#../.#./..#/.#./#..', '#':'1:.#.#./#####/.#.#./#####/.#.#.',
  '♥':'1:.#.#./#####/#####/.###./..#..', '♪':'0:..##/..#./..#./..#./###./##..',
  '↵':'2:....#/....#/.#..#/#####/.#...',
};

const COMPOSE: Record<string, [string, string]> = {
  'ą':['a','og'],'ę':['e','og'],'ć':['c','ac'],'ń':['n','ac'],'ó':['o','ac'],'ś':['s','ac'],'ź':['z','ac'],'ż':['z','dot'],
  'Ą':['A','og'],'Ę':['E','og'],'Ć':['C','ac'],'Ń':['N','ac'],'Ó':['O','ac'],'Ś':['S','ac'],'Ź':['Z','ac'],'Ż':['Z','dot'],
  'é':['e','ac'],'á':['a','ac'],'í':['i','ac'],'ú':['u','ac'],'É':['E','ac'],'ñ':['n','dot'],
};

interface Glyph { w: number; px: Array<[number, number]>; top: number }

export const FONT: Record<string, Glyph> = {};

(function buildFont(){
  function parse(spec: string): Glyph {
    const [start, rest] = spec.split(':');
    const rows = rest.split('/');
    const w = Math.max(...rows.map((r: string) => r.length));
    const px: Array<[number, number]> = [];
    rows.forEach((r: string, i: number) => { for (let x = 0; x < r.length; x++) if (r[x] === '#') px.push([x, +start + i]); });
    return { w, px, top: +start };
  }
  for (const ch in GLYPH_SRC) FONT[ch] = parse(GLYPH_SRC[ch]);
  for (const ch in COMPOSE) {
    const [base, mark] = COMPOSE[ch];
    const b = FONT[base]; if (!b) continue;
    const g: Glyph = { w: b.w, px: b.px.slice(), top: b.top };
    const t = b.top;
    if (mark === 'ac') { const cx = Math.floor((b.w - 1) / 2); g.px.push([cx + 1, t - 2], [cx, t - 1]); }
    if (mark === 'dot') { const cx = Math.floor(b.w / 2); g.px.push([cx, t - 2]); }
    if (mark === 'og') { g.px.push([b.w - 2, 7], [b.w - 1, 8]); }
    FONT[ch] = g;
  }
  FONT[' '] = { w: 3, px: [], top: 0 };
})();

export const LINE_H = 13;

const glyphCache = new Map<string, HTMLCanvasElement>();
function glyphCanvas(ch: string, color: string): HTMLCanvasElement {
  const key = ch + '|' + color;
  const existing = glyphCache.get(key);
  if (existing) return existing;
  const g = FONT[ch] || FONT['?'];
  const c = document.createElement('canvas');
  c.width = Math.max(1, g.w); c.height = 11;
  const x = c.getContext('2d')!;
  x.fillStyle = color;
  for (const [px, py] of g.px) x.fillRect(px, py + 2, 1, 1);
  glyphCache.set(key, c);
  return c;
}

export const TEXT_COLORS: Record<string, [string, string]> = {
  n: ['#404048', '#d0d0c8'],
  r: ['#e03838', '#f8c0b0'],
  b: ['#3058c8', '#b8c8f0'],
  g: ['#287838', '#b0e0b0'],
  h: ['#7080a8', '#dde2ee'],
  w: ['#f8f8f8', '#606070'],
  y: ['#f8d838', '#705810'],
  k: ['#202028', '#a0a0a8'],
};

// Tokenize "{r}text{n}" color markup
export function tokens(str: string): Array<{ c?: string; ch?: string }> {
  const out: Array<{ c?: string; ch?: string }> = [];
  let i = 0;
  while (i < str.length) {
    if (str[i] === '{' && str[i + 2] === '}' && TEXT_COLORS[str[i + 1]]) { out.push({ c: str[i + 1] }); i += 3; continue; }
    out.push({ ch: str[i] }); i++;
  }
  return out;
}

export function charW(ch: string): number { const g = FONT[ch] || FONT['?']; return g.w + 1; }

export function measure(str: string): number {
  let w = 0;
  for (const t of tokens(str)) if (t.ch) w += charW(t.ch);
  return Math.max(0, w - 1);
}

export function stripTags(str: string): string { return str.replace(/\{[a-z]\}/g, ''); }

export function drawText(ctx: Ctx, str: string, x: number, y: number, colKey: string = 'n', opts: any = {}): number {
  let cx = x; let col = colKey; const shadow = opts.shadow !== false;
  const scale = opts.scale || 1;
  let count = 0; const limit = opts.limit ?? Infinity;
  for (const t of tokens(str)) {
    if (t.c) { col = (t.c === 'n') ? colKey : t.c; continue; }
    if (count >= limit) break;
    const [fg, sh] = TEXT_COLORS[col] || TEXT_COLORS.n;
    const ch = t.ch!;
    if (ch !== ' ') {
      const gfg = glyphCanvas(ch, opts.color || fg);
      if (shadow) {
        const gsh = glyphCanvas(ch, opts.shadowColor || sh);
        ctx.drawImage(gsh, cx + scale, y + scale - 2 * scale, gsh.width * scale, gsh.height * scale);
      }
      ctx.drawImage(gfg, cx, y - 2 * scale, gfg.width * scale, gfg.height * scale);
    }
    cx += charW(ch) * scale; count++;
  }
  return cx;
}

export function wrapText(str: string, maxW: number): string[] {
  const lines: string[] = []; const paras = str.split('\n');
  for (const p of paras) {
    const words = p.split(' ');
    let line = ''; let lineW = 0; let curCol = 'n';
    for (const w of words) {
      const ww = measure(w);
      const add = line ? 4 + ww : ww;
      if (line && lineW + add > maxW) {
        lines.push(line);
        line = (curCol !== 'n' ? '{' + curCol + '}' : '') + w; lineW = ww;
      } else { line = line ? line + ' ' + w : w; lineW += add; }
      const m = w.match(/\{([a-z])\}(?!.*\{[a-z]\})/);
      if (m) curCol = m[1];
    }
    lines.push(line);
  }
  return lines;
}

export function visibleLen(str: string): number { return tokens(str).filter(t => t.ch).length; }
