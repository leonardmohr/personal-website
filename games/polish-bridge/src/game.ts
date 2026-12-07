// Bridge-game state machine. Side-scrolling arcade: leap across voids over a
// fiery pit. Wrong answer or timeout = fall (-1 life). 3 lives. Boss gauntlet
// at the end of each of 5 levels. Defeat the final boss (Smok Wawelski) to
// rescue the princess.
import { checkAnswer } from '../../shared/src/answer-check';
import {
  pickBridgeQuestion, pickBossQuestions, FINAL_BRIDGE,
  levelOf, isBossBridge, bossFor, BRIDGES_PER_LEVEL, BOSS_QUESTIONS,
} from '../../shared/src/difficulty';
import { TOPICS } from '../../shared/src/content';
import type { Question, Ctx, TopicSlug } from '../../shared/src/types';
import { InputController } from './input';
import { SFX } from './audio';
import {
  SW, SH, BRIDGE_W, BRIDGE_TOP_Y, BASE_GAP, GAP_GROWTH, MAX_GAP, PLAYER_SCREEN_X, FLAME_PEAK_Y,
  bridgeLeftX,
  drawCave, drawPit, drawBridge, drawBridgePrompt, drawPlayer, drawLives, drawScore, drawTimerBar,
  drawBanner, drawParticles, drawGameOver, drawLetterTemplate,
  drawStartMenu, drawCastleBackdrop, drawBoss, drawBossHud, drawBossPrompt, drawBossDefeat,
  drawLevelLabel, drawPrincessScreen, drawPauseOverlay,
  type Particle, type BossRenderOpts, type MenuOption, type PrincessStats,
} from './render';

type Phase =
  | 'menu'
  | 'waiting' | 'leaping' | 'landing' | 'falling' | 'respawn'
  | 'boss' | 'bossDefeat'
  | 'gameover'
  | 'princess';

const START_LIVES = 3;
const LEAP_FRAMES = 22;
const LAND_FRAMES = 8;
const FALL_FRAMES = 58;
const RESPAWN_FRAMES = 18;
const BOSS_DEFEAT_FRAMES = 90;
const LEVEL_INTRO_FRAMES = 70;

// Hand-tuned pace multipliers for the opening bridges; then a smooth exponential.
const OPENING_RAMP = [3.0, 2.5, 2.0, 1.5];

function paceScale(bridgeIndex: number): number {
  return bridgeIndex < OPENING_RAMP.length
    ? OPENING_RAMP[bridgeIndex]
    : 0.9 + 0.6 * Math.exp(-bridgeIndex / 15);
}

function timerFor(q: Question, bridgeIndex: number, extraScale = 1): number {
  const ansLen = (q.answers[0] || '').length;
  // Base time, then 1.5× across every bridge so players get a comfortable window.
  const base = (240 + ansLen * 14) * 1.5;
  return Math.max(225, Math.floor(base * paceScale(bridgeIndex) * extraScale));
}

function gapAt(i: number): number { return BASE_GAP + i * GAP_GROWTH; }

interface BossState {
  hp: number;
  maxHp: number;
  questions: Question[];
  currentIdx: number;
  flashT: number;
  shakeX: number;
  shrinkT: number;
  defeatT: number;
}

export class Game {
  private ctx: Ctx;
  private cv: HTMLCanvasElement;
  private input: InputController;

  // ---- state ----
  private phase: Phase = 'menu';
  private phaseT = 0;
  private frame = 0;      // always ticks (drives rendering, including the pause overlay animation)
  private gameFrame = 0;  // only ticks when NOT paused (drives await this.wait(…) animations)

  private topic: TopicSlug | 'random' = 'random';
  private topicLabel = '—';
  private menuCursor = 0;
  private bridgeIndex = 0;
  private lastCheckpoint = 0;
  private lives = START_LIVES;
  private score = 0;
  private combo = 0;
  private longestCombo = 0;
  private totalFalls = 0;

  private currentQ: Question;
  private timer = 0;
  private maxTimer = 0;
  private timerActive = false;

  private boss: BossState | null = null;

  private paused = false;
  private pausedMusic: 'boss' | 'princess' | null = null;
  private currentMusic: 'boss' | 'princess' | null = null;

  private cameraX = 0;
  private cameraTargetX = 0;
  private playerX = 0;
  private playerY = BRIDGE_TOP_Y;
  private jumpFromX = 0;
  private jumpFromY = 0;
  private jumpToX = 0;
  private jumpToY = 0;

  private particles: Particle[] = [];
  private banner: { text: string; color: string; t: number } | null = null;
  private flash = 0;
  private shake = 0;

  constructor() {
    this.cv = document.getElementById('screen') as HTMLCanvasElement;
    this.ctx = this.cv.getContext('2d') as Ctx;
    this.ctx.imageSmoothingEnabled = false;
    this.input = new InputController();

    const kick = () => { SFX.init(); window.removeEventListener('pointerdown', kick); window.removeEventListener('keydown', kick); };
    window.addEventListener('pointerdown', kick); window.addEventListener('keydown', kick);

    // Pause keybind: Ctrl+P toggles pause anywhere, even while the typing input
    // is focused (so you don't have to blur the keyboard first). Ctrl+P overrides
    // the browser's print shortcut; we preventDefault aggressively to do so.
    // (On Mac the print shortcut is Cmd+P, so Ctrl+P is free there too.)
    window.addEventListener('keydown', e => {
      if (!e.ctrlKey) return;
      if (e.key !== 'p' && e.key !== 'P') return;
      if (this.phase === 'menu' || this.phase === 'princess') return;
      e.preventDefault();
      e.stopPropagation();
      this.togglePause();
    }, true);  // capture-phase so we beat the typein's own keydown handler

    // Also expose pause via an on-screen button for mobile / touch.
    const pauseBtn = document.getElementById('pause-btn') as HTMLButtonElement | null;
    pauseBtn?.addEventListener('click', () => {
      if (this.phase === 'menu' || this.phase === 'princess') return;
      this.togglePause();
    });

    // Will be initialized properly once a topic is picked.
    this.currentQ = pickBridgeQuestion({ bridgeIndex: 0, topic: 'random' });
    this.resetWorldPositions();

    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
    queueMicrotask(() => this.run());
  }

  // ===== Main async flow =====

  private async run() {
    while (true) {
      const topic = await this.menuPhase();
      this.topic = topic;
      this.topicLabel = TOPICS.find(t => t.slug === topic)?.label || '—';
      await this.playOneGame();
    }
  }

  private async playOneGame() {
    this.resetGame();
    while (true) {
      if (isBossBridge(this.bridgeIndex)) {
        const won = await this.bossPhase();
        if (!won) {
          // continueFromCheckpoint already repositioned us. Loop back.
          continue;
        }
        // Boss defeated
        await this.bossDefeatSequence();
        if (this.levelNow() >= 5) {
          await this.princessPhase();
          return; // back to menu via outer loop
        }
        // Advance into the next level
        this.bridgeIndex++;
        this.lastCheckpoint = this.bridgeIndex;
        this.lives = START_LIVES;
        this.combo = 0;
        this.currentQ = pickBridgeQuestion({ bridgeIndex: this.bridgeIndex, topic: this.topic });
        this.playerX = bridgeLeftX(this.bridgeIndex, 0) + BRIDGE_W / 2;
        this.playerY = BRIDGE_TOP_Y;
        this.cameraTargetX = this.playerX - PLAYER_SCREEN_X;
        this.setBanner(`Poziom ${this.levelNow()}!`, 'g', LEVEL_INTRO_FRAMES);
      } else {
        await this.waitingPhase();
      }
    }
  }

  // ===== Menu =====

  private async menuPhase(): Promise<TopicSlug | 'random'> {
    this.phase = 'menu';
    this.phaseT = 0;
    const options: MenuOption[] = TOPICS.map(t => ({ label: t.label, hint: t.hint }));
    const pick = await this.input.waitMenuChoice(options.length, (c) => { this.menuCursor = c; });
    return TOPICS[pick].slug;
  }

  // ===== Normal bridge turn =====

  private async waitingPhase() {
    this.phase = 'waiting'; this.phaseT = 0;
    this.timer = this.maxTimer = timerFor(this.currentQ, this.bridgeIndex);
    this.timerActive = true;

    const result = await this.input.askWithCancel();
    this.timerActive = false;

    if (result === null) {
      this.setBanner('Za wolno! Mostek odpływa...', 'r', 70);
      await this.fall();
      return;
    }
    const v = result.trim();
    if (!v) return;

    const r = checkAnswer(v, this.currentQ);
    if (r.res === 'empty') return;
    if (r.res === 'wrong') {
      this.setBanner(`Nie! „${this.currentQ.answers[0]}”`, 'r', 90);
      SFX.wrong();
      await this.fall();
      return;
    }
    if (r.res === 'almost') this.setBanner(`Prawie! „${r.diff || r.ans || this.currentQ.answers[0]}”`, 'y', 70);
    await this.leap(r.res === 'ok');
  }

  private async leap(fullCredit: boolean) {
    this.phase = 'leaping'; this.phaseT = 0;
    this.jumpFromX = bridgeLeftX(this.bridgeIndex, 0) + BRIDGE_W / 2;
    this.jumpFromY = BRIDGE_TOP_Y;
    const drift = this.driftPixels();
    this.jumpToX = bridgeLeftX(this.bridgeIndex + 1, drift) + BRIDGE_W / 2;
    this.jumpToY = BRIDGE_TOP_Y;
    SFX.jump();

    this.combo++;
    this.longestCombo = Math.max(this.longestCombo, this.combo);
    const fastFrac = Math.max(0, this.timer / this.maxTimer);
    const base = fullCredit ? 100 : 60;
    const fast = fullCredit ? Math.round(50 * fastFrac) : 0;
    const perfect = fullCredit ? 25 : 0;
    const mult = Math.min(5, 1 + Math.floor((this.combo - 1) / 2));
    const gained = (base + fast + perfect) * mult;
    this.score += gained;
    if (this.combo >= 3) { SFX.combo(Math.min(5, this.combo - 2)); }
    if (gained >= 200 || this.combo >= 3) this.setBanner(`+${gained}${mult > 1 ? `  ×${mult}` : ''}`, 'y', 60);

    await this.wait(LEAP_FRAMES);
    this.phase = 'landing'; this.phaseT = 0;
    this.playerX = this.jumpToX; this.playerY = this.jumpToY;
    this.bridgeIndex++;
    SFX.land();
    this.burst(this.playerX, this.playerY + 2, 10, ['#ffd480', '#f0a040', '#c87838']);
    this.shake = 3;

    await this.wait(LAND_FRAMES);

    // Pick next question unless we just landed on a boss bridge (boss phase picks its own).
    if (!isBossBridge(this.bridgeIndex)) {
      this.currentQ = pickBridgeQuestion({ bridgeIndex: this.bridgeIndex, topic: this.topic });
    }
    this.cameraTargetX = this.playerX - PLAYER_SCREEN_X;
  }

  private async fall() {
    this.phase = 'falling'; this.phaseT = 0;
    this.totalFalls++; this.combo = 0;
    SFX.fall();
    this.shake = 6;
    await this.wait(FALL_FRAMES);
    this.lives--;
    this.flash = 0.6;

    if (this.lives <= 0) {
      this.phase = 'gameover'; this.phaseT = 0;
      this.playMusic(null);
      SFX.gameover();
      await this.input.waitForContinue();
      this.continueFromCheckpoint();
      return;
    }

    // Respawn at same bridge
    this.phase = 'respawn'; this.phaseT = 0;
    this.playerX = bridgeLeftX(this.bridgeIndex, 0) + BRIDGE_W / 2;
    this.playerY = BRIDGE_TOP_Y;
    this.cameraTargetX = this.playerX - PLAYER_SCREEN_X;
    await this.wait(RESPAWN_FRAMES);
  }

  private continueFromCheckpoint() {
    this.bridgeIndex = this.lastCheckpoint;
    this.lives = START_LIVES;
    this.combo = 0;
    this.boss = null;
    this.playMusic(null);        // if we died mid-boss, kill the boss music
    this.currentQ = pickBridgeQuestion({ bridgeIndex: this.bridgeIndex, topic: this.topic });
    this.playerX = bridgeLeftX(this.bridgeIndex, 0) + BRIDGE_W / 2;
    this.playerY = BRIDGE_TOP_Y;
    this.cameraTargetX = this.playerX - PLAYER_SCREEN_X;
    this.setBanner(`Powrót do mostu ${this.bridgeIndex}`, 'w', 90);
  }

  // ===== Boss gauntlet =====

  private async bossPhase(): Promise<boolean> {
    this.phase = 'boss'; this.phaseT = 0;
    const lvl = this.levelNow();
    this.playMusic('boss');
    SFX.bossRoar();
    this.boss = {
      hp: BOSS_QUESTIONS,
      maxHp: BOSS_QUESTIONS,
      questions: pickBossQuestions(lvl, this.topic),
      currentIdx: 0,
      flashT: 0, shakeX: 0, shrinkT: 0, defeatT: 0,
    };
    this.cameraTargetX = this.playerX - PLAYER_SCREEN_X;

    // Pause the screen a moment on boss intro so the music + banner register.
    const info = bossFor(lvl);
    this.setBanner(`BOSS: ${info.name}`, 'r', 110);
    await this.wait(60);

    const bossStartBridge = this.bridgeIndex;

    while (this.boss.hp > 0) {
      // Reset phase at the top of every iteration — fall()/respawn leave it
      // as 'falling'/'respawn', which would hide the boss HUD, question
      // plaque, and letter template on the next prompt.
      this.phase = 'boss';
      const q = this.boss.questions[this.boss.currentIdx];
      this.currentQ = q;
      this.timer = this.maxTimer = timerFor(q, this.bridgeIndex, 0.9);
      this.timerActive = true;

      const result = await this.input.askWithCancel();
      this.timerActive = false;

      if (result === null) {
        this.setBanner('Za wolno!', 'r', 70);
        await this.fall();
        if (this.bridgeIndex !== bossStartBridge) {
          // Game over inside boss → continued from checkpoint → leave.
          this.playMusic(null);
          this.boss = null;
          return false;
        }
        continue;
      }
      const v = result.trim();
      if (!v) continue;

      const r = checkAnswer(v, q);
      if (r.res === 'empty') continue;
      if (r.res === 'wrong') {
        this.setBanner(`Nie! „${q.answers[0]}”`, 'r', 90);
        SFX.wrong();
        await this.fall();
        if (this.bridgeIndex !== bossStartBridge) {
          this.playMusic(null);
          this.boss = null;
          return false;
        }
        continue;
      }
      // Correct / almost → damage the boss
      if (r.res === 'almost') this.setBanner(`Prawie! „${r.diff || r.ans || q.answers[0]}”`, 'y', 70);
      SFX.correct();
      this.boss.hp--;
      this.boss.flashT = 10;
      this.boss.shakeX = 2;
      this.score += 100;
      this.combo++;
      this.longestCombo = Math.max(this.longestCombo, this.combo);
      this.burst(this.playerX + 80, BRIDGE_TOP_Y - 20, 6, ['#ffffff', '#f8d040']);

      if (this.boss.hp > 0) {
        // Next question
        this.boss.currentIdx = (this.boss.currentIdx + 1) % this.boss.questions.length;
      }
    }
    return true;
  }

  private async bossDefeatSequence() {
    if (!this.boss) return;
    this.phase = 'bossDefeat'; this.phaseT = 0;
    this.playMusic(null);
    SFX.victoryFanfare();
    this.score += 500;
    this.setBanner('+500 BONUS!', 'y', 80);
    // Animate boss shrinking + falling
    for (let t = 0; t <= BOSS_DEFEAT_FRAMES; t++) {
      this.boss.defeatT = t;
      this.boss.shrinkT = Math.min(1, t / 40);
      if (t % 6 === 0) this.burst(this.playerX + 80, BRIDGE_TOP_Y - 20, 6, ['#fff2b0', '#f8d040', '#f06030']);
      if (t === 30) { this.flash = 0.7; this.shake = 8; }
      await this.wait(1);
    }
    this.burst(this.playerX + 80, BRIDGE_TOP_Y + 40, 24, ['#fff2b0', '#f8d040', '#f06030']);
    this.boss = null;
  }

  // ===== Princess rescue =====

  private async princessPhase() {
    this.phase = 'princess'; this.phaseT = 0;
    this.playMusic('princess');
    await this.input.waitForContinue();
    this.playMusic(null);
  }

  // ===== Helpers =====

  private levelNow(): number { return levelOf(this.bridgeIndex); }

  private resetWorldPositions() {
    this.playerX = bridgeLeftX(0, 0) + BRIDGE_W / 2;
    this.playerY = BRIDGE_TOP_Y;
    this.cameraX = this.playerX - PLAYER_SCREEN_X;
    this.cameraTargetX = this.cameraX;
  }

  private resetGame() {
    this.bridgeIndex = 0; this.lastCheckpoint = 0;
    this.lives = START_LIVES;
    this.score = 0; this.combo = 0; this.longestCombo = 0;
    this.totalFalls = 0;
    this.boss = null;
    this.currentQ = pickBridgeQuestion({ bridgeIndex: 0, topic: this.topic });
    this.resetWorldPositions();
    this.banner = null;
    this.setBanner(`Poziom 1 · ${this.topicLabel}`, 'g', 110);
  }

  private setBanner(text: string, color: string, dur = 60) {
    this.banner = { text, color, t: dur };
  }

  // ===== Pause =====
  private playMusic(name: 'boss' | 'princess' | null) {
    this.currentMusic = name;
    if (!this.paused) SFX.music(name);
  }

  private togglePause() {
    if (this.paused) this.resume();
    else this.pauseGame();
    this.syncPauseButton();
  }

  private pauseGame() {
    this.paused = true;
    this.pausedMusic = this.currentMusic;
    SFX.music(null);
    // Dismiss the mobile keyboard — the game doesn't need input while paused.
    try { this.input.typein.blur(); } catch {}
  }

  private resume() {
    this.paused = false;
    if (this.pausedMusic) SFX.music(this.pausedMusic);
    this.pausedMusic = null;
    // If a prompt was open, give focus back so the user can keep typing.
    if (this.input.state.active) this.input.focus();
  }

  private syncPauseButton() {
    const btn = document.getElementById('pause-btn');
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(this.paused));
    btn.textContent = this.paused ? '▶' : '⏸';
  }

  private burst(x: number, y: number, count: number, cols: string[]) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 3,
        vy: -1 - Math.random() * 2,
        life: 0, max: 20 + Math.random() * 14 | 0,
        col: cols[Math.floor(Math.random() * cols.length)],
      });
    }
  }

  private wait(ticks: number): Promise<void> {
    return new Promise(res => {
      const start = this.gameFrame;
      const check = () => {
        if (this.gameFrame - start >= ticks) res();
        else requestAnimationFrame(check);
      };
      check();
    });
  }

  // ---------- Frame update ----------
  private driftPixels(): number {
    if (!this.timerActive || this.phase === 'boss') return 0;
    const frac = 1 - Math.max(0, this.timer / this.maxTimer);
    const maxDrift = MAX_GAP - gapAt(this.bridgeIndex);
    return Math.max(0, frac * maxDrift);
  }

  private update() {
    this.frame++;
    if (this.paused) return;    // Pause freezes timers, animation, particles.
    this.gameFrame++;
    this.phaseT++;
    if (this.banner) { this.banner.t--; if (this.banner.t <= 0) this.banner = null; }
    if (this.flash > 0) this.flash = Math.max(0, this.flash - 0.04);
    if (this.shake > 0) this.shake--;
    if (this.boss) {
      if (this.boss.flashT > 0) this.boss.flashT--;
      if (this.boss.shakeX !== 0) this.boss.shakeX = this.boss.shakeX > 0 ? this.boss.shakeX - 1 : this.boss.shakeX + 1;
    }

    // Timer tick during waiting/boss
    if ((this.phase === 'waiting' || this.phase === 'boss') && this.timerActive) {
      this.timer--;
      if (this.timer > 0 && this.timer < 90 && this.timer % 15 === 0) SFX.tick();
      if (this.timer <= 0) { this.input.forceCancel(); this.timerActive = false; }
    }

    this.cameraX += (this.cameraTargetX - this.cameraX) * 0.18;

    if (this.phase === 'leaping') {
      const t = Math.min(1, this.phaseT / LEAP_FRAMES);
      this.playerX = this.jumpFromX + (this.jumpToX - this.jumpFromX) * t;
      const pop = -Math.sin(t * Math.PI) * 24;
      this.playerY = this.jumpFromY + (this.jumpToY - this.jumpFromY) * t + pop;
      this.cameraTargetX = this.playerX - PLAYER_SCREEN_X;
    }
    if (this.phase === 'falling') {
      const t = this.phaseT;
      const prevY = this.playerY;
      this.playerY += 0.25 + t * 0.04;
      this.playerX += Math.sin(t * 0.25) * 0.4;
      // Impact flash + shake at the moment the body enters the flames.
      if (prevY < FLAME_PEAK_Y && this.playerY >= FLAME_PEAK_Y) {
        this.flash = 0.8; this.shake = 8;
        this.burst(this.playerX, FLAME_PEAK_Y, 18, ['#fff2b0', '#f8d040', '#f06030']);
      }
    }

    for (const p of this.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life++; }
    this.particles = this.particles.filter(p => p.life < p.max);
  }

  // ---------- Draw ----------
  private draw() {
    const { ctx } = this;

    // Menu: dedicated screen
    if (this.phase === 'menu') {
      const options: MenuOption[] = TOPICS.map(t => ({ label: t.label, hint: t.hint }));
      drawStartMenu(ctx, options, this.menuCursor, this.frame);
      return;
    }

    // Princess: dedicated screen
    if (this.phase === 'princess') {
      const stats: PrincessStats = {
        score: this.score, longestCombo: this.longestCombo, totalFalls: this.totalFalls,
        topicLabel: this.topicLabel,
      };
      drawPrincessScreen(ctx, stats, this.frame);
      return;
    }

    const sx = this.shake > 0 ? (this.shake % 2 ? 1 : -1) : 0;
    ctx.save(); ctx.translate(sx, 0);

    drawCave(ctx, this.frame, this.cameraX);
    drawCastleBackdrop(ctx, this.levelNow(), this.frame);

    drawPit(ctx, this.frame);

    // Bridges window
    const low = Math.max(0, this.bridgeIndex - 2);
    const high = Math.min(FINAL_BRIDGE - 1, this.bridgeIndex + 4);
    const drift = this.driftPixels();
    for (let i = low; i <= high; i++) {
      const bx = bridgeLeftX(i, i === this.bridgeIndex + 1 ? drift : 0);
      // 'next' is the one being targeted; bridges further ahead render the same
      // way so the path reads as one continuous "unvisited" section.
      const state: 'past' | 'current' | 'next' =
        i < this.bridgeIndex ? 'past' :
        i === this.bridgeIndex ? 'current' : 'next';
      const isCheckpoint = i > 0 && i % BRIDGES_PER_LEVEL === 0;
      drawBridge(ctx, bx, this.cameraX, isCheckpoint ? 'checkpoint' : state);
    }

    // Prompt plaque above next bridge — normal gameplay only. During a boss
    // fight the boss sprite sits on the next-bridge slot, so we draw the
    // question at a safe top-center position instead (see drawBossPrompt below).
    if (this.phase === 'waiting' && this.bridgeIndex < FINAL_BRIDGE) {
      const bx = bridgeLeftX(this.bridgeIndex + 1, drift);
      drawBridgePrompt(ctx, bx, this.cameraX, this.currentQ, false);
    }

    // Boss sprite (on next-bridge platform)
    if ((this.phase === 'boss' || this.phase === 'bossDefeat') && this.boss) {
      const bx = bridgeLeftX(this.bridgeIndex + 1, 0);
      const info = bossFor(this.levelNow());
      const bossOpts: BossRenderOpts = {
        level: this.levelNow(),
        name: info.name,
        nameEn: info.nameEn,
        hp: this.boss.hp,
        maxHp: this.boss.maxHp,
        flashT: this.boss.flashT,
        shakeX: this.boss.shakeX,
        shrinkT: this.boss.shrinkT,
        frame: this.frame,
      };
      drawBoss(ctx, bx, this.cameraX, bossOpts);
    }

    // Player
    const screenX = this.playerX - this.cameraX;
    const pState: 'idle' | 'leap' | 'fall' | 'land' =
      this.phase === 'leaping' ? 'leap' :
      this.phase === 'falling' ? 'fall' :
      this.phase === 'landing' ? 'land' : 'idle';
    drawPlayer(ctx, screenX, this.playerY, pState, this.frame);

    // Particles
    drawParticles(ctx, this.particles, this.cameraX);

    // Letter template under the bridge while typing
    if (this.phase === 'waiting' || this.phase === 'boss') {
      drawLetterTemplate(ctx, screenX, this.currentQ.answers, this.input.state.value, this.frame);
    }

    // HUD
    drawLives(ctx, this.lives);
    drawScore(ctx, this.score, this.combo, this.bridgeIndex, FINAL_BRIDGE);
    drawLevelLabel(ctx, this.levelNow(), this.topicLabel);
    if ((this.phase === 'waiting' || this.phase === 'boss') && this.timerActive) drawTimerBar(ctx, this.timer, this.maxTimer);
    if (this.phase === 'boss' && this.boss) {
      drawBossHud(ctx, {
        level: this.levelNow(),
        name: bossFor(this.levelNow()).name,
        nameEn: bossFor(this.levelNow()).nameEn,
        hp: this.boss.hp, maxHp: this.boss.maxHp,
        flashT: this.boss.flashT, shakeX: this.boss.shakeX, shrinkT: this.boss.shrinkT,
        frame: this.frame,
      });
      // Draw the question in a safe top-center plaque so the boss sprite
      // (which sits on the next-bridge platform) can't cover it.
      drawBossPrompt(ctx, this.currentQ);
    }
    if (this.phase === 'bossDefeat' && this.boss) drawBossDefeat(ctx, this.frame, this.boss.defeatT);

    if (this.banner) drawBanner(ctx, this.banner.text, this.banner.color);

    if (this.phase === 'gameover') drawGameOver(ctx, this.score, this.bridgeIndex, this.frame);

    if (this.flash > 0) { ctx.fillStyle = `rgba(200,30,30,${this.flash})`; ctx.fillRect(0, 0, SW, SH); }

    if (this.paused) drawPauseOverlay(ctx, this.frame);

    ctx.restore();
  }

  private loop() {
    this.update();
    this.draw();
    requestAnimationFrame(this.loop);
  }
}
