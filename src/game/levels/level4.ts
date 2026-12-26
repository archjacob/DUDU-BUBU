import type { LevelDef } from '../types/levelTypes';

const hearts = [
  { id: 'l4_h1', x: 310, y: 490 },
  { id: 'l4_h2', x: 520, y: 470 },
  { id: 'l4_h3', x: 740, y: 430 },
  { id: 'l4_h4', x: 960, y: 430 },
  { id: 'l4_h5', x: 1180, y: 460 },
  { id: 'l4_h6', x: 1410, y: 410 },
  { id: 'l4_h7', x: 1620, y: 455 },
  { id: 'l4_h8', x: 1850, y: 400 },
  { id: 'l4_h9', x: 2070, y: 475 },
  { id: 'l4_h10', x: 2300, y: 420 },
  { id: 'l4_h11', x: 2510, y: 260 },
  { id: 'l4_h12', x: 2680, y: 310 },
  { id: 'l4_h13', x: 2850, y: 365 },
  { id: 'l4_h14', x: 3020, y: 420 },
  { id: 'l4_h15', x: 3250, y: 475 },
  { id: 'l4_h16', x: 3480, y: 410 },
  { id: 'l4_h17', x: 3710, y: 440 },
  { id: 'l4_h18', x: 3930, y: 415 },
  { id: 'l4_h19', x: 4150, y: 480 },
  { id: 'l4_h20', x: 4330, y: 480 },
];

export const level4: LevelDef = {
  id: 4,
  biome: 'snow',
  titleKey: 'level4Title',
  endDialogueKey: 'level4End',
  memoryItem: 'snowGlobe',
  memoryTitleKey: 'memSnowGlobeTitle',
  memoryNoteKey: 'memSnowGlobeNote',
  worldWidth: 4680,
  worldHeight: 720,
  spawnX: 150,
  spawnY: 480,
  goalX: 4510,
  goalY: 540,
  deathY: 790,
  musicTrack: 'snow',
  mapPosition: { x: 0.55, y: 0.22 },
  platforms: [
    { id: 'l4_p1', kind: 'static', x: 0, y: 540, w: 460, h: 200, style: 'snow' },
    // Slippery ice lake surface
    { id: 'l4_ice1', kind: 'ice', x: 500, y: 540, w: 480, h: 180, style: 'ice' },
    // Breaking ice platforms
    { id: 'l4_bi1', kind: 'falling', x: 1050, y: 500, w: 145, h: 28, style: 'ice', delaySec: 0.45, respawnSec: 2.3 },
    { id: 'l4_bi2', kind: 'falling', x: 1270, y: 470, w: 145, h: 28, style: 'ice', delaySec: 0.45, respawnSec: 2.3 },
    // Timed ice ledge
    { id: 'l4_ti1', kind: 'disappearing', x: 1490, y: 490, w: 155, h: 28, style: 'ice', cyclePeriod: 3.4, cycleOffset: 0 },
    { id: 'l4_m1', kind: 'moving', x: 1730, y: 465, w: 145, h: 28, style: 'ice', moveY: -90, moveSpeed: 80, movePause: 0.3 },
    // Cabin checkpoint before mountain slope!
    { id: 'l4_p2', kind: 'static', x: 1980, y: 520, w: 300, h: 220, style: 'snow' },
    // Step up to the mountain slide peak
    { id: 'l4_p3', kind: 'static', x: 2290, y: 420, w: 140, h: 26, oneWay: true, style: 'snow' },
    { id: 'l4_p4', kind: 'static', x: 2370, y: 315, w: 180, h: 420, style: 'snow' },
    // Thrilling mountain ice slide slope!
    { id: 'l4_slope', kind: 'slope', x: 2550, y: 315, w: 600, h: 260, style: 'ice', slopeDrop: 215 },
    // Catch basin after slope with wind gust zone
    { id: 'l4_p5', kind: 'static', x: 3150, y: 530, w: 280, h: 210, style: 'snow' },
    // High golden heart ledge above wind zone
    { id: 'l4_secret', kind: 'static', x: 3420, y: 270, w: 140, h: 26, oneWay: true, style: 'ice' },
    { id: 'l4_b1', kind: 'bounce', x: 3320, y: 498, w: 80, h: 32, style: 'snow', bouncePower: -840 },
    // Wind-pushed ice crossing
    { id: 'l4_ice2', kind: 'ice', x: 3500, y: 495, w: 240, h: 30, style: 'ice' },
    { id: 'l4_bi3', kind: 'falling', x: 3810, y: 485, w: 145, h: 28, style: 'ice', delaySec: 0.48, respawnSec: 2.2 },
    { id: 'l4_ice3', kind: 'ice', x: 4030, y: 520, w: 160, h: 28, style: 'ice' },
    // Cozy cabin finish
    { id: 'l4_goal', kind: 'static', x: 4230, y: 540, w: 450, h: 200, style: 'snow' },
  ],
  collectibles: [
    ...hearts.map((h) => ({ id: h.id, kind: 'heart' as const, x: h.x, y: h.y })),
    { id: 'l4_golden', kind: 'golden', x: 3490, y: 222 },
    { id: 'l4_mem', kind: 'memory', x: 4410, y: 495, memoryItem: 'snowGlobe' },
  ],
  enemies: [
    { id: 'l4_ic1', kind: 'icicle', x: 740, y: 120, rangeY: 420, speed: 340, phase: 0.1, respawnSec: 2.6 },
    { id: 'l4_ic2', kind: 'icicle', x: 890, y: 120, rangeY: 420, speed: 360, phase: 1.3, respawnSec: 2.6 },
    { id: 'l4_sb1', kind: 'snowball', x: 2890, y: 430, rangeX: 160, speed: 155, radius: 22, phase: 0 },
    { id: 'l4_ic3', kind: 'icicle', x: 3620, y: 120, rangeY: 375, speed: 350, phase: 0.5, respawnSec: 2.4 },
    { id: 'l4_sb2', kind: 'snowball', x: 4100, y: 495, rangeX: 60, speed: 95, radius: 19, phase: 1.1 },
  ],
  checkpoints: [{ id: 'l4_cp1', x: 2130, y: 520 }],
  switches: [],
  signs: [{ id: 'l4_s1', x: 2480, y: 315, textKey: 'signIceSlope' }],
  windZones: [
    { id: 'l4_w1', x: 3460, y: 260, w: 560, h: 310, forceX: -125, gustPeriod: 4.0, gustOnRatio: 0.55 },
  ],
  triggers: [
    {
      id: 'l4_tr_end',
      x: 4380,
      y: 340,
      w: 140,
      h: 210,
      event: 'showDialogue',
      once: true,
      dialogueKey: 'level4End',
      speaker: 'main',
    },
  ],
  decorations: [
    { kind: 'cabin', x: 115, y: 540, scale: 0.9 },
    { kind: 'pine', x: 360, y: 540, scale: 1.1 },
    { kind: 'pine', x: 2030, y: 520, scale: 1.0 },
    { kind: 'cabin', x: 2180, y: 520, scale: 0.78 },
    { kind: 'pine', x: 3210, y: 530, scale: 1.05 },
    { kind: 'cabin', x: 4580, y: 540, scale: 0.92 },
    { kind: 'pine', x: 4300, y: 540, scale: 1.0 },
  ],
};
