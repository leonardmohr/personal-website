// Answer checking: normalization, Levenshtein tolerance, diacritic stripping,
// and the primary {res, ans, diff, why} verdict.
import type { Question } from './types';

export function norm(s: string): string {
  return (s || '').toLowerCase().normalize('NFC')
    .replace(/[.,!?¡¿;:„”“"'’‘«»()\-–—…]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

export const DIA: Record<string, string> = { 'ą':'a','ć':'c','ę':'e','ł':'l','ń':'n','ó':'o','ś':'s','ź':'z','ż':'z' };

export function strip(s: string): string {
  return s.replace(/[ąćęłńóśźż]/g, c => DIA[c]);
}

export function lev(a: string, b: string): number {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  let prev = [...Array(n + 1).keys()];
  for (let i = 1; i <= m; i++) {
    const cur: number[] = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

export interface CheckResult {
  res: 'ok' | 'almost' | 'wrong' | 'empty';
  ans?: string;
  why?: 'dia' | 'typo';
  diff?: string;
}

export function checkAnswer(input: string, qq: Question): CheckResult {
  const n = norm(input);
  if (!n) return { res: 'empty' };
  const A = qq.answers;
  for (const a of A) if (norm(a) === n) return { res: 'ok', ans: a };
  const sn = strip(n);
  for (const a of A) if (strip(norm(a)) === sn) return { res: 'almost', why: 'dia', ans: a, diff: diffMark(n, norm(a)) };
  if (!qq.strict) {
    for (const a of A) {
      const na = norm(a);
      const tol = na.length >= 14 ? 2 : na.length >= 6 ? 1 : 0;
      if (tol && lev(strip(na), sn) <= tol) return { res: 'almost', why: 'typo', ans: a, diff: diffMark(n, na) };
    }
  }
  return { res: 'wrong', ans: A[0] };
}

// mark letters of the correct answer that the player got wrong in red
export function diffMark(user: string, ans: string): string {
  if (user.length !== ans.length) return ans;
  let out = ''; let red = false;
  for (let i = 0; i < ans.length; i++) {
    const bad = user[i] !== ans[i];
    if (bad && !red) { out += '{r}'; red = true; }
    if (!bad && red) { out += '{n}'; red = false; }
    out += ans[i];
  }
  if (red) out += '{n}';
  return out;
}

/** "Dzień dobry" → "D____ d____" — first letter of every word, rest as _. */
export function hintFor(ans: string): string {
  return ans.split(' ').map(w => w ? w[0] + '_'.repeat(w.length - 1) : '').join(' ');
}
