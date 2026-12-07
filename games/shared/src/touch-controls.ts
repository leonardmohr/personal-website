// Floating overlay touch controls + Polish diacritic quick-input strip.
// Mounts DOM elements once; caller passes the shared key-state refs so pointer
// events feed into the same `pressed` set the keyboard handlers use.

interface TouchWiring {
  // Set/record that the main game loop reads. Button names: up/down/left/right/a/b/start.
  held: Record<string, boolean>;
  pressed: Set<string>;
  // Called on first interaction to kick audio contexts.
  onFirstTouch?: () => void;
}

interface DiacriticWiring {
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
  // Opts the page into no-text-selection / no-callout on touch devices (see
  // style.css): iOS otherwise turns a long press on a button into a text
  // selection, steals the touch, and the button never sees its pointerup.
  body.classList.add('has-touch-controls');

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
  const on = (t: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
    t.addEventListener(type, fn, opts);
    listeners.push(() => t.removeEventListener(type, fn, opts));
  };

  // Cancelling touchstart (non-passive) is what actually stops iOS from
  // starting a long-press selection, the magnifier, or double-tap zoom on the
  // controls; preventDefault on pointerdown alone does not. Pointer events
  // still fire normally.
  const block = (e: Event) => { if (e.cancelable) e.preventDefault(); };
  for (const root of roots) {
    on(root, 'touchstart', block, { passive: false });
    on(root, 'contextmenu', block);
    on(root, 'selectstart', block);
  }

  // Safety net: if the OS ever swallows a release (app switch, notification,
  // gesture takeover), let go of everything so no direction sticks.
  const releaseAll = () => {
    for (const k in w.held) w.held[k] = false;
    roots.forEach(r => r.querySelectorAll('button.on').forEach(el => el.classList.remove('on')));
  };
  on(window, 'blur', releaseAll);
  on(document, 'visibilitychange', () => { if (document.hidden) releaseAll(); });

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
      on(el, 'pointerdown', down);
      for (const t of ['pointerup', 'pointerleave', 'pointercancel', 'lostpointercapture', 'touchend', 'touchcancel']) on(el, t, up);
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
