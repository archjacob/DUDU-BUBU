import { GAME_CONFIG } from '../config/gameConfig';
import {
  ACTIVE_DIFFICULTY,
  DIFFICULTY_PRESETS,
  PHYSICS_CONFIG,
} from '../config/physicsConfig';
import {
  type BearAnimationName,
} from '../config/characterConfig';
import {
  BUBU_EXTRA_MESSAGES,
  findMilestoneForDeaths,
  type BubuExpression,
} from '../config/messageMilestones';
import { PERSONALIZATION } from '../config/personalization';
import { VISUAL_TOKENS } from '../config/visualTokens';
import { characterAssets } from './characters/CharacterAssets';
import { CharacterAnimator, selectAirborneFrame } from './characters/CharacterAnimator';
import { SPRITE_CHARACTER_CONFIG } from './characters/CharacterConfig';
import { drawBackground, drawDecoration, drawNightMenuBackdrop } from './art/EnvironmentArt';
import { computeViewportLayout, type ViewportLayout } from './systems/viewportMath';
import {
  drawCheckpoint,
  drawCollectible,
  drawEnemy,
  drawFlower,
  drawHeartShape,
  drawPlatform,
  drawSign,
  drawSwitch,
  type PlatformRenderState,
} from './art/PlatformArt';
import { getLevelById } from './levels';
import type {
  BubuMessagePayload,
  GameScreen,
  HudSnapshot,
  LevelCompleteSnapshot,
} from './types/gameTypes';
import type {
  EnemyDef,
  LevelDef,
  PlatformDef,
  SignDef,
  SwitchDef,
} from './types/levelTypes';
import type { GameSettings } from './types/saveTypes';
import { AudioSystem } from './systems/AudioSystem';
import { InputSystem } from './systems/InputSystem';
import { getLanguage, t } from './systems/LocalizationSystem';
import { ParticleSystem } from './systems/ParticleSystem';
import { clamp, damp, getSlopeSurfaceY, moveTowards, rectsOverlap } from './systems/physicsMath';

interface PlatformRuntime {
  def: PlatformDef;
  x: number;
  y: number;
  vx: number;
  vy: number;
  moveDir: 1 | -1;
  movePauseTimer: number;
  triggered: boolean;
  fallTimer: number;
  falling: boolean;
  respawnTimer: number;
  solid: boolean;
  alpha: number;
  shakeX: number;
  shakeY: number;
  bounceSquash: number;
  openProgress: number;
  hiddenRevealed: boolean;
}

interface EnemyRuntime {
  def: EnemyDef;
  x: number;
  y: number;
  angle: number;
  facing: 1 | -1;
  active: boolean;
  dropState: 'wait' | 'warn' | 'fall' | 'respawn';
  timer: number;
}

interface SwitchRuntime {
  def: SwitchDef;
  active: boolean;
  timer: number;
}

interface SignRuntime {
  def: SignDef;
  tilt: number;
  falling: boolean;
  tiltVel: number;
}

export interface EngineStatsDelta {
  jumps: number;
  doubleJumps: number;
  distancePx: number;
  activeSec: number;
  deathsInLevel: number;
  levelId: number;
  bubuMessages: number;
  consecutiveCheckpointDeaths: number;
  shownBubuMilestones: number[];
  heartCollectedId?: string;
  goldenCollected?: boolean;
  memoryCollected?: boolean;
  checkpointId?: string | null;
}

export interface EngineCallbacks {
  onHudUpdate: (hud: HudSnapshot) => void;
  onLevelComplete: (summary: LevelCompleteSnapshot) => void;
  onRequestPauseToggle: () => void;
  onRequestMuteToggle: () => void;
  onRequestFullscreenToggle: () => void;
  onIntroFinished: () => void;
  onScreenChange: (screen: GameScreen) => void;
  onStatsFlush?: (delta: EngineStatsDelta, forcePersist: boolean) => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  readonly input = new InputSystem();
  readonly audio = new AudioSystem();
  private particles = new ParticleSystem();

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private totalTime = 0;
  private hudEmitTimer = 0;
  private resizeObserver: ResizeObserver | null = null;
  private fallbackResizeHandler: (() => void) | null = null;

  private screen: GameScreen = 'menu';
  private settings: GameSettings;
  private level: LevelDef = getLevelById(1);

  // Viewport & Camera
  private viewport: ViewportLayout = computeViewportLayout(
    GAME_CONFIG.LOGICAL_WIDTH,
    GAME_CONFIG.LOGICAL_HEIGHT
  );
  private camX = 0;
  private camY = 0;
  private trauma = 0;
  private hitstopTimer = 0;

  // Player state
  private px = 160;
  private py = 480;
  private pvx = 0;
  private pvy = 0;
  private facing: 1 | -1 = 1;
  private grounded = false;
  private onPlatformId: string | null = null;
  private onIce = false;
  private onSticky = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private doubleJumpAvailable = true;
  private prevJumpHeld = false;
  private scaleX = 1;
  private scaleY = 1;
  private blinkTimer = 2.4;
  private blinkActive = false;
  private invulnTimer = 0;
  private celebrateTimer = 0;
  private surprisedTimer = 0;
  private anim: BearAnimationName = 'idle';
  private landCompressTimer = 0;
  private idleTimer = 0;
  private idleBubuSent = false;
  private idleBubbleText: string | null = null;
  private holdingBubuPhoto = false;

  // Authoritative sprite animators (zero-allocation, no React re-renders)
  private duduAnimator = new CharacterAnimator('Dudu');
  private bubuAnimator = new CharacterAnimator('Bubu');
  private togetherAnimator = new CharacterAnimator('Together');
  private endingHugSfxPlayed = false;
  private endingKissSfxPlayed = false;

  // Death, Respawn & Bubu Messages
  private dead = false;
  private respawnTimer = 0;
  private deathsInLevel = 0;
  private consecutiveCheckpointDeaths = 0;
  private shownBubuMilestones: number[] = [];
  private activeCheckpointId: string | null = null;
  private spawnX = 160;
  private spawnY = 480;
  private bubuMessage: BubuMessagePayload | null = null;
  private bubuMessageTimer = 0;
  private nextBubuMsgId = 1;

  // Pending real statistics delta (flushed periodically & on key events)
  private pendingJumps = 0;
  private pendingDoubleJumps = 0;
  private pendingDistancePx = 0;
  private pendingActiveSec = 0;
  private pendingBubuMsgs = 0;
  private statsFlushTimer = 0;

  // Level runtime objects
  private platforms: PlatformRuntime[] = [];
  private enemies: EnemyRuntime[] = [];
  private switches: SwitchRuntime[] = [];
  private signs: SignRuntime[] = [];
  private collectedHearts = new Set<string>();
  private goldenCollected = false;
  private memoryCollected = false;
  private triggeredZones = new Set<string>();
  private companionInWindowTimer = 0;
  private levelElapsedSec = 0;
  private levelCompleteFired = false;

  // Messages
  private dialogueText: string | null = null;
  private dialogueSpeaker: 'main' | 'companion' | 'sign' | 'note' | null = null;
  private dialogueTimer = 0;
  private interactPrompt: string | null = null;
  private tutorialHint: string | null = null;

  // Ambient spawn timer
  private ambientTimer = 0;

  // Intro cinematic timer (0..16.5s)
  private introTime = 0;
  private introLaughPlayed = false;
  private readonly INTRO_DURATION = 16.5;

  // Ending & Perfect Ending state
  private endingTime = 0;
  private endingStarted = false;
  private endingText = '';
  private endingStep = 0;
  private endingFinalVisible = false;
  private endingControlsVisible = false;
  private perfectEndingUnlocked = false;
  private perfectEndingTime = 0;
  private perfectEndingStep = 0;
  private perfectEndingText = '';
  private compX = 1970;
  private compY = 540;
  private compFacing: 1 | -1 = -1;
  private compAnim: BearAnimationName = 'wave';

  constructor(
    canvas: HTMLCanvasElement,
    settings: GameSettings,
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context unavailable');
    }
    this.ctx = context;
    this.settings = settings;
    this.callbacks = callbacks;
    this.audio.setVolumes(settings.musicVolume, settings.sfxVolume, settings.muted, settings.masterVolume);
    this.input.attach();
    this.setupResize();
    void characterAssets.loadAll();
    this.duduAnimator.play('idle');
    this.bubuAnimator.play('wave');
    this.togetherAnimator.play('cuddle');
    this.setScreen('menu');
  }

  setMetaState(
    perfectEndingUnlocked: boolean,
    consecutiveDeaths = 0,
    shownMilestones: number[] = []
  ): void {
    this.perfectEndingUnlocked = perfectEndingUnlocked;
    this.consecutiveCheckpointDeaths = consecutiveDeaths;
    this.shownBubuMilestones = [...shownMilestones];
  }

  dismissBubuMessage(): void {
    this.bubuMessage = null;
    this.bubuMessageTimer = 0;
    this.emitHud();
  }

  flushPendingStats(forcePersist = false): void {
    if (!this.callbacks.onStatsFlush) return;
    if (
      !forcePersist &&
      this.pendingJumps === 0 &&
      this.pendingDoubleJumps === 0 &&
      this.pendingDistancePx === 0 &&
      this.pendingActiveSec === 0 &&
      this.pendingBubuMsgs === 0
    ) {
      return;
    }
    this.callbacks.onStatsFlush(
      {
        jumps: this.pendingJumps,
        doubleJumps: this.pendingDoubleJumps,
        distancePx: this.pendingDistancePx,
        activeSec: this.pendingActiveSec,
        deathsInLevel: this.deathsInLevel,
        levelId: this.level.id,
        bubuMessages: this.pendingBubuMsgs,
        consecutiveCheckpointDeaths: this.consecutiveCheckpointDeaths,
        shownBubuMilestones: [...this.shownBubuMilestones],
      },
      forcePersist
    );
    this.pendingJumps = 0;
    this.pendingDoubleJumps = 0;
    this.pendingDistancePx = 0;
    this.pendingActiveSec = 0;
    this.pendingBubuMsgs = 0;
  }

  private setupResize(): void {
    const updateSize = (): void => {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const cssW = rect.width || window.innerWidth || GAME_CONFIG.LOGICAL_WIDTH;
      const cssH = rect.height || window.innerHeight || GAME_CONFIG.LOGICAL_HEIGHT;
      this.viewport = computeViewportLayout(cssW, cssH);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.viewport.cssW * dpr);
      this.canvas.height = Math.round(this.viewport.cssH * dpr);
      const s = this.viewport.scale * dpr;
      this.ctx.setTransform(s, 0, 0, s, 0, 0);
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(updateSize);
      this.resizeObserver.observe(this.canvas.parentElement);
    } else {
      window.addEventListener('resize', updateSize);
    }
    this.fallbackResizeHandler = updateSize;
  }

  start(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    const tick = (now: number): void => {
      const rawDt = (now - this.lastTimestamp) / 1000;
      this.lastTimestamp = now;
      const dt = Math.min(Math.max(rawDt, 0.001), GAME_CONFIG.MAX_DT);
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.fallbackResizeHandler) {
      window.removeEventListener('resize', this.fallbackResizeHandler);
      this.fallbackResizeHandler = null;
    }
    this.input.detach();
    this.audio.destroy();
  }

  updateSettings(settings: GameSettings): void {
    this.settings = settings;
    this.audio.setVolumes(settings.musicVolume, settings.sfxVolume, settings.muted, settings.masterVolume);
    if (!settings.bubuMessagesEnabled) {
      this.bubuMessage = null;
      this.bubuMessageTimer = 0;
    }
  }

  setScreen(screen: GameScreen): void {
    this.screen = screen;
    document.body.dataset.state =
      screen === 'menu' || screen === 'worldmap' || screen === 'credits'
        ? 'title'
        : screen === 'playing' || screen === 'intro'
          ? 'playing'
          : screen === 'paused'
            ? 'paused'
            : screen === 'levelComplete' ||
                screen === 'ending' ||
                screen === 'perfectEnding' ||
                screen === 'statistics'
              ? 'gameover'
              : 'loading';

    if (screen === 'paused') {
      this.audio.setPaused(true);
      this.input.clearAll();
      this.flushPendingStats(true);
    } else if (screen === 'playing') {
      this.audio.setPaused(false);
    } else if (screen === 'menu' || screen === 'worldmap' || screen === 'credits' || screen === 'statistics') {
      this.audio.setPaused(false);
      this.audio.playMusic(screen === 'statistics' ? 'sunsetGarden' : 'menu');
      this.particles.clear();
    } else if (screen === 'intro') {
      this.audio.setPaused(false);
      this.introTime = 0;
      this.introLaughPlayed = false;
      this.particles.clear();
      this.audio.playMusic('meadow');
    } else if (screen === 'ending') {
      this.audio.setPaused(false);
      this.audio.playMusic('sunsetGarden');
      this.endingTime = 0;
      this.endingStarted = true;
      this.endingText = '';
      this.endingStep = 0;
      this.endingFinalVisible = false;
      this.endingControlsVisible = false;
      this.endingHugSfxPlayed = false;
      this.endingKissSfxPlayed = false;
      this.px = 1690;
      this.py = 540;
      this.compX = 2070;
      this.compY = 540;
      this.facing = 1;
      this.compFacing = -1;
      this.duduAnimator.play('surprise', true);
      this.bubuAnimator.play('wave', true);
      this.togetherAnimator.play('hug', true);
      this.camX = 1240;
      this.particles.clear();
      this.audio.playSfx('reunion');
      this.flushPendingStats(true);
    } else if (screen === 'perfectEnding') {
      this.audio.setPaused(false);
      this.audio.playMusic('sunsetGarden');
      this.perfectEndingTime = 0;
      this.perfectEndingStep = 0;
      this.perfectEndingText = '';
      this.particles.clear();
      this.audio.playSfx('memory');
    }

    this.callbacks.onScreenChange(screen);
    this.emitHud();
  }

  startLevel(levelId: number, initialHeartIds: string[] = [], initialGolden = false, initialMemory = false): void {
    const isNewLevel = levelId !== this.level.id;
    this.level = getLevelById(levelId);
    this.collectedHearts = new Set(initialHeartIds);
    this.goldenCollected = initialGolden;
    this.memoryCollected = initialMemory;
    this.deathsInLevel = 0;
    this.levelElapsedSec = 0;
    this.levelCompleteFired = false;
    this.activeCheckpointId = null;
    if (isNewLevel) {
      this.consecutiveCheckpointDeaths = 0;
      this.shownBubuMilestones = [];
    }
    this.spawnX = this.level.spawnX;
    this.spawnY = this.level.spawnY;
    this.endingStarted = false;
    this.endingTime = 0;
    this.endingText = '';
    this.endingStep = 0;
    this.endingFinalVisible = false;
    this.endingControlsVisible = false;
    this.compX = this.level.goalX;
    this.compY = this.level.goalY;
    this.compFacing = -1;
    this.compAnim = 'wave';

    this.resetLevelObjects();
    this.resetPlayerToSpawn();
    this.camX = clamp(
      this.px - this.viewport.viewW * this.viewport.playerAnchorX,
      0,
      Math.max(0, this.level.worldWidth - this.viewport.viewW)
    );
    this.camY = clamp(
      this.py - this.viewport.viewH * this.viewport.playerAnchorY,
      Math.min(-80, -(this.viewport.viewH - GAME_CONFIG.LOGICAL_HEIGHT) * 0.65),
      Math.max(0, this.level.worldHeight - this.viewport.viewH)
    );
    this.particles.clear();
    this.dialogueText = null;
    this.dialogueTimer = 0;
    this.bubuMessage = null;
    this.bubuMessageTimer = 0;
    this.idleTimer = 0;
    this.idleBubuSent = false;
    this.idleBubbleText = null;
    this.holdingBubuPhoto = false;
    this.input.clearAll();
    this.audio.playMusic(this.level.musicTrack);
    this.setScreen('playing');
  }

  restartCheckpoint(): void {
    // Do NOT reset consecutiveCheckpointDeaths on manual restart!
    this.input.clearTouch();
    this.resetLevelObjects();
    this.resetPlayerToSpawn();
    this.setScreen('playing');
  }

  restartLevel(): void {
    this.startLevel(this.level.id);
  }

  replayEnding(): void {
    this.setScreen('ending');
  }

  skipIntro(): void {
    if (this.screen === 'intro') {
      this.audio.playSfx('click');
      this.callbacks.onIntroFinished();
    }
  }

  private resetLevelObjects(): void {
    this.triggeredZones.clear();
    this.companionInWindowTimer = 0;
    this.platforms = this.level.platforms.map((def) => ({
      def,
      x: def.x,
      y: def.y,
      vx: 0,
      vy: 0,
      moveDir: 1,
      movePauseTimer: 0,
      triggered: false,
      fallTimer: 0,
      falling: false,
      respawnTimer: 0,
      solid: !def.isHiddenSpring,
      alpha: def.isHiddenSpring ? 0 : 1,
      shakeX: 0,
      shakeY: 0,
      bounceSquash: 0,
      openProgress: 0,
      hiddenRevealed: !def.isHiddenSpring,
    }));

    this.enemies = this.level.enemies.map((def) => ({
      def,
      x: def.x,
      y: def.y,
      angle: def.phase ?? 0,
      facing: 1,
      active: !def.waitForTrigger,
      dropState: def.kind === 'honeyDrop' || def.kind === 'icicle' ? 'wait' : 'fall',
      timer: def.phase ?? 0,
    }));

    this.switches = this.level.switches.map((def) => ({
      def,
      active: false,
      timer: 0,
    }));

    this.signs = this.level.signs.map((def) => ({
      def,
      tilt: 0,
      falling: false,
      tiltVel: 0,
    }));
  }

  private resetPlayerToSpawn(): void {
    this.px = this.spawnX;
    this.py = this.spawnY;
    this.pvx = 0;
    this.pvy = 0;
    this.facing = 1;
    this.grounded = false;
    this.onPlatformId = null;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.doubleJumpAvailable = true;
    this.dead = false;
    this.respawnTimer = 0;
    this.invulnTimer = GAME_CONFIG.RESPAWN_INVULN_MS / 1000;
    this.scaleX = 0.85;
    this.scaleY = 1.15;
    this.anim = 'respawn';
  }

  private getAuraStyle(): 'none' | 'softGlow' | 'starlight' | 'heartFloat' {
    const a = this.settings.equippedAura;
    if (a === 'softGlow' || a === 'starlight' || a === 'heartFloat') return a;
    return 'none';
  }

  private update(dt: number): void {
    this.totalTime += dt;

    // Global shortcut keys
    if (this.input.consumeMutePressed()) {
      this.callbacks.onRequestMuteToggle();
    }
    if (this.input.consumeFullscreenPressed()) {
      this.callbacks.onRequestFullscreenToggle();
    }

    if (this.screen === 'playing' || this.screen === 'paused') {
      if (this.input.consumePausePressed()) {
        this.callbacks.onRequestPauseToggle();
        this.input.endFrame();
        return;
      }
    }

    if (this.screen === 'paused') {
      this.input.endFrame();
      return;
    }

    // Natural blinking timer
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      if (!this.blinkActive) {
        this.blinkActive = true;
        this.blinkTimer = 0.11;
      } else {
        this.blinkActive = false;
        this.blinkTimer = 3.8 + Math.random() * 2.2;
      }
    }

    if (
      this.screen === 'menu' ||
      this.screen === 'worldmap' ||
      this.screen === 'credits' ||
      this.screen === 'statistics'
    ) {
      this.updateAmbientMenu(dt);
      this.particles.update(dt);
      this.input.endFrame();
      return;
    }

    if (this.screen === 'perfectEnding') {
      this.perfectEndingTime += dt;
      const lines =
        getLanguage() === 'sq'
          ? ['Vërtet i gjete të gjitha?', 'Po të kërkoja ty.', 'Disa udhëtime ia vlejnë çdo hap.']
          : ['You really found everything?', 'I was looking for you.', 'Some journeys are worth every single step.'];
      const idx = Math.min(lines.length - 1, Math.floor(this.perfectEndingTime / 2.6));
      this.perfectEndingStep = idx;
      this.perfectEndingText = lines[idx];
      this.hudEmitTimer += dt;
      if (this.hudEmitTimer >= 0.1) {
        this.hudEmitTimer = 0;
        this.emitHud();
      }
      this.input.endFrame();
      return;
    }

    if (this.screen === 'intro') {
      this.introTime += dt;
      if (!this.introLaughPlayed && this.introTime > 1.35) {
        this.introLaughPlayed = true;
        this.audio.playSfx('laugh');
      }
      this.updateAmbientMenu(dt);
      this.particles.update(dt);
      if (this.introTime >= this.INTRO_DURATION) {
        this.callbacks.onIntroFinished();
      }
      this.hudEmitTimer += dt;
      if (this.hudEmitTimer >= 0.12) {
        this.hudEmitTimer = 0;
        this.emitHud();
      }
      this.input.endFrame();
      return;
    }

    if (this.screen === 'ending') {
      this.updateEnding(dt);
      this.particles.update(dt);
      this.input.endFrame();
      return;
    }

    if (this.screen !== 'playing') {
      this.input.endFrame();
      return;
    }

    // Active gameplay update
    if (this.input.consumeRestartPressed() && !this.dead) {
      this.restartCheckpoint();
      this.input.endFrame();
      return;
    }

    if (this.hitstopTimer > 0) {
      this.hitstopTimer -= dt;
      this.trauma = Math.max(0, this.trauma - dt * 2.2);
      this.input.endFrame();
      return;
    }

    this.levelElapsedSec += dt;
    if (!this.dead) {
      this.pendingActiveSec += dt;
    }
    this.statsFlushTimer += dt;
    if (this.statsFlushTimer >= 4.5) {
      this.statsFlushTimer = 0;
      this.flushPendingStats(false);
    }

    this.trauma = Math.max(0, this.trauma - dt * 2.8);
    if (this.dialogueTimer > 0) {
      this.dialogueTimer -= dt;
      if (this.dialogueTimer <= 0) {
        this.dialogueText = null;
        this.dialogueSpeaker = null;
      }
    }
    if (this.bubuMessageTimer > 0) {
      this.bubuMessageTimer -= dt;
      if (this.bubuMessageTimer <= 0) {
        this.bubuMessage = null;
      }
    }
    if (this.companionInWindowTimer > 0) this.companionInWindowTimer -= dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.celebrateTimer > 0) this.celebrateTimer -= dt;
    if (this.surprisedTimer > 0) this.surprisedTimer -= dt;

    this.updatePlatforms(dt);
    this.updateSwitches(dt);
    this.updateSigns(dt);
    this.updatePlayer(dt);
    this.updateEnemies(dt);
    this.updateCollectiblesAndCheckpoints();
    this.updateTriggers();
    this.updateAmbientBiome(dt);
    this.particles.update(dt);
    this.updateCamera(dt);

    // Check goal reached (for levels 1..6; level 7 uses reunion trigger)
    if (this.level.id < 7 && !this.levelCompleteFired) {
      if (Math.abs(this.px - this.level.goalX) < 58 && Math.abs(this.py - this.level.goalY) < 95) {
        this.finishLevel();
      }
    }

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.08) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }

    this.input.endFrame();
  }

  private updateAmbientMenu(dt: number): void {
    this.togetherAnimator.play('cuddle');
    this.togetherAnimator.update(dt, false);
    this.bubuAnimator.update(dt);
    this.ambientTimer -= dt;
    if (this.ambientTimer <= 0) {
      this.ambientTimer = 0.55;
      const sx = Math.random() * this.viewport.viewW;
      this.particles.spawn(
        Math.random() < 0.35 ? 'heart' : 'petal',
        sx,
        -10,
        -12 + Math.random() * 24,
        18 + Math.random() * 22,
        Math.random() < 0.35 ? 6 : 5,
        5.5,
        Math.random() < 0.5 ? '#FFB6C8' : '#FFE49A'
      );
    }
  }

  private updateAmbientBiome(dt: number): void {
    if (this.settings.visualQuality === 'low') return;
    this.ambientTimer -= dt;
    const rate = this.settings.visualQuality === 'high' ? 0.16 : 0.3;
    if (this.ambientTimer > 0) return;
    this.ambientTimer = rate;

    const biome = this.level.biome;
    const sx = this.camX + Math.random() * (this.viewport.viewW + 120);
    if (biome === 'snow') {
      this.particles.spawn('snow', sx, -10, -28 + Math.random() * 18, 42 + Math.random() * 38, 3 + Math.random() * 2.5, 6.5, '#FFFFFF');
    } else if (biome === 'nightForest') {
      this.particles.spawn('firefly', sx, 140 + Math.random() * 440, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 16, 3.2, 4.5, '#FFE98A');
    } else if (biome === 'sunsetGarden') {
      this.particles.spawn('petal', sx, -10, -22 + Math.random() * 14, 24 + Math.random() * 20, 5.5, 6.5, Math.random() < 0.5 ? '#FFB6C8' : '#FFF0AE');
    } else {
      this.particles.spawn('petal', sx, -10, -14 + Math.random() * 24, 18 + Math.random() * 20, 4.2, 5.8, '#FFF6E9');
    }
  }

  private updatePlatforms(dt: number): void {
    const diff = DIFFICULTY_PRESETS[ACTIVE_DIFFICULTY];
    for (const p of this.platforms) {
      p.vx = 0;
      p.vy = 0;
      p.shakeX = 0;
      p.shakeY = 0;
      p.bounceSquash = Math.max(0, p.bounceSquash - dt * 5);

      const d = p.def;
      if (d.kind === 'moving') {
        const shouldMove = !d.waitForTrigger || p.triggered;
        if (shouldMove) {
          if (p.movePauseTimer > 0) {
            p.movePauseTimer -= dt;
          } else {
            const distX = d.moveX ?? 0;
            const distY = d.moveY ?? 0;
            const totalDist = Math.hypot(distX, distY) || 1;
            const speed = (d.moveSpeed ?? 100) * (d.waitForTrigger ? 1.15 : 1);
            const targetX = p.moveDir === 1 ? d.x + distX : d.x;
            const targetY = p.moveDir === 1 ? d.y + distY : d.y;
            const stepX = (distX / totalDist) * speed * dt;
            const stepY = (distY / totalDist) * speed * dt;

            const oldX = p.x;
            const oldY = p.y;
            p.x = moveTowards(p.x, targetX, Math.abs(stepX) || speed * dt);
            p.y = moveTowards(p.y, targetY, Math.abs(stepY) || speed * dt);
            p.vx = (p.x - oldX) / dt;
            p.vy = (p.y - oldY) / dt;

            if (Math.abs(p.x - targetX) < 0.5 && Math.abs(p.y - targetY) < 0.5) {
              p.moveDir = p.moveDir === 1 ? -1 : 1;
              p.movePauseTimer = d.movePause ?? 0.25;
            }
          }
        }
        // Playful reversing platform on Level 3
        if (d.reverseOnApproach && !p.triggered && Math.abs(this.px - p.x) < 120 && Math.abs(this.py - p.y) < 150) {
          p.moveDir = p.moveDir === 1 ? -1 : 1;
          p.triggered = true;
          this.audio.playSfx('surprise');
        }
      } else if (d.kind === 'falling' || d.kind === 'fake') {
        if (p.falling) {
          p.respawnTimer -= dt;
          p.y += 420 * dt;
          p.alpha = Math.max(0, p.alpha - dt * 2.4);
          if (p.respawnTimer <= 0) {
            p.x = d.x;
            p.y = d.y;
            p.falling = false;
            p.triggered = false;
            p.fallTimer = 0;
            p.solid = true;
            p.alpha = 1;
          }
        } else if (p.triggered) {
          p.fallTimer -= dt;
          p.shakeX = (Math.random() - 0.5) * 4.5;
          p.shakeY = (Math.random() - 0.5) * 2.5;
          if (p.fallTimer <= 0) {
            p.falling = true;
            p.solid = false;
            p.respawnTimer = d.respawnSec ?? 2.4;
            this.audio.playSfx('break');
            this.particles.burstDebris(p.x + d.w / 2, p.y + d.h / 2);
          }
        }
      } else if (d.kind === 'disappearing') {
        const period = (d.cyclePeriod ?? 3.6) * diff.trapDelayScale;
        const tCycle = (this.totalTime + (d.cycleOffset ?? 0)) % period;
        const visibleRatio = 0.62;
        if (tCycle < period * visibleRatio) {
          p.solid = true;
          p.alpha = 1;
          if (tCycle > period * (visibleRatio - 0.14)) {
            p.alpha = 0.55 + 0.45 * Math.sin(this.totalTime * 28);
            p.shakeX = (Math.random() - 0.5) * 3;
          }
        } else {
          p.solid = false;
          p.alpha = 0.14;
        }
      } else if (d.kind === 'gate') {
        const sw = this.switches.find((s) => s.def.id === d.linkedSwitchId);
        const target = sw?.active ? 1 : 0;
        p.openProgress = damp(p.openProgress, target, 8, dt);
        p.solid = p.openProgress < 0.75;
      }
    }
  }

  private updateSwitches(dt: number): void {
    const hw = PHYSICS_CONFIG.playerHitboxWidth / 2;
    const pRect = {
      x: this.px - hw,
      y: this.py - PHYSICS_CONFIG.playerHitboxHeight,
      w: PHYSICS_CONFIG.playerHitboxWidth,
      h: PHYSICS_CONFIG.playerHitboxHeight,
    };
    for (const sw of this.switches) {
      if (sw.active && sw.def.timedSec) {
        sw.timer -= dt;
        if (sw.timer <= 0) {
          sw.active = false;
        }
      }
      const sRect = { x: sw.def.x - 24, y: sw.def.y - 26, w: 48, h: 28 };
      if (!sw.active && rectsOverlap(pRect, sRect)) {
        sw.active = true;
        sw.timer = sw.def.timedSec ?? 99;
        this.audio.playSfx('switch');
        this.audio.playSfx('gate');
        this.particles.burstSparkles(sw.def.x, sw.def.y - 14, 12, '#FFE49A');
        this.showDialogue(t('switchActivated'), 'main', 2.2);
      }
    }
  }

  private updateSigns(dt: number): void {
    this.interactPrompt = null;
    this.tutorialHint = null;
    for (const s of this.signs) {
      if (s.falling) {
        s.tiltVel += 4.2 * dt;
        s.tilt = Math.min(1.42, s.tilt + s.tiltVel * dt);
      }
      const dist = Math.hypot(this.px - s.def.x, this.py - s.def.y);
      if (dist < 88) {
        if (s.def.isTutorial) {
          this.tutorialHint = `${s.def.tutorialKeys ?? ''} · ${t(s.def.textKey as 'tutMove')}`;
        } else {
          this.interactPrompt = t('interactPrompt');
          if (this.input.consumeInteractPressed()) {
            this.audio.playSfx('click');
            this.showDialogue(t(s.def.textKey as 'signDefinitelySafe'), 'sign', 3.0);
          }
        }
      }
    }
  }

  private updatePlayer(dt: number): void {
    if (this.dead) {
      this.respawnTimer -= dt;
      this.scaleX = damp(this.scaleX, 1, 8, dt);
      this.scaleY = damp(this.scaleY, 1, 8, dt);
      if (this.respawnTimer <= 0) {
        this.resetLevelObjects();
        this.resetPlayerToSpawn();
      }
      return;
    }

    // Carry player smoothly with moving platform underneath
    if (this.grounded && this.onPlatformId) {
      const plat = this.platforms.find((pl) => pl.def.id === this.onPlatformId);
      if (plat && plat.solid) {
        this.px += plat.vx * dt;
        this.py += plat.vy * dt;
      }
    }

    // Wind zone forces
    let windX = 0;
    const diff = DIFFICULTY_PRESETS[ACTIVE_DIFFICULTY];
    for (const wz of this.level.windZones) {
      if (
        this.px >= wz.x &&
        this.px <= wz.x + wz.w &&
        this.py >= wz.y &&
        this.py <= wz.y + wz.h
      ) {
        const period = wz.gustPeriod ?? 4;
        const onRatio = wz.gustOnRatio ?? 0.6;
        const active = (this.totalTime % period) < period * onRatio;
        if (active) {
          windX += wz.forceX * diff.windScale;
          if (Math.random() < 0.25) {
            this.particles.spawn(
              'wind',
              wz.x + wz.w - Math.random() * 80,
              wz.y + Math.random() * wz.h,
              wz.forceX * 2.1,
              (Math.random() - 0.5) * 18,
              7 + Math.random() * 5,
              0.55,
              'rgba(255, 255, 255, 0.72)'
            );
          }
        }
      }
    }

    const move = this.input.moveAxis;
    const running = this.input.runHeld;
    const baseMaxSpeed = running ? PHYSICS_CONFIG.runSpeed : PHYSICS_CONFIG.walkSpeed;
    const maxSpeed = this.onSticky ? baseMaxSpeed * PHYSICS_CONFIG.stickySpeedFactor : baseMaxSpeed;
    const targetVx = move * maxSpeed + (this.grounded ? windX * 0.45 : windX * 0.65);

    const accel = this.grounded
      ? this.onIce
        ? PHYSICS_CONFIG.iceAccel
        : PHYSICS_CONFIG.groundAccel
      : PHYSICS_CONFIG.airAccel;
    const decel = this.grounded
      ? this.onIce
        ? PHYSICS_CONFIG.iceDecel
        : PHYSICS_CONFIG.groundDecel
      : PHYSICS_CONFIG.airDecel;

    this.pvx = moveTowards(
      this.pvx,
      targetVx,
      (move !== 0 ? accel : decel) * dt
    );

    if (move !== 0) {
      this.facing = move > 0 ? 1 : -1;
    }

    // Coyote time & jump buffer
    if (this.grounded) {
      this.coyoteTimer = PHYSICS_CONFIG.coyoteTimeMs / 1000;
      this.doubleJumpAvailable = true;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    const jumpJustPressed = this.input.consumeJumpPressed();
    if (jumpJustPressed) {
      this.jumpBufferTimer = PHYSICS_CONFIG.jumpBufferMs / 1000;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    const jumpScale = this.onSticky ? PHYSICS_CONFIG.stickyJumpFactor : 1;
    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        this.pvy = PHYSICS_CONFIG.jumpVelocity * jumpScale;
        this.grounded = false;
        this.onPlatformId = null;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.pendingJumps += 1;
        this.scaleX = 0.82;
        this.scaleY = 1.22;
        this.audio.playSfx('jump');
        this.particles.burstDust(this.px, this.py, 5);
      } else if (this.doubleJumpAvailable) {
        this.pvy = PHYSICS_CONFIG.doubleJumpVelocity * jumpScale;
        this.doubleJumpAvailable = false;
        this.jumpBufferTimer = 0;
        this.pendingDoubleJumps += 1;
        this.scaleX = 0.84;
        this.scaleY = 1.2;
        this.audio.playSfx('doubleJump');
        this.particles.burstSparkles(this.px, this.py - 12, 7, '#FFF0AE');
      }
    }

    // Variable jump height cut on early release
    const jumpHeld = this.input.jumpHeld;
    if (!jumpHeld && this.prevJumpHeld && this.pvy < -180) {
      this.pvy *= PHYSICS_CONFIG.jumpCutMultiplier;
    }
    this.prevJumpHeld = jumpHeld;

    // Gravity
    this.pvy = Math.min(PHYSICS_CONFIG.maxFallVelocity, this.pvy + PHYSICS_CONFIG.gravity * dt);

    // Move & resolve collisions
    const hw = PHYSICS_CONFIG.playerHitboxWidth / 2;
    const hh = PHYSICS_CONFIG.playerHitboxHeight;

    // Horizontal pass (track real horizontal distance traveled, excluding teleports/respawns)
    const prevPx = this.px;
    this.px += this.pvx * dt;
    this.px = clamp(this.px, hw + 4, this.level.worldWidth - hw - 4);
    for (const p of this.platforms) {
      if (!p.solid || p.def.oneWay || p.def.kind === 'slope' || p.def.kind === 'bounce') continue;
      if (
        this.px + hw > p.x &&
        this.px - hw < p.x + p.def.w &&
        this.py > p.y + 8 &&
        this.py - hh < p.y + p.def.h - 4
      ) {
        if (this.pvx > 0) this.px = p.x - hw;
        else if (this.pvx < 0) this.px = p.x + p.def.w + hw;
        this.pvx = 0;
      }
    }
    this.pendingDistancePx += Math.abs(this.px - prevPx);

    // Vertical pass
    const prevY = this.py;
    const wasGrounded = this.grounded;
    const prevVy = this.pvy;
    this.py += this.pvy * dt;
    this.grounded = false;
    this.onPlatformId = null;
    this.onIce = false;
    this.onSticky = false;

    for (const p of this.platforms) {
      if (!p.solid) continue;

      if (p.def.kind === 'slope' && p.def.slopeDrop) {
        if (this.px + hw > p.x && this.px - hw < p.x + p.def.w) {
          const surfaceY = getSlopeSurfaceY(this.px, p.x, p.y, p.def.w, p.def.slopeDrop);
          if (this.pvy >= 0 && prevY <= surfaceY + 26 && this.py >= surfaceY - 4) {
            this.py = surfaceY;
            this.pvy = 0;
            this.grounded = true;
            this.onPlatformId = p.def.id;
            this.onIce = true;
            // Gentle natural slide acceleration downhill!
            this.pvx = Math.min(390, this.pvx + 260 * dt);
          }
        }
        continue;
      }

      const overlapX = this.px + hw > p.x + 2 && this.px - hw < p.x + p.def.w - 2;
      if (!overlapX) continue;

      // Landing on top
      if (this.pvy >= 0 && prevY <= p.y + 18 && this.py >= p.y) {
        if (p.def.kind === 'bounce') {
          this.py = p.y;
          this.pvy = p.def.bouncePower ?? PHYSICS_CONFIG.bounceVelocity;
          this.grounded = false;
          this.doubleJumpAvailable = true;
          p.bounceSquash = 1;
          this.scaleX = 0.78;
          this.scaleY = 1.28;
          this.audio.playSfx('bounce');
          this.particles.burstSparkles(this.px, this.py, 8, '#FFB6C8');
          continue;
        }
        this.py = p.y;
        this.pvy = 0;
        this.grounded = true;
        this.onPlatformId = p.def.id;
        this.onIce = p.def.kind === 'ice';
        this.onSticky = p.def.kind === 'sticky';

        if ((p.def.kind === 'falling' || p.def.kind === 'fake') && !p.triggered) {
          p.triggered = true;
          p.fallTimer = p.def.kind === 'fake' ? 0.08 : (p.def.delaySec ?? 0.55) * diff.trapDelayScale;
        }
      } else if (!p.def.oneWay && p.def.kind !== 'bounce' && this.pvy < 0 && prevY - hh >= p.y + p.def.h - 14 && this.py - hh <= p.y + p.def.h) {
        this.py = p.y + p.def.h + hh;
        this.pvy = 0;
      }
    }

    // Landing squash & dust
    if (!wasGrounded && this.grounded) {
      if (prevVy > 650) {
        this.scaleX = 1.24;
        this.scaleY = 0.78;
        this.landCompressTimer = 0.12;
        this.audio.playSfx('hardLand');
        this.addTrauma(0.22);
        this.particles.burstDust(this.px, this.py, 9);
      } else if (prevVy > 180) {
        this.scaleX = 1.14;
        this.scaleY = 0.86;
        this.landCompressTimer = 0.08;
        this.audio.playSfx('land');
        this.particles.burstDust(this.px, this.py, 5);
      }
    }
    if (this.landCompressTimer > 0) {
      this.landCompressTimer = Math.max(0, this.landCompressTimer - dt);
    }

    // Smooth subtle squash & stretch recovery (restrained so plush silhouettes stay natural)
    this.scaleX = damp(this.scaleX, 1, 14, dt);
    this.scaleY = damp(this.scaleY, 1, 14, dt);

    // Distance-synced dust puff while sprinting
    if (this.grounded && Math.abs(this.pvx) > 280 && Math.random() < 0.22) {
      this.particles.burstDust(this.px - this.facing * 12, this.py, 1);
    }

    // Idle interaction timer (cancelled immediately by any movement/jump/run input)
    const hasPlayerInput = move !== 0 || jumpHeld || running || this.pvy !== 0;
    if (hasPlayerInput || !this.grounded) {
      this.idleTimer = 0;
      this.idleBubuSent = false;
      this.idleBubbleText = null;
      this.holdingBubuPhoto = false;
    } else {
      this.idleTimer += dt;
      this.holdingBubuPhoto = this.idleTimer >= 25 && this.idleTimer < 40;
      this.idleBubbleText = this.idleTimer >= 40 ? t('idleLookPlayer') : null;
      if (this.idleTimer >= 60 && !this.idleBubuSent) {
        this.idleBubuSent = true;
        this.showBubuMessage(t('idleBubuHello'), 'impatient', true);
      }
    }

    // Animation state machine (priority: celebrate > surprise > airborne > land > run > walk > idle)
    const speedRatio = Math.abs(this.pvx);
    if (this.celebrateTimer > 0) {
      this.anim = 'celebrate';
      this.duduAnimator.play('celebrate');
      this.duduAnimator.setRateMultiplier(1);
      this.duduAnimator.update(dt, false);
    } else if (this.surprisedTimer > 0) {
      this.anim = 'surprised';
      this.duduAnimator.play('surprise');
      this.duduAnimator.setRateMultiplier(1);
      this.duduAnimator.update(dt, false);
    } else if (!this.grounded) {
      this.duduAnimator.setFrame(selectAirborneFrame(this.pvy));
      if (!this.doubleJumpAvailable && this.pvy < -140) this.anim = 'doubleJump';
      else if (this.pvy < -110) this.anim = 'jumpAscend';
      else if (Math.abs(this.pvy) <= 110) this.anim = 'jumpApex';
      else this.anim = 'fall';
    } else if (this.landCompressTimer > 0 && speedRatio < 200) {
      this.anim = 'idle';
      this.duduAnimator.setFrame(8);
    } else if (this.onIce && speedRatio > 140 && move === 0) {
      this.anim = 'slide';
      this.duduAnimator.setFrame(8);
    } else if (speedRatio > 265) {
      this.anim = 'run';
      this.duduAnimator.play('run');
      this.duduAnimator.setRateMultiplier(Math.max(0.85, Math.min(1.4, speedRatio / 330)));
      this.duduAnimator.update(dt, false);
    } else if (speedRatio > 18) {
      this.anim = 'walk';
      this.duduAnimator.play('walk');
      this.duduAnimator.setRateMultiplier(Math.max(0.7, Math.min(1.35, speedRatio / 185)));
      this.duduAnimator.update(dt, false);
    } else if (this.idleTimer >= 40) {
      this.anim = 'lookPlayer';
      this.duduAnimator.setFrame(0);
    } else if (this.idleTimer >= 25) {
      this.anim = 'sitPhoto';
      this.duduAnimator.setFrame(13);
    } else if (this.idleTimer >= 15) {
      this.anim = 'sit';
      this.duduAnimator.setFrame(8);
    } else if (this.idleTimer >= 10) {
      this.anim = 'scratchHead';
      this.duduAnimator.play('look');
      this.duduAnimator.update(dt, false);
    } else if (this.idleTimer >= 5) {
      this.anim = 'lookAround';
      this.duduAnimator.setFrame(Math.floor(this.totalTime * 1.4) % 2 === 0 ? 3 : 0);
    } else if (this.level.biome === 'snow') {
      this.anim = 'shiver';
      this.duduAnimator.play('idle');
      this.duduAnimator.update(dt, true);
    } else {
      this.anim = 'idle';
      this.duduAnimator.play('idle');
      this.duduAnimator.setRateMultiplier(1);
      this.duduAnimator.update(dt, true);
    }

    // Keep Level 7 waiting Bubu gently waving
    if (this.level.id === 7) {
      this.bubuAnimator.play('wave');
      if (this.bubuAnimator.isFinished()) {
        this.bubuAnimator.play('wave', true);
      }
      this.bubuAnimator.update(dt, false);
    }

    // Fall into void check
    if (this.py > this.level.deathY) {
      this.triggerDeath();
    }
  }

  private updateEnemies(dt: number): void {
    const diff = DIFFICULTY_PRESETS[ACTIVE_DIFFICULTY];
    const hw = PHYSICS_CONFIG.playerHitboxWidth / 2;
    const pRect = {
      x: this.px - hw + 5,
      y: this.py - PHYSICS_CONFIG.playerHitboxHeight + 6,
      w: PHYSICS_CONFIG.playerHitboxWidth - 10,
      h: PHYSICS_CONFIG.playerHitboxHeight - 8,
    };

    for (const e of this.enemies) {
      const d = e.def;
      if (!e.active) continue;

      if (d.kind === 'bee') {
        const range = d.rangeX ?? 120;
        const speed = (d.speed ?? 100) * diff.enemySpeed;
        e.angle += (dt * speed) / Math.max(40, range);
        const newX = d.x + Math.sin(e.angle) * range;
        e.facing = newX >= e.x ? 1 : -1;
        e.x = newX;
        e.y = d.y + Math.sin(this.totalTime * 5 + (d.phase ?? 0)) * 12;
      } else if (d.kind === 'chaserBee') {
        const speed = (d.speed ?? 190) * diff.enemySpeed;
        const dx = this.px - e.x;
        const dy = this.py - 28 - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 620) {
          e.x += (dx / dist) * speed * dt;
          e.y += (dy / dist) * speed * 0.65 * dt;
          e.facing = dx >= 0 ? 1 : -1;
        }
        // Stop chasing once player reaches far safe area
        if (this.px > d.x + 1150) e.active = false;
      } else if (d.kind === 'honeyDrop' || d.kind === 'icicle') {
        const dropRange = d.rangeY ?? 380;
        const speed = (d.speed ?? 260) * diff.enemySpeed;
        if (e.dropState === 'wait') {
          e.timer -= dt;
          if (e.timer <= 0) {
            e.dropState = 'warn';
            e.timer = 0.38;
          }
        } else if (e.dropState === 'warn') {
          e.timer -= dt;
          e.x = d.x + Math.sin(this.totalTime * 42) * 2.5;
          if (e.timer <= 0) {
            e.x = d.x;
            e.dropState = 'fall';
          }
        } else if (e.dropState === 'fall') {
          e.y += speed * dt;
          if (e.y > d.y + dropRange) {
            e.y = d.y;
            e.dropState = 'wait';
            e.timer = (d.respawnSec ?? 1.8) * diff.trapDelayScale;
          }
        }
      } else if (d.kind === 'snowball') {
        const range = d.rangeX ?? 120;
        const speed = (d.speed ?? 140) * diff.enemySpeed;
        const prevX = e.x;
        e.timer += (dt * speed) / Math.max(40, range);
        e.x = d.x + Math.sin(e.timer) * range;
        e.angle += (e.x - prevX) / Math.max(12, d.radius ?? 20);
      } else if (d.kind === 'pendulum') {
        const speed = (d.speed ?? 2.1) * diff.enemySpeed;
        e.angle = Math.sin(this.totalTime * speed + (d.phase ?? 0)) * (d.angleMax ?? 0.9);
      } else if (d.kind === 'spinner') {
        const speed = (d.speed ?? 2.2) * diff.enemySpeed;
        e.angle += speed * dt;
      }

      if (this.dead || this.invulnTimer > 0) continue;

      let hit = false;
      if (d.kind === 'pendulum') {
        const len = d.rangeY ?? 180;
        const bx = d.x + Math.sin(e.angle) * len;
        const by = d.y + Math.cos(e.angle) * len;
        hit = rectsOverlap(pRect, { x: bx - 16, y: by - 16, w: 32, h: 32 });
      } else if (d.kind === 'spinner') {
        const r = d.radius ?? 46;
        const bx = d.x + Math.cos(e.angle) * r;
        const by = d.y + Math.sin(e.angle) * r;
        hit = rectsOverlap(pRect, { x: bx - 11, y: by - 11, w: 22, h: 22 });
      } else {
        const r = d.radius ?? (d.kind === 'bee' || d.kind === 'chaserBee' ? 12 : 10);
        hit = rectsOverlap(pRect, { x: e.x - r, y: e.y - r, w: r * 2, h: r * 2 });
      }

      if (hit) {
        this.triggerDeath();
      }
    }
  }

  private updateCollectiblesAndCheckpoints(): void {
    if (this.dead) return;
    const hw = PHYSICS_CONFIG.playerHitboxWidth / 2;
    const pRect = {
      x: this.px - hw,
      y: this.py - PHYSICS_CONFIG.playerHitboxHeight,
      w: PHYSICS_CONFIG.playerHitboxWidth,
      h: PHYSICS_CONFIG.playerHitboxHeight,
    };

    for (const c of this.level.collectibles) {
      if (c.kind === 'heart' && this.collectedHearts.has(c.id)) continue;
      if (c.kind === 'golden' && this.goldenCollected) continue;
      if (c.kind === 'memory' && this.memoryCollected) continue;

      const cRect = { x: c.x - 18, y: c.y - 18, w: 36, h: 36 };
      if (rectsOverlap(pRect, cRect)) {
        if (c.kind === 'heart') {
          this.collectedHearts.add(c.id);
          this.audio.playSfx('heart');
          this.particles.burstHearts(c.x, c.y, 5, VISUAL_TOKENS.primaryPink);
          this.callbacks.onStatsFlush?.(
            {
              jumps: this.pendingJumps,
              doubleJumps: this.pendingDoubleJumps,
              distancePx: this.pendingDistancePx,
              activeSec: this.pendingActiveSec,
              deathsInLevel: this.deathsInLevel,
              levelId: this.level.id,
              bubuMessages: this.pendingBubuMsgs,
              consecutiveCheckpointDeaths: this.consecutiveCheckpointDeaths,
              shownBubuMilestones: [...this.shownBubuMilestones],
              heartCollectedId: c.id,
            },
            true
          );
          this.pendingJumps = 0;
          this.pendingDoubleJumps = 0;
          this.pendingDistancePx = 0;
          this.pendingActiveSec = 0;
          this.pendingBubuMsgs = 0;
        } else if (c.kind === 'golden') {
          this.goldenCollected = true;
          this.celebrateTimer = 0.6;
          this.audio.playSfx('golden');
          this.particles.burstHearts(c.x, c.y, 12, VISUAL_TOKENS.gold);
          this.particles.burstSparkles(c.x, c.y, 14, '#FFF0AE');
          this.callbacks.onStatsFlush?.(
            {
              jumps: this.pendingJumps,
              doubleJumps: this.pendingDoubleJumps,
              distancePx: this.pendingDistancePx,
              activeSec: this.pendingActiveSec,
              deathsInLevel: this.deathsInLevel,
              levelId: this.level.id,
              bubuMessages: this.pendingBubuMsgs,
              consecutiveCheckpointDeaths: this.consecutiveCheckpointDeaths,
              shownBubuMilestones: [...this.shownBubuMilestones],
              goldenCollected: true,
            },
            true
          );
          this.pendingJumps = 0;
          this.pendingDoubleJumps = 0;
          this.pendingDistancePx = 0;
          this.pendingActiveSec = 0;
          this.pendingBubuMsgs = 0;
        } else if (c.kind === 'memory') {
          this.memoryCollected = true;
          this.celebrateTimer = 0.7;
          this.audio.playSfx('memory');
          this.particles.burstHearts(c.x, c.y, 14, VISUAL_TOKENS.lavender);
          this.showDialogue(t(this.level.memoryTitleKey as 'memPhotoTitle'), 'note', 2.8);
          this.callbacks.onStatsFlush?.(
            {
              jumps: this.pendingJumps,
              doubleJumps: this.pendingDoubleJumps,
              distancePx: this.pendingDistancePx,
              activeSec: this.pendingActiveSec,
              deathsInLevel: this.deathsInLevel,
              levelId: this.level.id,
              bubuMessages: this.pendingBubuMsgs,
              consecutiveCheckpointDeaths: this.consecutiveCheckpointDeaths,
              shownBubuMilestones: [...this.shownBubuMilestones],
              memoryCollected: true,
            },
            true
          );
          this.pendingJumps = 0;
          this.pendingDoubleJumps = 0;
          this.pendingDistancePx = 0;
          this.pendingActiveSec = 0;
          this.pendingBubuMsgs = 0;
        }
        this.emitHud();
      }
    }

    for (const cp of this.level.checkpoints) {
      if (this.activeCheckpointId === cp.id) continue;
      if (Math.abs(this.px - cp.x) < 42 && Math.abs(this.py - cp.y) < 70) {
        this.activeCheckpointId = cp.id;
        this.spawnX = cp.x;
        this.spawnY = cp.y - 4;
        // New checkpoint resets consecutive death counter & shown milestones!
        this.consecutiveCheckpointDeaths = 0;
        this.shownBubuMilestones = [];
        this.audio.playSfx('checkpoint');
        this.particles.burstHearts(cp.x + 18, cp.y - 48, 8, VISUAL_TOKENS.softPink);
        this.callbacks.onStatsFlush?.(
          {
            jumps: this.pendingJumps,
            doubleJumps: this.pendingDoubleJumps,
            distancePx: this.pendingDistancePx,
            activeSec: this.pendingActiveSec,
            deathsInLevel: this.deathsInLevel,
            levelId: this.level.id,
            bubuMessages: this.pendingBubuMsgs,
            consecutiveCheckpointDeaths: 0,
            shownBubuMilestones: [],
            checkpointId: cp.id,
          },
          true
        );
        this.pendingJumps = 0;
        this.pendingDoubleJumps = 0;
        this.pendingDistancePx = 0;
        this.pendingActiveSec = 0;
        this.pendingBubuMsgs = 0;
      }
    }
  }

  private updateTriggers(): void {
    if (this.dead) return;
    for (const tr of this.level.triggers) {
      if (tr.once && this.triggeredZones.has(tr.id)) continue;
      if (
        this.px >= tr.x &&
        this.px <= tr.x + tr.w &&
        this.py >= tr.y &&
        this.py <= tr.y + tr.h
      ) {
        this.triggeredZones.add(tr.id);
        if (tr.dialogueKey) {
          this.showDialogue(
            t(tr.dialogueKey as 'level1End'),
            tr.speaker ?? 'main',
            3.2
          );
        }
        switch (tr.event) {
          case 'collapseBridge':
            for (const p of this.platforms) {
              if (p.def.style === 'bridge' && p.def.kind === 'falling' && !p.triggered) {
                p.triggered = true;
                p.fallTimer = 0.28;
              }
            }
            this.surprisedTimer = 0.6;
            this.audio.playSfx('surprise');
            break;
          case 'movePlatformAway': {
            const p = this.platforms.find((pl) => pl.def.id === tr.targetId);
            if (p) {
              p.triggered = true;
              this.audio.playSfx('surprise');
            }
            break;
          }
          case 'spawnBeeChase': {
            const e = this.enemies.find((en) => en.def.id === tr.targetId);
            if (e) {
              e.active = true;
              this.surprisedTimer = 0.6;
              this.audio.playSfx('bee');
            }
            break;
          }
          case 'dropSign': {
            const s = this.signs.find((sg) => sg.def.id === tr.targetId);
            if (s) {
              s.falling = true;
              this.audio.playSfx('surprise');
            }
            break;
          }
          case 'revealSpring': {
            const p = this.platforms.find((pl) => pl.def.id === tr.targetId);
            if (p && !p.hiddenRevealed) {
              p.hiddenRevealed = true;
              p.solid = true;
              p.alpha = 1;
              this.particles.burstSparkles(p.x + p.def.w / 2, p.y, 10, '#FFB6C8');
              this.audio.playSfx('surprise');
            }
            break;
          }
          case 'showCompanionWindow':
            this.companionInWindowTimer = 4.5;
            this.audio.playSfx('memory');
            break;
          case 'triggerEnding':
            if (!this.endingStarted) {
              this.endingStarted = true;
              this.setScreen('ending');
            }
            break;
        }
      }
    }
  }

  private updateEnding(dt: number): void {
    this.endingTime += dt;
    // Ambient floating rose petals & warm hearts
    this.ambientTimer -= dt;
    if (this.ambientTimer <= 0) {
      this.ambientTimer = 0.22;
      this.particles.spawn(
        Math.random() < 0.35 ? 'heart' : 'petal',
        this.camX + Math.random() * this.viewport.viewW,
        -10,
        -18 + Math.random() * 20,
        22 + Math.random() * 22,
        Math.random() < 0.35 ? 6.5 : 5.5,
        6,
        Math.random() < 0.5 ? '#FFB6C8' : '#FFE49A'
      );
    }

    const lang = getLanguage();
    const lines = lang === 'sq' ? PERSONALIZATION.endingLinesSq : PERSONALIZATION.endingLinesEn;
    const finalMsg = lang === 'sq' ? PERSONALIZATION.endingFinalSq : PERSONALIZATION.endingFinalEn;

    if (this.endingTime < 1.2) {
      // Step 1 — Discovery: Bubu waves, Dudu surprised
      this.px = 1690;
      this.compX = 2070;
      this.facing = 1;
      this.compFacing = -1;
      this.duduAnimator.setFrame(12);
      this.bubuAnimator.play('wave');
      this.bubuAnimator.update(dt, false);
      this.camX = damp(this.camX, 1250, 2.5, dt);
    } else if (this.endingTime < 3.0) {
      // Step 2 — Running toward each other
      const tNorm = Math.min(1, (this.endingTime - 1.2) / 1.8);
      this.px = 1690 + tNorm * 212;
      this.compX = 2070 - tNorm * 130;
      this.facing = 1;
      this.compFacing = -1;
      this.duduAnimator.play('run');
      this.duduAnimator.setRateMultiplier(1.0);
      this.duduAnimator.update(dt, false);
      this.bubuAnimator.play('run');
      this.bubuAnimator.setRateMultiplier(1.0);
      this.bubuAnimator.update(dt, false);
      this.camX = damp(this.camX, 1280, 3.2, dt);
    } else if (this.endingTime < 4.9) {
      // Step 3 — Hug (Together.hug)
      if (!this.endingHugSfxPlayed) {
        this.endingHugSfxPlayed = true;
        this.audio.playSfx('hug');
        this.particles.burstHearts(1922, 480, 10, VISUAL_TOKENS.primaryPink);
      }
      this.togetherAnimator.play('hug');
      this.togetherAnimator.update(dt, false);
      if (Math.random() < 0.14) {
        this.particles.burstHearts(1922, 476, 1, VISUAL_TOKENS.primaryPink);
      }
    } else if (this.endingTime < 6.8) {
      // Step 4 — Flower gift (Together.gift)
      this.togetherAnimator.play('gift');
      this.togetherAnimator.update(dt, false);
    } else if (this.endingTime < 8.8) {
      // Step 5 — Kiss (Together.kiss)
      if (!this.endingKissSfxPlayed) {
        this.endingKissSfxPlayed = true;
        this.audio.playSfx('kiss');
        this.particles.burstHearts(1922, 472, 12, VISUAL_TOKENS.primaryPink);
      }
      this.togetherAnimator.play('kiss');
      this.togetherAnimator.update(dt, false);
      if (Math.random() < 0.1) {
        this.particles.burstHearts(1922, 468, 1, VISUAL_TOKENS.softPink);
      }
    } else {
      // Step 6 & 7 — Nighttime cuddle loop (Together.cuddle)
      this.togetherAnimator.play('cuddle');
      this.togetherAnimator.update(dt, false);
      const tMsg = this.endingTime - 8.8;
      const lineIdx = Math.min(lines.length - 1, Math.floor(tMsg / 2.4));
      this.endingStep = lineIdx;
      const lineLocalT = tMsg - lineIdx * 2.4;
      const fullLine = lines[lineIdx];
      const charCount = Math.min(fullLine.length, Math.floor(lineLocalT * 26));
      this.endingText = fullLine.slice(0, charCount);

      if (tMsg > lines.length * 2.4 + 0.6) {
        this.endingText = finalMsg;
        this.endingFinalVisible = true;
      }
      if (tMsg > lines.length * 2.4 + 1.8) {
        this.endingControlsVisible = true;
      }
    }

    this.hudEmitTimer += dt;
    if (this.hudEmitTimer >= 0.06) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }
  }

  private showBubuMessage(text: string, expression: BubuExpression, fromIdle = false): void {
    if (!this.settings.bubuMessagesEnabled) return;
    this.bubuMessage = {
      id: this.nextBubuMsgId++,
      text,
      expression,
      fromIdle,
    };
    this.bubuMessageTimer = 3.9;
    this.pendingBubuMsgs += 1;
    this.audio.playSfx('message');
    this.emitHud();
  }

  private triggerDeath(): void {
    if (this.dead) return;
    this.dead = true;
    this.deathsInLevel += 1;
    this.consecutiveCheckpointDeaths += 1;
    this.respawnTimer = GAME_CONFIG.RESPAWN_DURATION_MS / 1000;
    this.anim = 'defeat';
    this.audio.playSfx('fall');
    this.addTrauma(0.38);
    this.hitstopTimer = 0.04;
    this.particles.burstSparkles(this.px, Math.min(this.py - 20, this.level.deathY - 60), 12, VISUAL_TOKENS.softPink);

    // Check Bubu dynamic death-milestone messages (3, 5, 10, 15, 20, 30, 40, 50, 75, 100)
    const milestone = findMilestoneForDeaths(this.consecutiveCheckpointDeaths, this.shownBubuMilestones);
    if (milestone) {
      this.shownBubuMilestones.push(milestone.deaths);
      const msg = getLanguage() === 'sq' ? milestone.textSq : milestone.textEn;
      this.showBubuMessage(msg, milestone.expression);
    } else if (this.consecutiveCheckpointDeaths > 100 && this.consecutiveCheckpointDeaths % 25 === 0) {
      const idx = Math.floor(this.consecutiveCheckpointDeaths / 25) % BUBU_EXTRA_MESSAGES.length;
      const extra = BUBU_EXTRA_MESSAGES[idx];
      this.showBubuMessage(getLanguage() === 'sq' ? extra.textSq : extra.textEn, extra.expression);
    }

    this.flushPendingStats(true);
    this.emitHud();
  }

  private finishLevel(): void {
    if (this.levelCompleteFired) return;
    this.levelCompleteFired = true;
    this.celebrateTimer = 2.0;
    this.audio.playSfx('levelComplete');
    this.particles.burstHearts(this.px, this.py - 40, 18, VISUAL_TOKENS.primaryPink);
    this.particles.burstSparkles(this.px, this.py - 40, 20, VISUAL_TOKENS.gold);
    this.flushPendingStats(true);

    const hasCollectibles = this.level.id <= 6;
    this.callbacks.onLevelComplete({
      levelId: this.level.id,
      levelTitle: t(this.level.titleKey as 'level1Title'),
      completionTimeSec: this.levelElapsedSec,
      bestTimeSec: null,
      isNewBest: false,
      heartsCollected: hasCollectibles ? this.collectedHearts.size : 0,
      heartsTotal: hasCollectibles ? 20 : 0,
      hasCollectibles,
      goldenCollected: hasCollectibles ? this.goldenCollected : false,
      memoryCollected: hasCollectibles ? this.memoryCollected : false,
      memoryTitleKey: this.level.memoryTitleKey,
      deathsInLevel: this.deathsInLevel,
      hasNextLevel: this.level.id < GAME_CONFIG.TOTAL_LEVELS,
      endDialogue: t(this.level.endDialogueKey as 'level1End'),
    });
  }

  private showDialogue(
    text: string,
    speaker: 'main' | 'companion' | 'sign' | 'note',
    durationSec = 2.8
  ): void {
    this.dialogueText = text;
    this.dialogueSpeaker = speaker;
    this.dialogueTimer = durationSec;
    this.emitHud();
  }

  private addTrauma(amount: number): void {
    if (!this.settings.cameraShake || this.settings.reducedMotion) return;
    this.trauma = Math.min(1, this.trauma + amount);
  }

  private updateCamera(dt: number): void {
    const viewW = this.viewport.viewW;
    const viewH = this.viewport.viewH;
    const lookAhead = this.facing * (this.viewport.isPortrait ? 55 : 95);
    const targetX = clamp(
      this.px + lookAhead - viewW * this.viewport.playerAnchorX,
      0,
      Math.max(0, this.level.worldWidth - viewW)
    );
    const minY = Math.min(-80, -(viewH - GAME_CONFIG.LOGICAL_HEIGHT) * 0.65);
    const targetY = clamp(
      this.py - viewH * this.viewport.playerAnchorY,
      minY,
      Math.max(0, this.level.worldHeight - viewH)
    );
    this.camX = damp(this.camX, targetX, 6.2, dt);
    this.camY = damp(this.camY, targetY, 4.5, dt);
  }

  private emitHud(): void {
    const hasCollectibles = this.level.id <= 6;
    this.callbacks.onHudUpdate({
      screen: this.screen,
      levelId: this.level.id,
      levelTitle: t(this.level.titleKey as 'level1Title'),
      heartsCollected: hasCollectibles ? this.collectedHearts.size : 0,
      heartsTotal: hasCollectibles ? 20 : 0,
      hasCollectibles,
      goldenCollected: hasCollectibles ? this.goldenCollected : false,
      memoryCollected: hasCollectibles ? this.memoryCollected : false,
      progress: clamp(
        (this.px - this.level.spawnX) / Math.max(1, this.level.goalX - this.level.spawnX),
        0,
        1
      ),
      elapsedSec: this.levelElapsedSec,
      deathsInLevel: this.deathsInLevel,
      muted: this.settings.muted,
      interactPrompt: this.interactPrompt,
      dialogueText: this.dialogueText,
      dialogueSpeaker: this.dialogueSpeaker,
      bubuMessage: this.bubuMessage,
      idleBubbleText: this.idleBubbleText,
      tutorialHint: this.tutorialHint,
      introSkippable: this.screen === 'intro',
      endingStep: this.endingStep,
      endingText: this.endingText,
      endingFinalVisible: this.endingFinalVisible,
      endingControlsVisible: this.endingControlsVisible,
      perfectEndingUnlocked: this.perfectEndingUnlocked,
      perfectEndingStep: this.perfectEndingStep,
      perfectEndingText: this.perfectEndingText,
    });
  }

  // ==================== RENDERING ====================

  private render(): void {
    const ctx = this.ctx;
    const w = this.viewport.viewW;
    const h = this.viewport.viewH;
    if (this.screen === 'worldmap') {
      return;
    }
    ctx.clearRect(0, 0, w, h);

    if (
      this.screen === 'menu' ||
      this.screen === 'credits' ||
      this.screen === 'statistics' ||
      this.screen === 'perfectEnding'
    ) {
      this.renderMenuBackdrop(ctx, w, h);
      return;
    }

    if (this.screen === 'intro') {
      this.renderIntro(ctx, w, h);
      return;
    }

    this.renderGameplay(ctx, w, h);
  }

  /** Cinematic nighttime lake scene shared by Main Menu, Credits, Statistics, and Perfect Ending */
  private renderMenuBackdrop(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const isStats = this.screen === 'statistics';
    const isPerfect = this.screen === 'perfectEnding';
    const isPortraitMenu = this.viewport.isPortrait && this.screen === 'menu';
    const groundFraction = isPortraitMenu ? 0.56 : 0.84;
    const groundY = drawNightMenuBackdrop(
      ctx,
      w,
      h,
      this.totalTime,
      this.settings.visualQuality,
      !isPortraitMenu,
      groundFraction
    );

    // Center Dudu & Bubu cleanly above bottom buttons on portrait phones; keep right-side hero composition on landscape/desktop
    const poseX = isStats || isPerfect || isPortraitMenu ? w * 0.5 : w * 0.72;
    const poseY = isStats ? h * 0.96 : groundY + 4;
    const cfg = SPRITE_CHARACTER_CONFIG.together;
    const poseScale = isStats
      ? cfg.statsScale
      : isPerfect
        ? cfg.menuScale * 0.95
        : isPortraitMenu
          ? cfg.menuScale * 0.9
          : cfg.menuScale;
    characterAssets.drawFrame(ctx, 'Together', {
      x: poseX,
      y: poseY,
      frame: this.togetherAnimator.getFrame(),
      scale: poseScale,
      shadow: true,
      shadowScale: 1.0,
      shadowAlpha: 0.34,
    });

    // Animated golden heart emblem in the sky on Main Menu once Perfect Ending is unlocked
    if (this.perfectEndingUnlocked && !isStats) {
      const gx = poseX;
      const gy = groundY - (isPerfect ? 265 : 248) + Math.sin(this.totalTime * 2.5) * 6;
      const glow = ctx.createRadialGradient(gx, gy, 6, gx, gy, 42);
      glow.addColorStop(0, 'rgba(255, 212, 71, 0.72)');
      glow.addColorStop(1, 'rgba(255, 212, 71, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, gy, 42, 0, Math.PI * 2);
      ctx.fill();
      drawHeartShape(ctx, gx, gy, 15, VISUAL_TOKENS.gold, VISUAL_TOKENS.chocolateOutline, true);
    }

    this.particles.draw(ctx);
  }

  /** v2 Opening Cinematic: Picnic strawberry steal, flower walk, magical breeze umbrella lift, determined chase */
  private renderIntro(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const tSec = this.introTime;
    drawBackground(ctx, 'meadow', w, h, tSec * 12, this.totalTime, this.settings.visualQuality);

    // Center the 1280px picnic stage horizontally on portrait/narrow screens and vertically above touch safe area
    const introOffsetX = Math.round((w - GAME_CONFIG.LOGICAL_WIDTH) * 0.5 + (this.viewport.isPortrait ? 85 : 0));
    const introOffsetY = this.viewport.isPortrait ? Math.round((h - GAME_CONFIG.LOGICAL_HEIGHT) * 0.44) : 0;
    ctx.save();
    ctx.translate(introOffsetX, introOffsetY);

    ctx.fillStyle = VISUAL_TOKENS.limeGrass;
    ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-introOffsetX - 40, 535, w + 80, Math.max(260, h - introOffsetY - 510), 40);
    ctx.fill();
    ctx.stroke();

    drawDecoration(ctx, { kind: 'tree', x: 190, y: 540, scale: 1.15 }, 'meadow', this.totalTime);
    drawDecoration(ctx, { kind: 'cottage', x: 1090, y: 540, scale: 0.85 }, 'meadow', this.totalTime);
    drawDecoration(ctx, { kind: 'flowerPatch', x: 840, y: 545, scale: 1.1 }, 'meadow', this.totalTime);

    // Picnic blanket
    ctx.fillStyle = VISUAL_TOKENS.softPink;
    ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(410, 526, 220, 22, 8);
    ctx.fill();
    ctx.stroke();

    // Scene 1 (0..4s): Cozy picnic using Together.cuddle transitioning to surprise + Bubu laugh!
    const introDuduScale = SPRITE_CHARACTER_CONFIG.dudu.cinematicScale * 1.45;
    const introBubuScale = SPRITE_CHARACTER_CONFIG.bubu.cinematicScale * 1.45;
    const introTogetherScale = SPRITE_CHARACTER_CONFIG.together.reunionScale * 1.55;

    if (tSec < 1.35) {
      characterAssets.drawFrame(ctx, 'Together', {
        x: 520,
        y: 540,
        frame: this.togetherAnimator.getFrame(),
        scale: introTogetherScale,
        shadow: true,
      });
      drawHeartShape(ctx, 520, 412 + Math.sin(tSec * 4) * 8, 12, VISUAL_TOKENS.primaryPink, VISUAL_TOKENS.chocolateOutline, true);
    } else if (tSec < 4.0) {
      characterAssets.drawFrame(ctx, 'Dudu', {
        x: 465,
        y: 540,
        frame: 12, // surprised
        scale: introDuduScale,
        flipX: false,
        shadow: true,
      });
      characterAssets.drawFrame(ctx, 'Bubu', {
        x: 575,
        y: 540,
        frame: 14, // laughing
        scale: introBubuScale,
        flipX: true,
        shadow: true,
      });
      drawHeartShape(ctx, 520, 418 + Math.sin(tSec * 4) * 8, 12, VISUAL_TOKENS.primaryPink, VISUAL_TOKENS.chocolateOutline, true);
    }
    // Scene 2 (4..7.5s): Dudu walks to pick a flower (uses Dudu frame 15 holding flower!)
    else if (tSec < 7.5) {
      const p = (tSec - 4.0) / 3.5;
      const walkFrame = [4, 5, 6, 7][Math.floor(this.totalTime * 6) % 4];
      characterAssets.drawFrame(ctx, 'Dudu', {
        x: 465 + p * 315,
        y: 540,
        frame: p > 0.72 ? 15 : walkFrame,
        scale: introDuduScale,
        flipX: false,
        shadow: true,
      });
      const waveFrame = Math.floor(this.totalTime * 5) % 2 === 0 ? 12 : 13;
      characterAssets.drawFrame(ctx, 'Bubu', {
        x: 575,
        y: 540,
        frame: waveFrame,
        scale: introBubuScale,
        flipX: false,
        shadow: true,
      });
      if (p <= 0.72) {
        drawFlower(ctx, 825, 536, 1.35, VISUAL_TOKENS.lavender);
      }
    }
    // Scene 3 (7.5..11.2s): Playful magical breeze lifts Bubu away holding a pink umbrella prop!
    else if (tSec < 11.2) {
      const p = (tSec - 7.5) / 3.7;
      characterAssets.drawFrame(ctx, 'Dudu', {
        x: 780,
        y: 540,
        frame: 12, // surprised
        scale: introDuduScale,
        flipX: true,
        shadow: true,
      });
      const bx = 575 + p * 540;
      const by = 540 - p * 365;
      const bScale = Math.max(0.18, introBubuScale * (1 - p * 0.45));

      // Separate pink umbrella prop floating cleanly above Bubu
      ctx.save();
      ctx.translate(bx, by - bScale * 235);
      ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(0, 38);
      ctx.stroke();
      ctx.fillStyle = '#FF80AB';
      ctx.beginPath();
      ctx.arc(0, -28, 42, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      characterAssets.drawFrame(ctx, 'Bubu', {
        x: bx,
        y: by,
        frame: 10, // airborne
        scale: bScale,
        flipX: true,
        shadow: false,
      });

      // Bubu calling bubble: "Duduuuu!"
      ctx.save();
      ctx.fillStyle = VISUAL_TOKENS.warmPaper;
      ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(bx - 125, by - 175, 150, 44, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = VISUAL_TOKENS.primaryPink;
      ctx.font = '700 21px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t('introBubuCall'), bx - 50, by - 153);
      ctx.restore();
    }
    // Scene 4 (11.2..16.5s): Determined Dudu runs toward adventure!
    else {
      const p = Math.min(1, (tSec - 11.2) / 5.3);
      const runStart = p > 0.36;
      const dx = runStart ? 780 + (p - 0.36) * 760 : 780;
      const runFrame = [4, 5, 6, 7][Math.floor(this.totalTime * 11) % 4];
      characterAssets.drawFrame(ctx, 'Dudu', {
        x: dx,
        y: 540,
        frame: runStart ? runFrame : 15,
        scale: introDuduScale * 1.04,
        flipX: false,
        shadow: true,
      });

      ctx.save();
      ctx.fillStyle = VISUAL_TOKENS.warmPaper;
      ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.lineWidth = 3.5;
      const boxW = Math.min(520, w - 48);
      const boxCenterX = GAME_CONFIG.LOGICAL_WIDTH / 2 - introOffsetX;
      ctx.beginPath();
      ctx.roundRect(boxCenterX - boxW / 2, 145, boxW, 76, 24);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = VISUAL_TOKENS.chocolateOutline;
      ctx.font = '700 24px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(t('introDuduReply'), boxCenterX, 183, boxW - 28);
      ctx.restore();
    }

    this.particles.draw(ctx);
    ctx.restore();
  }

  private renderGameplay(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const shakeAmt = this.trauma * this.trauma * 10;
    const shakeX = (Math.random() - 0.5) * shakeAmt;
    const shakeY = (Math.random() - 0.5) * shakeAmt;

    drawBackground(
      ctx,
      this.level.biome,
      w,
      h,
      this.camX,
      this.totalTime,
      this.settings.visualQuality,
      this.level.worldHeight - this.camY
    );

    ctx.save();
    ctx.translate(-Math.round(this.camX + shakeX), -Math.round(this.camY + shakeY));

    // Background decorations (non-secret)
    for (const deco of this.level.decorations) {
      if (deco.secretCover) continue;
      if (deco.x < this.camX - 240 || deco.x > this.camX + w + 240) continue;
      drawDecoration(
        ctx,
        deco,
        this.level.biome,
        this.totalTime,
        1,
        deco.kind === 'castleWindow' && this.companionInWindowTimer > 0
      );
    }

    // Checkpoints
    for (const cp of this.level.checkpoints) {
      drawCheckpoint(ctx, cp, this.activeCheckpointId === cp.id, this.totalTime);
    }

    // Switches
    for (const sw of this.switches) {
      drawSwitch(ctx, sw.def, sw.active);
    }

    // Signs
    for (const s of this.signs) {
      drawSign(ctx, s.def.x, s.def.y, s.tilt, s.def.isFakeFinish);
    }

    // Platforms
    for (const p of this.platforms) {
      if (p.x + p.def.w < this.camX - 100 || p.x > this.camX + w + 100) continue;
      const st: PlatformRenderState = {
        x: p.x,
        y: p.y,
        visible: p.hiddenRevealed,
        alpha: p.alpha,
        shakeX: p.shakeX,
        shakeY: p.shakeY,
        bounceSquash: p.bounceSquash,
        openProgress: p.openProgress,
      };
      drawPlatform(ctx, p.def, st, this.totalTime);
    }

    // Collectibles
    for (const c of this.level.collectibles) {
      if (c.kind === 'heart' && this.collectedHearts.has(c.id)) continue;
      if (c.kind === 'golden' && this.goldenCollected) continue;
      if (c.kind === 'memory' && this.memoryCollected) continue;
      drawCollectible(ctx, c, this.totalTime, 1);
    }

    // Level 1..6 glowing heart goal portal
    if (this.level.id < 7) {
      const gx = this.level.goalX;
      const gy = this.level.goalY;
      const pulse = 0.88 + 0.12 * Math.sin(this.totalTime * 4);
      const glow = ctx.createRadialGradient(gx, gy - 48, 8, gx, gy - 48, 72 * pulse);
      glow.addColorStop(0, 'rgba(255, 182, 200, 0.85)');
      glow.addColorStop(1, 'rgba(255, 182, 200, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(gx, gy - 48, 72 * pulse, 0, Math.PI * 2);
      ctx.fill();
      drawHeartShape(ctx, gx, gy - 50 + Math.sin(this.totalTime * 3) * 7, 22, VISUAL_TOKENS.primaryPink, VISUAL_TOKENS.chocolateOutline, true);
    } else if (this.screen === 'ending' && this.endingTime >= 3.0) {
      // Smooth reunion shared sprite: Together.hug -> Together.gift -> Together.kiss -> Together.cuddle
      const isNightCuddle = this.endingTime >= 8.8;
      if (isNightCuddle) {
        const fade = Math.min(0.62, (this.endingTime - 8.8) * 0.4);
        ctx.fillStyle = `rgba(13, 23, 54, ${fade.toFixed(3)})`;
        ctx.fillRect(this.camX - 40, this.camY - 40, w + 80, h + 80);
      }
      characterAssets.drawFrame(ctx, 'Together', {
        x: 1922,
        y: 540,
        frame: this.togetherAnimator.getFrame(),
        scale: SPRITE_CHARACTER_CONFIG.together.reunionScale * (isNightCuddle ? 1.48 : 1.12),
        shadow: true,
        shadowScale: 1.0,
      });
    } else {
      // Level 7: Bubu waiting/waving/running in the flower garden!
      const bubuFrame =
        this.screen === 'ending'
          ? this.bubuAnimator.getFrame()
          : this.bubuAnimator.getFrame();
      characterAssets.drawFrame(ctx, 'Bubu', {
        x: this.compX,
        y: this.compY,
        frame: bubuFrame,
        scale: SPRITE_CHARACTER_CONFIG.bubu.gameplayScale,
        flipX: this.compFacing === -1,
        shadow: true,
      });
    }

    // Enemies & Hazards
    for (const e of this.enemies) {
      if (!e.active) continue;
      drawEnemy(ctx, e.def, e.x, e.y, e.angle, this.totalTime, e.facing);
    }

    // Player (Dudu) — skip standalone draw during Together reunion pose (already drawn together)
    if (!(this.screen === 'ending' && this.endingTime >= 3.0)) {
      const aura = this.getAuraStyle();
      // Subtle golden-heart aura drawn BEHIND sprite (never tints Dudu.png!)
      if (aura !== 'none') {
        ctx.save();
        if (aura === 'softGlow') {
          const g = ctx.createRadialGradient(this.px, this.py - 40, 8, this.px, this.py - 40, 56);
          g.addColorStop(0, 'rgba(255, 224, 125, 0.42)');
          g.addColorStop(1, 'rgba(255, 224, 125, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(this.px, this.py - 40, 56, 0, Math.PI * 2);
          ctx.fill();
        } else if (aura === 'starlight') {
          for (let i = 0; i < 4; i++) {
            const ang = this.totalTime * 2.2 + i * (Math.PI / 2);
            const sx = this.px + Math.cos(ang) * 36;
            const sy = this.py - 42 + Math.sin(ang) * 24;
            ctx.fillStyle = '#FFE97D';
            ctx.beginPath();
            ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (aura === 'heartFloat') {
          const hx = this.px + Math.sin(this.totalTime * 2.4) * 18;
          const hy = this.py - 84 - ((this.totalTime * 16) % 24);
          drawHeartShape(ctx, hx, hy, 5.5, VISUAL_TOKENS.primaryPink, '', false);
        }
        ctx.restore();
      }

      // Death / respawn frame selection: 0-120ms surprised (12), then dizzy defeat (13)
      let duduFrame = this.duduAnimator.getFrame();
      if (this.dead) {
        const deathElapsed = GAME_CONFIG.RESPAWN_DURATION_MS / 1000 - this.respawnTimer;
        duduFrame = deathElapsed < 0.14 ? 12 : 13;
      }

      // Subtle horizontal shiver on snow biome when idle
      const shiverX =
        !this.dead && this.level.biome === 'snow' && this.grounded && Math.abs(this.pvx) < 18
          ? Math.sin(this.totalTime * 28) * 1.1
          : 0;

      const invulnAlpha =
        this.invulnTimer > 0 && Math.floor(this.invulnTimer * 16) % 2 === 0 ? 0.55 : 1;

      characterAssets.drawFrame(ctx, 'Dudu', {
        x: this.px,
        y: this.py,
        frame: duduFrame,
        scale: SPRITE_CHARACTER_CONFIG.dudu.gameplayScale,
        flipX: this.facing === -1,
        squashX: this.scaleX,
        squashY: this.scaleY,
        offsetX: shiverX,
        alpha: invulnAlpha,
        shadow: this.grounded,
        shadowScale: this.grounded ? 1 : 0.65,
      });

      // Tiny Bubu photograph prop held during 25s idle interaction (separate from sprite sheet)
      if (this.holdingBubuPhoto && !this.dead) {
        ctx.save();
        ctx.translate(this.px + this.facing * 26, this.py - 34);
        ctx.rotate(this.facing * 0.18);
        ctx.fillStyle = '#FFFAF0';
        ctx.strokeStyle = VISUAL_TOKENS.chocolateOutline;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-9, -11, 18, 22, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7AD4FF';
        ctx.fillRect(-6.5, -8.5, 13, 12);
        drawHeartShape(ctx, 0, -2.5, 3.2, VISUAL_TOKENS.primaryPink, '', false);
        ctx.restore();
      }
    }

    // Secret foreground cover trees that fade when player approaches
    for (const deco of this.level.decorations) {
      if (!deco.secretCover) continue;
      const dist = Math.hypot(this.px - deco.x, this.py - deco.y);
      const coverAlpha = dist < 165 ? 0.35 : 0.96;
      drawDecoration(ctx, deco, this.level.biome, this.totalTime, coverAlpha);
    }

    // World particles
    this.particles.draw(ctx);

    ctx.restore();

    // Soft atmospheric night lighting for Level 5 (warm lantern glow around Dudu)
    if (this.level.darknessLevel && this.level.darknessLevel > 0) {
      const screenPx = this.px - this.camX;
      const screenPy = this.py - 32 - this.camY;
      const darkGrad = ctx.createRadialGradient(screenPx, screenPy, 90, screenPx, screenPy, 380);
      darkGrad.addColorStop(0, 'rgba(20, 26, 48, 0)');
      darkGrad.addColorStop(1, `rgba(18, 24, 48, ${this.level.darknessLevel})`);
      ctx.fillStyle = darkGrad;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
