import type { LevelDef } from '../types/levelTypes';

const hearts = [
  { id: 'l6_h1', x: 310, y: 495 },
  { id: 'l6_h2', x: 520, y: 425 },
  { id: 'l6_h3', x: 750, y: 470 },
  { id: 'l6_h4', x: 960, y: 390 },
  { id: 'l6_h5', x: 1180, y: 430 },
  { id: 'l6_h6', x: 1410, y: 470 },
  { id: 'l6_h7', x: 1630, y: 390 },
  { id: 'l6_h8', x: 1850, y: 450 },
  { id: 'l6_h9', x: 2070, y: 495 },
  { id: 'l6_h10', x: 2290, y: 420 },
  { id: 'l6_h11', x: 2510, y: 455 },
  { id: 'l6_h12', x: 2740, y: 380 },
  { id: 'l6_h13', x: 2960, y: 440 },
  { id: 'l6_h14', x: 3180, y: 470 },
  { id: 'l6_h15', x: 3390, y: 385 },
  { id: 'l6_h16', x: 3610, y: 440 },
  { id: 'l6_h17', x: 3830, y: 400 },
  { id: 'l6_h18', x: 4050, y: 360 },
  { id: 'l6_h19', x: 4270, y: 405 },
  { id: 'l6_h20', x: 4480, y: 465 },
];

export const level6: LevelDef = {
  id: 6,
  biome: 'castle',
  titleKey: 'level6Title',
  endDialogueKey: 'level6End',
  memoryItem: 'pendant',
  memoryTitleKey: 'memPendantTitle',
  memoryNoteKey: 'memPendantNote',
  worldWidth: 4860,
  worldHeight: 720,
  spawnX: 140,
  spawnY: 480,
  goalX: 4690,
  goalY: 510,
  deathY: 790,
  musicTrack: 'castle',
  mapPosition: { x: 0.79, y: 0.67 },
  platforms: [
    // Castle drawbridge entrance
    { id: 'l6_p1', kind: 'static', x: 0, y: 540, w: 430, h: 200, style: 'castle' },
    // Timed stone platforms
    { id: 'l6_d1', kind: 'disappearing', x: 490, y: 480, w: 140, h: 28, style: 'stone', cyclePeriod: 3.3, cycleOffset: 0 },
    { id: 'l6_p2', kind: 'static', x: 690, y: 515, w: 200, h: 220, style: 'castle' },
    // Pendulum hallway
    { id: 'l6_p3', kind: 'static', x: 960, y: 460, w: 280, h: 28, style: 'stone' },
    // Mechanical moving tower
    { id: 'l6_m1', kind: 'moving', x: 1310, y: 505, w: 150, h: 28, style: 'castle', moveY: -120, moveSpeed: 105, movePause: 0.3 },
    // Castle corridor with window glimpse of Bubu
    { id: 'l6_p4', kind: 'static', x: 1540, y: 465, w: 280, h: 270, style: 'castle' },
    // Switch gate sequence
    { id: 'l6_p5', kind: 'static', x: 1890, y: 530, w: 440, h: 210, style: 'castle' },
    { id: 'l6_sw_step', kind: 'static', x: 1960, y: 430, w: 120, h: 24, oneWay: true, style: 'stone' },
    { id: 'l6_gate1', kind: 'gate', x: 2265, y: 375, w: 30, h: 155, style: 'castle', linkedSwitchId: 'l6_sw1' },
    // High golden heart tower alcove
    { id: 'l6_b1', kind: 'bounce', x: 2380, y: 498, w: 80, h: 32, style: 'flower', bouncePower: -840 },
    { id: 'l6_secret', kind: 'static', x: 2400, y: 255, w: 145, h: 26, oneWay: true, style: 'castle' },
    // Checkpoint right before the climactic collapsing staircase!
    { id: 'l6_p6', kind: 'static', x: 2350, y: 530, w: 310, h: 210, style: 'castle' },
    // Collapsing staircase
    { id: 'l6_st1', kind: 'falling', x: 2720, y: 470, w: 125, h: 26, style: 'stone', delaySec: 0.42, respawnSec: 2.2 },
    { id: 'l6_st2', kind: 'falling', x: 2910, y: 435, w: 125, h: 26, style: 'stone', delaySec: 0.42, respawnSec: 2.2 },
    { id: 'l6_st3', kind: 'falling', x: 3100, y: 485, w: 125, h: 26, style: 'stone', delaySec: 0.42, respawnSec: 2.2 },
    // Moving wall/platform gauntlet
    { id: 'l6_p7', kind: 'static', x: 3285, y: 525, w: 230, h: 215, style: 'castle' },
    { id: 'l6_m2', kind: 'moving', x: 3565, y: 470, w: 140, h: 28, style: 'stone', moveX: 165, moveSpeed: 130, movePause: 0.25 },
    { id: 'l6_d2', kind: 'disappearing', x: 3890, y: 430, w: 135, h: 28, style: 'stone', cyclePeriod: 3.1, cycleOffset: 0.5 },
    { id: 'l6_st4', kind: 'falling', x: 4095, y: 400, w: 135, h: 28, style: 'stone', delaySec: 0.45, respawnSec: 2.2 },
    // Dramatic final leap to the glowing garden exit!
    { id: 'l6_b2', kind: 'bounce', x: 4160, y: 368, w: 72, h: 32, style: 'flower', bouncePower: -800 },
    { id: 'l6_goal', kind: 'static', x: 4390, y: 510, w: 470, h: 230, style: 'castle' },
  ],
  collectibles: [
    ...hearts.map((h) => ({ id: h.id, kind: 'heart' as const, x: h.x, y: h.y })),
    { id: 'l6_golden', kind: 'golden', x: 2472, y: 205 },
    { id: 'l6_mem', kind: 'memory', x: 4545, y: 465, memoryItem: 'pendant' },
  ],
  enemies: [
    { id: 'l6_pen1', kind: 'pendulum', x: 1095, y: 210, rangeY: 195, angleMax: 0.9, speed: 2.1, phase: 0 },
    { id: 'l6_sp1', kind: 'spinner', x: 1700, y: 350, radius: 52, speed: 2.5, phase: 0.5 },
    { id: 'l6_pen2', kind: 'pendulum', x: 3400, y: 215, rangeY: 220, angleMax: 0.92, speed: 2.35, phase: 1.0 },
    { id: 'l6_sp2', kind: 'spinner', x: 3775, y: 370, radius: 46, speed: 2.7, phase: 1.9 },
  ],
  checkpoints: [{ id: 'l6_cp1', x: 2540, y: 530 }],
  switches: [
    { id: 'l6_sw1', x: 2020, y: 430, timedSec: 12, targetIds: ['l6_gate1'] },
  ],
  signs: [
    { id: 'l6_s1', x: 1940, y: 530, textKey: 'signSwitchHint' },
  ],
  windZones: [],
  triggers: [
    {
      id: 'l6_tr_window',
      x: 1560,
      y: 280,
      w: 140,
      h: 220,
      event: 'showCompanionWindow',
      once: true,
      dialogueKey: 'windowSightLine',
      speaker: 'main',
    },
    {
      id: 'l6_tr_end',
      x: 4520,
      y: 310,
      w: 140,
      h: 220,
      event: 'showDialogue',
      once: true,
      dialogueKey: 'level6End',
      speaker: 'main',
    },
  ],
  decorations: [
    { kind: 'arch', x: 130, y: 540, scale: 1.0 },
    { kind: 'banner', x: 310, y: 420 },
    { kind: 'lantern', x: 760, y: 380 },
    { kind: 'castleWindow', x: 1650, y: 320, scale: 1.05 },
    { kind: 'banner', x: 2450, y: 400 },
    { kind: 'lantern', x: 2560, y: 390 },
    { kind: 'castleWindow', x: 3390, y: 360, scale: 0.95 },
    { kind: 'arch', x: 4690, y: 510, scale: 1.15 },
    { kind: 'lantern', x: 4600, y: 375 },
  ],
};
