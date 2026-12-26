import { characterAssets } from './CharacterAssets';
import { SPRITE_CHARACTER_CONFIG, type CharacterSheetKey } from './CharacterConfig';

/**
 * Lightweight frame-stepping animator without React re-renders.
 * Never restarts the same clip when play() is called every tick.
 */
export class CharacterAnimator {
  public readonly sheet: CharacterSheetKey;
  private activeKey = '';
  private frameCursor = 0;
  private elapsed = 0;
  private currentFrame = 0;
  private rateMultiplier = 1;
  private paused = false;
  private finished = false;
  private onComplete?: () => void;

  // Natural irregular blinking state (for idle)
  private nextBlinkTimer = 2.8;
  private blinkRemaining = 0;
  private doubleBlinkQueued = false;

  constructor(sheet: CharacterSheetKey) {
    this.sheet = sheet;
    this.resetBlinkTimer();
  }

  private resetBlinkTimer(): void {
    const { blinkMinSec, blinkMaxSec } = SPRITE_CHARACTER_CONFIG;
    this.nextBlinkTimer = blinkMinSec + Math.random() * (blinkMaxSec - blinkMinSec);
  }

  public getClipKey(): string {
    return this.activeKey;
  }

  public getFrame(): number {
    return this.currentFrame;
  }

  public isFinished(): boolean {
    return this.finished;
  }

  public setRateMultiplier(mult: number): void {
    this.rateMultiplier = Math.max(0.25, Math.min(2.2, mult));
  }

  public setFrame(frame: number): void {
    this.currentFrame = Math.max(0, Math.min(SPRITE_CHARACTER_CONFIG.totalFrames - 1, Math.floor(frame)));
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
  }

  public play(clipName: string, forceRestart = false, onComplete?: () => void): void {
    const fullKey = clipName.includes('.') ? clipName : `${this.sheet}.${clipName}`;
    if (this.activeKey === fullKey && !forceRestart) {
      return;
    }
    this.activeKey = fullKey;
    this.frameCursor = 0;
    this.elapsed = 0;
    this.finished = false;
    this.onComplete = onComplete;
    const clip = characterAssets.getClip(fullKey);
    if (clip && clip.frames.length > 0) {
      this.currentFrame = clip.frames[0];
    }
  }

  public update(dt: number, allowNaturalBlink = true): number {
    if (this.paused) return this.currentFrame;

    // Natural irregular blinking during idle (frames 0/1 -> 2 -> 0)
    const isIdle = this.activeKey === `${this.sheet}.idle`;
    if (isIdle && allowNaturalBlink && this.sheet !== 'Together') {
      if (this.blinkRemaining > 0) {
        this.blinkRemaining -= dt;
        this.currentFrame = 2;
        if (this.blinkRemaining <= 0) {
          this.currentFrame = 0;
          if (this.doubleBlinkQueued) {
            this.doubleBlinkQueued = false;
            this.nextBlinkTimer = 0.14;
          } else {
            this.resetBlinkTimer();
          }
        }
        return this.currentFrame;
      }
      this.nextBlinkTimer -= dt;
      if (this.nextBlinkTimer <= 0) {
        this.blinkRemaining = SPRITE_CHARACTER_CONFIG.blinkDurationSec;
        this.doubleBlinkQueued = Math.random() < 0.24;
        this.currentFrame = 2;
        return this.currentFrame;
      }
      // Subtle idle breathing alternation (frame 0 & 1 without mechanical closed eyes)
      this.elapsed += dt * this.rateMultiplier;
      this.currentFrame = Math.floor(this.elapsed * 1.35) % 2 === 0 ? 0 : 1;
      return this.currentFrame;
    }

    const clip = characterAssets.getClip(this.activeKey);
    if (!clip || clip.frames.length === 0) return this.currentFrame;

    if (this.finished) {
      this.currentFrame = clip.frames[clip.frames.length - 1];
      return this.currentFrame;
    }

    const frameDur = 1 / Math.max(0.5, clip.fps * this.rateMultiplier);
    this.elapsed += dt;
    while (this.elapsed >= frameDur) {
      this.elapsed -= frameDur;
      if (this.frameCursor + 1 < clip.frames.length) {
        this.frameCursor += 1;
      } else if (clip.repeat === -1) {
        this.frameCursor = 0;
      } else {
        this.finished = true;
        this.currentFrame = clip.frames[clip.frames.length - 1];
        const cb = this.onComplete;
        this.onComplete = undefined;
        cb?.();
        return this.currentFrame;
      }
    }
    this.currentFrame = clip.frames[this.frameCursor];
    return this.currentFrame;
  }
}

/**
 * Pure helper mapping airborne vertical velocity to the authoritative jump frames:
 * Frame 8 = crouch/landing compression, Frame 9 = rise, Frame 10 = apex, Frame 11 = fall.
 */
export function selectAirborneFrame(vy: number): number {
  if (vy < SPRITE_CHARACTER_CONFIG.jumpRiseThreshold) return 9;
  if (vy > SPRITE_CHARACTER_CONFIG.jumpFallThreshold) return 11;
  return 10;
}
