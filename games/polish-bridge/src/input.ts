// Typed-answer input for the bridge game. Simpler than the adventure's engine —
// there's only one question at a time and no d-pad.
import { mountDiacriticStrip } from '../../shared/src/touch-controls';

const ALT_MAP: Record<string, string> = {
  KeyA: 'ą', KeyC: 'ć', KeyE: 'ę', KeyL: 'ł', KeyN: 'ń', KeyO: 'ó', KeyS: 'ś', KeyX: 'ź', KeyZ: 'ż',
};

export interface TypingState {
  active: boolean;
  value: string;
  focused: boolean;
}

export class InputController {
  readonly screen: HTMLCanvasElement;
  readonly typein: HTMLInputElement;
  state: TypingState = { active: false, value: '', focused: false };

  private resolver: ((v: string | null) => void) | null = null;

  constructor() {
    this.screen = document.getElementById('screen') as HTMLCanvasElement;
    this.typein = document.getElementById('typein') as HTMLInputElement;
    this.wire();
  }

  private wire() {
    // Canvas tap → focus the typing box when a prompt is active.
    this.screen.addEventListener('pointerdown', () => {
      if (this.state.active) this.focus();
      else if (this.resolver) this.openAndFocus();
    });

    // Window keydown: Enter opens the prompt when not yet open.
    window.addEventListener('keydown', e => {
      if (document.activeElement === this.typein) return;
      if ((e.key === 'Enter' || e.code === 'Space') && !this.state.active && this.resolver) {
        e.preventDefault();
        this.openAndFocus();
      }
    });

    // Input field key handling.
    this.typein.addEventListener('keydown', e => {
      if (!this.state.active) { e.preventDefault(); return; }
      if (e.altKey && ALT_MAP[e.code]) {
        e.preventDefault();
        let ch = ALT_MAP[e.code]; if (e.shiftKey) ch = ch.toUpperCase();
        this.insert(ch); return;
      }
      if (e.key === 'Enter')  { e.preventDefault(); this.submit();  return; }
      if (e.key === 'Escape') { e.preventDefault(); this.cancel();  return; }
      if (e.key === 'Tab')    { e.preventDefault(); return; }
    });
    this.typein.addEventListener('input', () => { this.state.value = this.typein.value; });
    this.typein.addEventListener('focus',  () => { this.state.focused = true;  });
    this.typein.addEventListener('blur',   () => { this.state.focused = false; });

    mountDiacriticStrip({ onInsert: ch => { if (this.state.active) { this.insert(ch); this.focus(); } } });
  }

  /**
   * Open a typed-answer prompt. Resolves with the string the user submits, or
   * null on cancel/forceCancel (Esc or game-driven timeout).
   */
  askWithCancel(): Promise<string | null> {
    return new Promise(res => {
      this.resolver = res;
      this.openAndFocus();
    });
  }

  /** Called by the game loop when the drift timer hits zero. Same outcome as Esc. */
  forceCancel() {
    if (!this.resolver) return;
    this.close();
    const r = this.resolver; this.resolver = null; r(null);
  }

  /** Wait for any Enter/Space press or canvas tap. Does not open the keyboard. */
  waitForContinue(): Promise<void> {
    return new Promise(res => {
      const done = () => { window.removeEventListener('keydown', k); this.screen.removeEventListener('pointerdown', p); res(); };
      const k = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); done(); } };
      const p = () => done();
      window.addEventListener('keydown', k);
      this.screen.addEventListener('pointerdown', p);
    });
  }

  /**
   * Menu navigation. The caller owns the cursor and renders it; this method
   * publishes cursor changes via the onChange callback and resolves with the
   * final selected index on Enter / Space / click.
   *
   * Keyboard: ArrowUp / ArrowDown / W / S cycle the cursor; Enter / Space selects.
   * Touch:    a canvas tap advances the cursor by one; a second tap within
   *           400ms on the SAME option selects it.
   */
  waitMenuChoice(count: number, onChange: (cursor: number) => void): Promise<number> {
    return new Promise(res => {
      if (count <= 0) { res(0); return; }
      let cursor = 0;
      let lastTap = 0;
      const emit = () => onChange(cursor);
      emit();

      const done = (pick: number) => {
        window.removeEventListener('keydown', k);
        this.screen.removeEventListener('pointerdown', p);
        res(pick);
      };
      const k = (e: KeyboardEvent) => {
        if (e.key === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); cursor = (cursor + 1) % count; emit(); return; }
        if (e.key === 'ArrowUp'   || e.code === 'KeyW') { e.preventDefault(); cursor = (cursor + count - 1) % count; emit(); return; }
        if (e.key === 'ArrowRight'|| e.code === 'KeyD') { e.preventDefault(); cursor = (cursor + 1) % count; emit(); return; }
        if (e.key === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); cursor = (cursor + count - 1) % count; emit(); return; }
        if (e.key === 'Enter' || e.code === 'Space')    { e.preventDefault(); done(cursor); return; }
      };
      const p = () => {
        const now = performance.now();
        if (now - lastTap < 400) { done(cursor); return; }
        lastTap = now;
        cursor = (cursor + 1) % count;
        emit();
      };
      window.addEventListener('keydown', k);
      this.screen.addEventListener('pointerdown', p);
    });
  }

  private openAndFocus() {
    this.state.active = true; this.state.value = '';
    this.typein.value = '';
    document.body.classList.add('typing');
    this.placeOverCanvas();
    this.focus();
  }

  private placeOverCanvas() {
    // Full-width strip at the bottom third of the canvas; CSS absolute-positions
    // inside .screen-wrap.
    this.typein.style.display = 'block';
    this.typein.style.left   = '5%';
    this.typein.style.width  = '90%';
    this.typein.style.top    = '65%';
    this.typein.style.height = '20%';
  }

  focus() {
    try { this.typein.focus({ preventScroll: true } as any); } catch { this.typein.focus(); }
  }

  private insert(ch: string) {
    const s = this.typein.selectionStart ?? this.typein.value.length;
    const e = this.typein.selectionEnd ?? s;
    this.typein.value = this.typein.value.slice(0, s) + ch + this.typein.value.slice(e);
    this.typein.setSelectionRange(s + ch.length, s + ch.length);
    this.state.value = this.typein.value;
  }

  private submit() {
    if (!this.resolver) return;
    const v = this.typein.value;
    this.close();
    const r = this.resolver; this.resolver = null; r(v);
  }

  private cancel() {
    if (!this.resolver) return;
    this.close();
    const r = this.resolver; this.resolver = null; r(null);
  }

  private close() {
    this.state.active = false; this.state.value = '';
    this.typein.value = ''; this.typein.blur();
    this.typein.style.display = 'none';
    document.body.classList.remove('typing');
  }
}
