// Floating overlay touch controls + Polish diacritic quick-input strip.
// Mounts DOM elements once; caller passes the shared key-state refs so pointer
// events feed into the same `pressed` set the keyboard handlers use.

export interface TouchWiring {
  // Set/record that the main game loop reads. Button names: up/down/left/right/a/b/start.
  held: Record<string, boolean>;
  pressed: Set<string>;
  // Called on first interaction to kick audio contexts.
  onFirstTouch?: () => void;
}

export interface DiacriticWiring {
  // Called when a diacritic button is tapped. Caller is responsible for
  // inserting it into the typed input and refocusing it.
  onInsert: (ch: string) => void;
}

const DIACRITICS = ['ą', 'ć', 'ę', 'ł', 'ń', 'ó', 'ś', 'ź', 'ż'];

/**
 * Mount a floating d-pad (bottom-left), A/B cluster (bottom-right), and a
 * START pill (top-right). They are visible only on coarse-pointer devices via
 * CSS media query. Returns a dispose() for cleanup (unused in practice).
 */
export function mountDpadControls(w: TouchWiring): () => void {
  const body = document.body;

  const dpad = document.createElement('div'); dpad.className = 'touch dpad';
  dpad.innerHTML = `
    <div class="mid"></div>
    <button data-btn="up"    aria-label="Up"></button>
    <button data-btn="down"  aria-label="Down"></button>
    <button data-btn="left"  aria-label="Left"></button>
    <button data-btn="right" aria-label="Right"></button>`;
  body.appendChild(dpad);

  const ab = document.createElement('div'); ab.className = 'touch ab';
  ab.innerHTML = `
    <button data-btn="b" aria-label="B">B</button>
    <button data-btn="a" aria-label="A">A</button>`;
  body.appendChild(ab);

  const start = document.createElement('div'); start.className = 'touch start';
  start.innerHTML = `<button data-btn="start" aria-label="Menu">MENU</button>`;
  body.appendChild(start);

  const roots = [dpad, ab, start];
  const listeners: Array<() => void> = [];

  for (const root of roots) {
    root.querySelectorAll<HTMLButtonElement>('button[data-btn]').forEach(el => {
      const b = el.dataset.btn!;
      const down = (e: Event) => {
        e.preventDefault();
        w.onFirstTouch?.();
        if (!w.held[b]) w.pressed.add(b);
        w.held[b] = true;
        el.classList.add('on');
      };
      const up = () => { w.held[b] = false; el.classList.remove('on'); };
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointerleave', up);
      el.addEventListener('pointercancel', up);
      listeners.push(() => {
        el.removeEventListener('pointerdown', down);
        el.removeEventListener('pointerup', up);
        el.removeEventListener('pointerleave', up);
        el.removeEventListener('pointercancel', up);
      });
    });
  }

  return () => { listeners.forEach(fn => fn()); roots.forEach(r => r.remove()); };
}

/**
 * Mount the Polish diacritics quick-input strip. It's always in the DOM but
 * hidden unless `document.body.classList.contains('typing')`.
 */
export function mountDiacriticStrip(w: DiacriticWiring): () => void {
  const strip = document.createElement('div');
  strip.className = 'diacritics';
  strip.setAttribute('role', 'toolbar');
  strip.setAttribute('aria-label', 'Polish letters');
  for (const ch of DIACRITICS) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.ch = ch; b.textContent = ch;
    strip.appendChild(b);
  }
  document.body.appendChild(strip);

  const onPointer = (e: Event) => {
    e.preventDefault();
    const t = e.target as HTMLElement;
    if (t.dataset?.ch) w.onInsert(t.dataset.ch);
  };
  strip.addEventListener('pointerdown', onPointer);

  return () => {
    strip.removeEventListener('pointerdown', onPointer);
    strip.remove();
  };
}
