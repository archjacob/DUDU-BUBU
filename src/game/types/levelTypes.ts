import type { BiomeId } from './gameTypes';

export type PlatformKind =
  | 'static'
  | 'moving'
  | 'falling'
  | 'disappearing'
  | 'bounce'
  | 'ice'
  | 'sticky'
  | 'fake'
  | 'light'
  | 'gate'
  | 'slope';

export interface PlatformDef {
  id: string;
  kind: PlatformKind;
  x: number;
  y: number;
  w: number;
  h: number;
  oneWay?: boolean;
  /** Decorative style override */
  style?: 'grass' | 'wood' | 'bridge' | 'branch' | 'cloud' | 'ice' | 'snow' | 'stone' | 'castle' | 'flower' | 'mushroom' | 'honey';
  /** For moving platforms */
  moveX?: number;
  moveY?: number;
  moveSpeed?: number;
  movePause?: number;
  /** Starts waiting until triggered by trap or switch */
  waitForTrigger?: boolean;
  /** Reverse direction when player jumps near */
  reverseOnApproach?: boolean;
  /** For falling / disappearing / light platforms */
  delaySec?: number;
  respawnSec?: number;
  /** For bounce platforms */
  bouncePower?: number;
  /** For slope platforms: elevation delta from left to right (positive goes down-right) */
  slopeDrop?: number;
  /** For timed disappearing cycle */
  cyclePeriod?: number;
  cycleOffset?: number;
  /** Linked switch ID for gates */
  linkedSwitchId?: string;
  /** Hidden spring revealed when walked near */
  isHiddenSpring?: boolean;
}

export type CollectibleKind = 'heart' | 'golden' | 'memory';

export type MemoryItemKind =
  | 'picnicPhoto'
  | 'strawberry'
  | 'loveLetter'
  | 'snowGlobe'
  | 'note'
  | 'pendant'
  | 'none';

export interface CollectibleDef {
  id: string;
  kind: CollectibleKind;
  x: number;
  y: number;
  memoryItem?: MemoryItemKind;
  hiddenBehindCover?: boolean;
}

export type EnemyKind = 'bee' | 'chaserBee' | 'snowball' | 'icicle' | 'pendulum' | 'spinner' | 'honeyDrop';

export interface EnemyDef {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  /** Patrol range or pendulum length */
  rangeX?: number;
  rangeY?: number;
  speed?: number;
  phase?: number;
  radius?: number;
  angleMax?: number;
  /** For hazards that wait for proximity trigger */
  waitForTrigger?: boolean;
  respawnSec?: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
}

export interface SwitchDef {
  id: string;
  x: number;
  y: number;
  timedSec?: number;
  targetIds: string[];
}

export interface SignDef {
  id: string;
  x: number;
  y: number;
  textKey: string;
  fallsOnApproach?: boolean;
  isFakeFinish?: boolean;
  isTutorial?: boolean;
  tutorialKeys?: string;
}

export interface WindZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  forceX: number;
  gustPeriod?: number;
  gustOnRatio?: number;
}

export interface TriggerZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  event:
    | 'collapseBridge'
    | 'movePlatformAway'
    | 'spawnBeeChase'
    | 'dropSign'
    | 'revealSpring'
    | 'showDialogue'
    | 'showCompanionWindow'
    | 'startSlide'
    | 'collectNote'
    | 'triggerEnding';
  targetId?: string;
  delaySec?: number;
  once?: boolean;
  dialogueKey?: string;
  speaker?: 'main' | 'companion' | 'sign' | 'note';
}

export interface DecorationDef {
  kind:
    | 'tree'
    | 'pine'
    | 'bigTree'
    | 'cottage'
    | 'fence'
    | 'flowerPatch'
    | 'beehive'
    | 'lantern'
    | 'mushroomDeco'
    | 'waterfall'
    | 'castleWindow'
    | 'arch'
    | 'banner'
    | 'cabin'
    | 'bush'
    | 'bridgeRail'
    | 'lampPost'
    | 'glowMushroom';
  x: number;
  y: number;
  scale?: number;
  /** Optional interactive foreground cover that fades when player passes behind it */
  secretCover?: boolean;
}

export interface LevelDef {
  id: number;
  biome: BiomeId;
  titleKey: string;
  endDialogueKey: string;
  memoryItem: MemoryItemKind;
  memoryTitleKey: string;
  memoryNoteKey: string;
  worldWidth: number;
  worldHeight: number;
  spawnX: number;
  spawnY: number;
  goalX: number;
  goalY: number;
  deathY: number;
  musicTrack: string;
  darknessLevel?: number; // 0..1 for night forest
  ambientColor?: string;
  platforms: PlatformDef[];
  collectibles: CollectibleDef[];
  enemies: EnemyDef[];
  checkpoints: CheckpointDef[];
  switches: SwitchDef[];
  signs: SignDef[];
  windZones: WindZoneDef[];
  triggers: TriggerZoneDef[];
  decorations: DecorationDef[];
  mapPosition: { x: number; y: number }; // 0..1 on illustrated world map
}
