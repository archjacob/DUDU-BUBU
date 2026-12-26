import {
  SPRITE_ASSET_BASE,
  SPRITE_CHARACTER_CONFIG,
  type CharacterSheetKey,
} from './CharacterConfig';
import type { AnimationClipDef, BearAnimationManifest } from './CharacterStates';

export interface LoadedSpriteSheet {
  key: CharacterSheetKey;
  image: HTMLImageElement;
  width: number;
  height: number;
  frameWidth: number;
  frameHeight: number;
  cols: number;
  rows: number;
  frameCount: number;
}

export interface SpriteDrawOptions {
  x: number; // ground-aligned world/screen X
  y: number; // ground-aligned world/screen Y (feet contact point)
  frame: number; // 0..15
  scale: number;
  flipX?: boolean;
  alpha?: number;
  rotation?: number;
  squashX?: number;
  squashY?: number;
  originX?: number;
  originY?: number;
  offsetX?: number;
  offsetY?: number;
  shadow?: boolean;
  shadowScale?: number;
  shadowAlpha?: number;
}

const SHEET_KEYS: CharacterSheetKey[] = ['Dudu', 'Bubu', 'Together'];

/** Default fallback manifest matching the uploaded animations.json strictly (used only while loading) */
const REGISTERED_CLIPS = new Map<string, AnimationClipDef>();

class CharacterAssetManager {
  private sheets = new Map<CharacterSheetKey, LoadedSpriteSheet>();
  private objectUrls = new Map<CharacterSheetKey, string>();
  private manifest: BearAnimationManifest | null = null;
  private loadPromise: Promise<void> | null = null;
  private loaded = false;
  private progress = 0;
  private errorMessage: string | null = null;
  private listeners = new Set<() => void>();

  public isLoaded(): boolean {
    return this.loaded;
  }

  public getProgress(): number {
    return this.progress;
  }

  public getError(): string | null {
    return this.errorMessage;
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private notify(): void {
    for (const fn of this.listeners) {
      fn();
    }
  }

  public getSheet(key: CharacterSheetKey): LoadedSpriteSheet | null {
    return this.sheets.get(key) ?? null;
  }

  public getManifest(): BearAnimationManifest | null {
    return this.manifest;
  }

  public getClip(clipKey: string): AnimationClipDef | null {
    return REGISTERED_CLIPS.get(clipKey) ?? null;
  }

  public getAllClips(): AnimationClipDef[] {
    return Array.from(REGISTERED_CLIPS.values());
  }

  public getClipsForSheet(sheet: CharacterSheetKey): AnimationClipDef[] {
    return this.getAllClips().filter((c) => c.sheet === sheet);
  }

  public getFrameName(sheet: CharacterSheetKey, frameIndex: number): string {
    const names = this.manifest?.[sheet]?.frames;
    if (!names || frameIndex < 0 || frameIndex >= names.length) return `frame_${frameIndex}`;
    return names[frameIndex];
  }

  public getRegisteredClipCount(): number {
    return REGISTERED_CLIPS.size;
  }

  public getDiagnosticSummary(): string {
    const parts = SHEET_KEYS.map((k) => {
      const s = this.sheets.get(k);
      return s ? `${k}:${s.width}x${s.height}` : `${k}:MISSING`;
    });
    return `${parts.join(' ')} clips=${REGISTERED_CLIPS.size}`;
  }

  public loadAll(): Promise<void> {
    if (this.loaded) return Promise.resolve();
    if (this.loadPromise) return this.loadPromise;

    this.loadPromise = this.performLoad();
    return this.loadPromise;
  }

  private async performLoad(): Promise<void> {
    try {
      this.errorMessage = null;
      let doneSteps = 0;
      const totalSteps = SHEET_KEYS.length + 1;
      const bump = () => {
        doneSteps += 1;
        this.progress = Math.min(1, doneSteps / totalSteps);
        this.notify();
      };

      // Load animations.json
      const jsonUrl = `${SPRITE_ASSET_BASE}animations.json`;
      const res = await fetch(jsonUrl);
      if (!res.ok) {
        throw new Error(`Failed to fetch ${jsonUrl} (${res.status})`);
      }
      const contentType = res.headers.get('content-type') ?? '';
      if (contentType.includes('text/html')) {
        throw new Error(`Asset ${jsonUrl} returned HTML fallback instead of JSON`);
      }
      const parsed = (await res.json()) as BearAnimationManifest;
      this.manifest = parsed;
      this.registerAnimationsFromManifest(parsed);
      bump();

      // Load the 3 primary sprite sheets sequentially to avoid bursting large concurrent downloads
      // through rate-limited preview proxies, with retry + fetch/blob fallback on transient errors.
      for (const key of SHEET_KEYS) {
        const url = `${SPRITE_ASSET_BASE}${key}.png`;
        const img = await this.loadImageWithRetry(key, url);
        const expectedW = SPRITE_CHARACTER_CONFIG.frameWidth * SPRITE_CHARACTER_CONFIG.columns;
        const expectedH = SPRITE_CHARACTER_CONFIG.frameHeight * SPRITE_CHARACTER_CONFIG.rows;
        if (img.naturalWidth !== expectedW || img.naturalHeight !== expectedH) {
          console.warn(
            `[CharacterAssets] ${key}.png dimensions ${img.naturalWidth}x${img.naturalHeight} differ from expected ${expectedW}x${expectedH}`
          );
        }
        const cols = Math.max(1, Math.floor(img.naturalWidth / SPRITE_CHARACTER_CONFIG.frameWidth));
        const rows = Math.max(1, Math.floor(img.naturalHeight / SPRITE_CHARACTER_CONFIG.frameHeight));
        this.sheets.set(key, {
          key,
          image: img,
          width: img.naturalWidth,
          height: img.naturalHeight,
          frameWidth: SPRITE_CHARACTER_CONFIG.frameWidth,
          frameHeight: SPRITE_CHARACTER_CONFIG.frameHeight,
          cols,
          rows,
          frameCount: cols * rows,
        });
        bump();
      }

      this.loaded = true;
      this.progress = 1;
      this.notify();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.errorMessage = msg;
      this.loadPromise = null;
      console.error('[CharacterAssets] Load error:', msg);
      this.notify();
    }
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  private async loadImageWithRetry(key: CharacterSheetKey, url: string): Promise<HTMLImageElement> {
    const retryDelays = [0, 350, 900];
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < retryDelays.length; attempt += 1) {
      if (retryDelays[attempt] > 0) {
        await this.delay(retryDelays[attempt]);
      }

      try {
        if (attempt === 0) {
          return await this.loadImage(url, 'async');
        }
        return await this.loadImageViaFetch(key, url);
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
      }
    }

    throw lastError ?? new Error(`Failed to decode sprite image: ${url}`);
  }

  private async loadImageViaFetch(key: CharacterSheetKey, url: string): Promise<HTMLImageElement> {
    const res = await fetch(url, { credentials: 'include' });
    if (!res.ok) {
      throw new Error(`Failed to fetch sprite image: ${url} (HTTP ${res.status})`);
    }
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().startsWith('image/')) {
      throw new Error(
        `Unexpected content-type for sprite image ${url}: ${contentType || 'unknown'}`
      );
    }
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    try {
      const img = await this.loadImage(objectUrl, 'sync', url);
      const prevUrl = this.objectUrls.get(key);
      if (prevUrl && prevUrl !== objectUrl) {
        URL.revokeObjectURL(prevUrl);
      }
      this.objectUrls.set(key, objectUrl);
      return img;
    } catch (err) {
      URL.revokeObjectURL(objectUrl);
      throw err;
    }
  }

  private loadImage(
    src: string,
    decoding: 'async' | 'sync' = 'async',
    displayUrl: string = src
  ): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error(`Timed out loading sprite image: ${displayUrl}`));
      }, 15000);
      img.decoding = decoding;
      img.onload = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (img.naturalWidth === 0 || img.naturalHeight === 0) {
          reject(new Error(`Decoded empty sprite image: ${displayUrl}`));
          return;
        }
        resolve(img);
      };
      img.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error(`Failed to decode sprite image: ${displayUrl}`));
      };
      img.src = src;
    });
  }

  /** Registers animations once without duplicates (matches sprites.js contract) */
  private registerAnimationsFromManifest(manifest: BearAnimationManifest): void {
    for (const sheetKey of SHEET_KEYS) {
      const data = manifest[sheetKey];
      if (!data || !data.animations) continue;
      for (const [name, clip] of Object.entries(data.animations)) {
        const key = `${sheetKey}.${name}`;
        if (REGISTERED_CLIPS.has(key)) continue;
        // Validate every frame index is strictly within 0..15
        const safeFrames = clip.frames.filter(
          (f) => typeof f === 'number' && Number.isInteger(f) && f >= 0 && f < SPRITE_CHARACTER_CONFIG.totalFrames
        );
        if (safeFrames.length === 0) continue;
        REGISTERED_CLIPS.set(key, {
          key,
          sheet: sheetKey,
          name,
          frames: safeFrames,
          fps: clip.fps > 0 ? clip.fps : 4,
          repeat: clip.repeat,
        });
      }
    }
  }

  /**
   * Draws a single 320x320 frame from a loaded sprite sheet onto a Canvas2D context
   * using smooth linear filtering and calibrated ground-anchor origin (0.5, 308/320).
   */
  public drawFrame(
    ctx: CanvasRenderingContext2D,
    sheetKey: CharacterSheetKey,
    opts: SpriteDrawOptions
  ): boolean {
    const sheet = this.sheets.get(sheetKey);
    if (!sheet) return false;

    const frameIdx = Math.max(0, Math.min(sheet.frameCount - 1, Math.floor(opts.frame)));
    const col = frameIdx % sheet.cols;
    const row = Math.floor(frameIdx / sheet.cols);
    const sx = col * sheet.frameWidth;
    const sy = row * sheet.frameHeight;

    const scale = opts.scale;
    const originX = opts.originX ?? SPRITE_CHARACTER_CONFIG.origin.x;
    const originY = opts.originY ?? SPRITE_CHARACTER_CONFIG.origin.y;
    const drawW = sheet.frameWidth * scale;
    const drawH = sheet.frameHeight * scale;
    const sxScale = (opts.flipX ? -1 : 1) * (opts.squashX ?? 1);
    const syScale = opts.squashY ?? 1;

    // Optional soft grounded contact shadow drawn independently behind the sprite
    if (opts.shadow) {
      const shScale = opts.shadowScale ?? 1;
      const shAlpha = (opts.shadowAlpha ?? 0.24) * shScale;
      if (shAlpha > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(38, 22, 16, ${Math.min(0.45, shAlpha).toFixed(3)})`;
        ctx.beginPath();
        const rx = sheetKey === 'Together' ? drawW * 0.36 * shScale : drawW * 0.24 * shScale;
        const ry = Math.max(3, drawH * 0.048 * shScale);
        ctx.ellipse(opts.x + (opts.offsetX ?? 0), opts.y + 1, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalAlpha = Math.max(0, Math.min(1, opts.alpha ?? 1));
    ctx.translate(opts.x + (opts.offsetX ?? 0), opts.y + (opts.offsetY ?? 0));
    if (opts.rotation) {
      ctx.rotate(opts.rotation);
    }
    ctx.scale(sxScale, syScale);

    ctx.drawImage(
      sheet.image,
      sx,
      sy,
      sheet.frameWidth,
      sheet.frameHeight,
      -drawW * originX,
      -drawH * originY,
      drawW,
      drawH
    );
    ctx.restore();
    return true;
  }
}

export const characterAssets = new CharacterAssetManager();
