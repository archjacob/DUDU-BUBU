export type CharacterSheetKey = 'Dudu' | 'Bubu' | 'Together';

export interface CharacterOrigin {
  x: number;
  y: number;
}

export interface CharacterCalibration {
  frameWidth: number;
  frameHeight: number;
  columns: number;
  rows: number;
  totalFrames: number;
  origin: CharacterOrigin;
  /** Solid collider dimensions kept slightly inside Dudu's ~58x80 visible silhouette */
  colliderWidth: number;
  colliderHeight: number;
  /** Physics-driven jump thresholds (px/s) */
  jumpRiseThreshold: number;
  jumpFallThreshold: number;
  /** Natural irregular blink interval (seconds) */
  blinkMinSec: number;
  blinkMaxSec: number;
  blinkDurationSec: number;
  dudu: {
    texture: 'Dudu';
    gameplayScale: number;
    menuScale: number;
    worldMapScale: number;
    cinematicScale: number;
    walkFPS: number;
    runFPS: number;
    /** Approximate visible non-transparent bounds in frame 0 (320x320) */
    headCrop: { x: number; y: number; w: number; h: number };
  };
  bubu: {
    texture: 'Bubu';
    gameplayScale: number;
    menuScale: number;
    worldMapScale: number;
    cinematicScale: number;
    walkFPS: number;
    runFPS: number;
    headCrop: { x: number; y: number; w: number; h: number };
  };
  together: {
    texture: 'Together';
    /** Matches Dudu/Bubu gameplay heights (~81px visible height) during reunion */
    reunionScale: number;
    /** Crisp native-resolution scale on the 1280x720 nighttime main menu */
    menuScale: number;
    creditsScale: number;
    statsScale: number;
    cuddleFPS: number;
    hugFPS: number;
    kissFPS: number;
    giftFPS: number;
  };
}

export const SPRITE_CHARACTER_CONFIG: CharacterCalibration = {
  frameWidth: 320,
  frameHeight: 320,
  columns: 4,
  rows: 4,
  totalFrames: 16,
  origin: {
    x: 0.5,
    y: 308 / 320, // 0.9625 from animations.json & measured footY=307..308
  },
  colliderWidth: 40,
  colliderHeight: 62,
  jumpRiseThreshold: -80,
  jumpFallThreshold: 80,
  blinkMinSec: 2.5,
  blinkMaxSec: 5.0,
  blinkDurationSec: 0.13,
  dudu: {
    texture: 'Dudu',
    gameplayScale: 0.285, // ~80.4px visible height on 1280x720
    menuScale: 0.78,
    worldMapScale: 0.145,
    cinematicScale: 0.30,
    walkFPS: 6,
    runFPS: 11,
    headCrop: { x: 46, y: 18, w: 228, h: 196 },
  },
  bubu: {
    texture: 'Bubu',
    gameplayScale: 0.27, // ~74.3px visible height (slightly smaller than Dudu)
    menuScale: 0.74,
    worldMapScale: 0.14,
    cinematicScale: 0.285,
    walkFPS: 6,
    runFPS: 11,
    headCrop: { x: 42, y: 26, w: 236, h: 196 },
  },
  together: {
    texture: 'Together',
    reunionScale: 0.305, // ~81.4px visible height matching Dudu
    menuScale: 0.88, // ~234px visible height, under 320px native (zero blur)
    creditsScale: 0.42,
    statsScale: 0.38,
    cuddleFPS: 2,
    hugFPS: 5,
    kissFPS: 5,
    giftFPS: 4,
  },
};

const viteBase = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
const normalizedBase = viteBase.endsWith('/') ? viteBase : `${viteBase}/`;
export const SPRITE_ASSET_BASE = `${normalizedBase}sprites/`;
