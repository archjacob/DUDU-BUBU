import type { LevelDef } from '../types/levelTypes';

const hearts = [
  { id: 'l5_h1', x: 310, y: 495 },
  { id: 'l5_h2', x: 540, y: 440 },
  { id: 'l5_h3', x: 750, y: 390 },
  { id: 'l5_h4', x: 970, y: 450 },
  { id: 'l5_h5', x: 1180, y: 410 },
  { id: 'l5_h6', x: 1410, y: 485 },
  { id: 'l5_h7', x: 1640, y: 400 },
  { id: 'l5_h8', x: 1820, y: 455 },
  { id: 'l5_h9', x: 2040, y: 445 },
  { id: 'l5_h10', x: 2290, y: 475 },
  { id: 'l5_h11', x: 2520, y: 400 },
  { id: 'l5_h12', x: 2740, y: 375 },
  { id: 'l5_h13', x: 2960, y: 445 },
  { id: 'l5_h14', x: 3180, y: 395 },
  { id: 'l5_h15', x: 3390, y: 475 },
  { id: 'l5_h16', x: 3580, y: 430 },
  { id: 'l5_h17', x: 3770, y: 385 },
  { id: 'l5_h18', x: 3960, y: 430 },
  { id: 'l5_h19', x: 4150, y: 485 },
  { id: 'l5_h20', x: 4320, y: 485 },
];

export const level5: LevelDef = {
  id: 5,
  biome: 'nightForest',
  titleKey: 'level5Title',
  endDialogueKey: 'level5End',
  memoryItem: 'note',
  memoryTitleKey: 'memNoteTitle',
  memoryNoteKey: 'memNoteBody',
  worldWidth: 4640,
  worldHeight: 720,
  spawnX: 150,
  spawnY: 480,
  goalX: 4460,
  goalY: 540,
  deathY: 790,
  musicTrack: 'nightForest',
  darknessLevel: 0.42,
  mapPosition: { x: 0.69, y: 0.46 },
  platforms: [
    { id: 'l5_p1', kind: 'static', x: 0, y: 540, w: 460, h: 200, style: 'grass' },
    // Temporary glowing light platforms
    { id: 'l5_lt1', kind: 'disappearing', x: 520, y: 490, w: 150, h: 26, style: 'flower', cyclePeriod: 4.0, cycleOffset: 0 },
    { id: 'l5_lt2', kind: 'disappearing', x: 730, y: 440, w: 150, h: 26, style: 'flower', cyclePeriod: 4.0, cycleOffset: 1.1 },
    // Island with moonlit mushroom
    { id: 'l5_p2', kind: 'static', x: 930, y: 515, w: 230, h: 225, style: 'grass' },
    // Moving lantern bridge
    { id: 'l5_m1', kind: 'moving', x: 1210, y: 460, w: 145, h: 26, style: 'wood', moveX: 150, moveSpeed: 105, movePause: 0.35 },
    // Switch puzzle chamber — press glowing switch to open gate!
    { id: 'l5_p3', kind: 'static', x: 1550, y: 530, w: 500, h: 210, style: 'stone' },
    { id: 'l5_switch_ledge', kind: 'static', x: 1620, y: 435, w: 130, h: 24, oneWay: true, style: 'stone' },
    // Gate blocking path until switch is pressed
    { id: 'l5_gate1', kind: 'gate', x: 1965, y: 375, w: 30, h: 155, style: 'castle', linkedSwitchId: 'l5_sw1' },
    // Checkpoint grove
    { id: 'l5_p4', kind: 'static', x: 2120, y: 525, w: 290, h: 215, style: 'grass' },
    // Quiet emotional alcove holding the handwritten note & secret upper branch for golden heart
    { id: 'l5_p5', kind: 'static', x: 2470, y: 465, w: 190, h: 26, oneWay: true, style: 'branch' },
    { id: 'l5_b1', kind: 'bounce', x: 2330, y: 493, w: 82, h: 32, style: 'mushroom', bouncePower: -835 },
    { id: 'l5_secret', kind: 'static', x: 2495, y: 270, w: 145, h: 24, oneWay: true, style: 'flower' },
    // Falling misty stones & glowing lantern ride
    { id: 'l5_f1', kind: 'falling', x: 2720, y: 430, w: 140, h: 26, style: 'stone', delaySec: 0.52, respawnSec: 2.5 },
    { id: 'l5_f2', kind: 'falling', x: 2925, y: 485, w: 140, h: 26, style: 'stone', delaySec: 0.52, respawnSec: 2.5 },
    { id: 'l5_m2', kind: 'moving', x: 3130, y: 455, w: 145, h: 26, style: 'wood', moveY: 80, moveSpeed: 75, movePause: 0.4 },
    { id: 'l5_p6', kind: 'static', x: 3350, y: 525, w: 220, h: 215, style: 'grass' },
    { id: 'l5_lt3', kind: 'disappearing', x: 3630, y: 465, w: 145, h: 26, style: 'flower', cyclePeriod: 3.6, cycleOffset: 0.3 },
    { id: 'l5_lt4', kind: 'disappearing', x: 3845, y: 425, w: 145, h: 26, style: 'flower', cyclePeriod: 3.6, cycleOffset: 1.5 },
    { id: 'l5_goal', kind: 'static', x: 4070, y: 540, w: 570, h: 200, style: 'grass' },
  ],
  collectibles: [
    ...hearts.map((h) => ({ id: h.id, kind: 'heart' as const, x: h.x, y: h.y })),
    { id: 'l5_golden', kind: 'golden', x: 2568, y: 222 },
    { id: 'l5_mem', kind: 'memory', x: 4240, y: 492, memoryItem: 'note' },
  ],
  enemies: [
    { id: 'l5_e1', kind: 'spinner', x: 1430, y: 385, radius: 48, speed: 2.1, phase: 0 },
    { id: 'l5_e2', kind: 'bee', x: 2820, y: 330, rangeX: 120, speed: 120, phase: 0.8 },
    { id: 'l5_e3', kind: 'spinner', x: 3740, y: 375, radius: 44, speed: 2.2, phase: 1.5 },
  ],
  checkpoints: [{ id: 'l5_cp1', x: 2230, y: 525 }],
  switches: [
    { id: 'l5_sw1', x: 1685, y: 435, timedSec: 12, targetIds: ['l5_gate1'] },
  ],
  signs: [
    { id: 'l5_s1', x: 1595, y: 530, textKey: 'signSwitchHint' },
  ],
  windZones: [],
  triggers: [
    {
      id: 'l5_tr_note',
      x: 4180,
      y: 350,
      w: 150,
      h: 210,
      event: 'collectNote',
      once: true,
      dialogueKey: 'noteLoveText',
      speaker: 'note',
    },
  ],
  decorations: [
    { kind: 'lampPost', x: 200, y: 540 },
    { kind: 'glowMushroom', x: 330, y: 540 },
    { kind: 'bigTree', x: 100, y: 540, scale: 1.15 },
    { kind: 'lampPost', x: 1030, y: 515 },
    { kind: 'glowMushroom', x: 1090, y: 515 },
    { kind: 'lantern', x: 1685, y: 350 },
    { kind: 'lampPost', x: 2210, y: 525 },
    { kind: 'bigTree', x: 2280, y: 525, scale: 1.05 },
    { kind: 'glowMushroom', x: 3420, y: 525 },
    { kind: 'lampPost', x: 4160, y: 540 },
    { kind: 'lampPost', x: 4390, y: 540 },
    { kind: 'bigTree', x: 4540, y: 540, scale: 1.15 },
  ],
};
