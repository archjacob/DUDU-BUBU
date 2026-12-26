import type { LevelDef } from '../types/levelTypes';

const hearts = [
  { id: 'l1_h1', x: 340, y: 500 },
  { id: 'l1_h2', x: 420, y: 500 },
  { id: 'l1_h3', x: 560, y: 430 },
  { id: 'l1_h4', x: 640, y: 410 },
  { id: 'l1_h5', x: 860, y: 500 },
  { id: 'l1_h6', x: 1030, y: 420 },
  { id: 'l1_h7', x: 1120, y: 420 },
  { id: 'l1_h8', x: 1340, y: 375 },
  { id: 'l1_h9', x: 1470, y: 455 },
  { id: 'l1_h10', x: 1620, y: 455 },
  { id: 'l1_h11', x: 1920, y: 365 },
  { id: 'l1_h12', x: 2020, y: 325 },
  { id: 'l1_h13', x: 2120, y: 365 },
  { id: 'l1_h14', x: 2370, y: 430 },
  { id: 'l1_h15', x: 2560, y: 375 },
  { id: 'l1_h16', x: 2660, y: 350 },
  { id: 'l1_h17', x: 2880, y: 430 },
  { id: 'l1_h18', x: 3140, y: 440 },
  { id: 'l1_h19', x: 3240, y: 440 },
  { id: 'l1_h20', x: 3440, y: 485 },
];

export const level1: LevelDef = {
  id: 1,
  biome: 'meadow',
  titleKey: 'level1Title',
  endDialogueKey: 'level1End',
  memoryItem: 'picnicPhoto',
  memoryTitleKey: 'memPhotoTitle',
  memoryNoteKey: 'memPhotoNote',
  worldWidth: 3780,
  worldHeight: 720,
  spawnX: 160,
  spawnY: 480,
  goalX: 3570,
  goalY: 540,
  deathY: 790,
  musicTrack: 'meadow',
  mapPosition: { x: 0.11, y: 0.68 },
  platforms: [
    // Opening meadow
    { id: 'l1_p1', kind: 'static', x: 0, y: 560, w: 690, h: 200, style: 'grass' },
    // Gentle hop step
    { id: 'l1_p2', kind: 'static', x: 520, y: 470, w: 140, h: 24, oneWay: true, style: 'wood' },
    // First small gap
    { id: 'l1_p3', kind: 'static', x: 780, y: 560, w: 320, h: 200, style: 'grass' },
    // Wooden elevated platform leading to double-jump practice
    { id: 'l1_p4', kind: 'static', x: 960, y: 465, w: 220, h: 26, oneWay: true, style: 'wood' },
    { id: 'l1_p5', kind: 'static', x: 1260, y: 420, w: 170, h: 26, oneWay: true, style: 'wood' },
    // Stream valley with lower safe ledge & upper path
    { id: 'l1_p6', kind: 'static', x: 1380, y: 540, w: 460, h: 220, style: 'grass' },
    // Secret high ledge for Golden Heart
    { id: 'l1_secret', kind: 'static', x: 1180, y: 270, w: 150, h: 24, oneWay: true, style: 'flower' },
    // Moving wooden platform across sunny stream
    { id: 'l1_m1', kind: 'moving', x: 1900, y: 465, w: 160, h: 28, oneWay: true, style: 'wood', moveX: 210, moveSpeed: 105, movePause: 0.4 },
    // Mid checkpoint island
    { id: 'l1_p7', kind: 'static', x: 2290, y: 520, w: 280, h: 240, style: 'grass' },
    // Two cozy steps up
    { id: 'l1_p8', kind: 'static', x: 2610, y: 445, w: 150, h: 26, oneWay: true, style: 'wood' },
    { id: 'l1_p9', kind: 'static', x: 2810, y: 500, w: 200, h: 260, style: 'grass' },
    // Funny collapsing wooden bridge (collapses right after you cross!)
    { id: 'l1_bridge1', kind: 'falling', x: 3010, y: 505, w: 135, h: 28, style: 'bridge', delaySec: 0.68, respawnSec: 2.8 },
    { id: 'l1_bridge2', kind: 'falling', x: 3145, y: 505, w: 135, h: 28, style: 'bridge', delaySec: 0.62, respawnSec: 2.8 },
    // Safe goal hill with cottage & lavender flower
    { id: 'l1_p10', kind: 'static', x: 3280, y: 540, w: 500, h: 220, style: 'grass' },
  ],
  collectibles: [
    ...hearts.map((h) => ({ id: h.id, kind: 'heart' as const, x: h.x, y: h.y })),
    { id: 'l1_golden', kind: 'golden', x: 1255, y: 222 },
    { id: 'l1_mem', kind: 'memory', x: 3495, y: 495, memoryItem: 'picnicPhoto' },
  ],
  enemies: [],
  checkpoints: [{ id: 'l1_cp1', x: 2420, y: 520 }],
  switches: [],
  signs: [
    { id: 'l1_s1', x: 230, y: 560, textKey: 'tutMove', isTutorial: true, tutorialKeys: 'A / D' },
    { id: 'l1_s2', x: 472, y: 560, textKey: 'tutJump', isTutorial: true, tutorialKeys: 'Space' },
    { id: 'l1_s3', x: 1090, y: 465, textKey: 'tutDoubleJump', isTutorial: true, tutorialKeys: 'Space ×2' },
    { id: 'l1_s4', x: 2480, y: 520, textKey: 'tutRun', isTutorial: true, tutorialKeys: 'Shift' },
  ],
  windZones: [],
  triggers: [
    {
      id: 'l1_tr_bridge',
      x: 3270,
      y: 350,
      w: 80,
      h: 220,
      event: 'collapseBridge',
      targetId: 'l1_bridge1',
      once: true,
      dialogueKey: 'bridgeWarning',
      speaker: 'main',
    },
    {
      id: 'l1_tr_end',
      x: 3470,
      y: 350,
      w: 140,
      h: 210,
      event: 'showDialogue',
      once: true,
      dialogueKey: 'level1End',
      speaker: 'main',
    },
  ],
  decorations: [
    { kind: 'cottage', x: 120, y: 560, scale: 0.9 },
    { kind: 'fence', x: 310, y: 560 },
    { kind: 'flowerPatch', x: 280, y: 560 },
    { kind: 'tree', x: 460, y: 560, scale: 1.05 },
    { kind: 'bush', x: 630, y: 560 },
    { kind: 'flowerPatch', x: 890, y: 560 },
    { kind: 'tree', x: 1520, y: 540, scale: 1.15 },
    { kind: 'fence', x: 1680, y: 540 },
    { kind: 'flowerPatch', x: 1750, y: 540 },
    { kind: 'bush', x: 2350, y: 520 },
    { kind: 'tree', x: 2510, y: 520, scale: 0.95 },
    { kind: 'flowerPatch', x: 2880, y: 500 },
    { kind: 'fence', x: 3350, y: 540 },
    { kind: 'cottage', x: 3630, y: 540, scale: 0.85 },
    { kind: 'tree', x: 3710, y: 540, scale: 1.0 },
    { kind: 'flowerPatch', x: 3430, y: 540 },
  ],
};
