import type { LevelDef } from '../types/levelTypes';

const hearts = [
  { id: 'l3_h1', x: 320, y: 495 },
  { id: 'l3_h2', x: 520, y: 410 },
  { id: 'l3_h3', x: 730, y: 460 },
  { id: 'l3_h4', x: 940, y: 420 },
  { id: 'l3_h5', x: 1150, y: 420 },
  { id: 'l3_h6', x: 1380, y: 375 },
  { id: 'l3_h7', x: 1580, y: 455 },
  { id: 'l3_h8', x: 1790, y: 390 },
  { id: 'l3_h9', x: 2010, y: 455 },
  { id: 'l3_h10', x: 2220, y: 350 },
  { id: 'l3_h11', x: 2450, y: 440 },
  { id: 'l3_h12', x: 2670, y: 375 },
  { id: 'l3_h13', x: 2880, y: 395 },
  { id: 'l3_h14', x: 3110, y: 460 },
  { id: 'l3_h15', x: 3320, y: 390 },
  { id: 'l3_h16', x: 3510, y: 460 },
  { id: 'l3_h17', x: 3710, y: 350 },
  { id: 'l3_h18', x: 3860, y: 380 },
  { id: 'l3_h19', x: 4050, y: 450 },
  { id: 'l3_h20', x: 4240, y: 485 },
];

export const level3: LevelDef = {
  id: 3,
  biome: 'sky',
  titleKey: 'level3Title',
  endDialogueKey: 'level3End',
  memoryItem: 'loveLetter',
  memoryTitleKey: 'memLoveLetterTitle',
  memoryNoteKey: 'memLoveLetterNote',
  worldWidth: 4540,
  worldHeight: 720,
  spawnX: 150,
  spawnY: 480,
  goalX: 4380,
  goalY: 540,
  deathY: 790,
  musicTrack: 'sky',
  mapPosition: { x: 0.39, y: 0.28 },
  platforms: [
    // Opening floating island
    { id: 'l3_p1', kind: 'static', x: 0, y: 540, w: 470, h: 120, style: 'grass' },
    // Disappearing cloud rhythm
    { id: 'l3_d1', kind: 'disappearing', x: 520, y: 480, w: 140, h: 30, style: 'cloud', cyclePeriod: 3.6, cycleOffset: 0 },
    { id: 'l3_d2', kind: 'disappearing', x: 720, y: 500, w: 140, h: 30, style: 'cloud', cyclePeriod: 3.6, cycleOffset: 1.4 },
    // Island with suspicious "Definitely safe." sign!
    { id: 'l3_p2', kind: 'static', x: 890, y: 500, w: 220, h: 120, style: 'grass' },
    // Prank platform right next to the sign — shifts gently to the right when you step near, still totally reachable!
    { id: 'l3_prank', kind: 'moving', x: 1170, y: 480, w: 140, h: 30, style: 'wood', moveX: 110, moveSpeed: 290, waitForTrigger: true, movePause: 99 },
    // Backup low safety cloud below prank so player laughs instead of cheap death
    { id: 'l3_safe_cloud', kind: 'bounce', x: 1160, y: 585, w: 125, h: 30, style: 'cloud', bouncePower: -800 },
    // Fake platform (drops instantly when touched) + real cloud nearby
    { id: 'l3_p3', kind: 'static', x: 1410, y: 460, w: 180, h: 110, style: 'grass' },
    { id: 'l3_fake', kind: 'fake', x: 1640, y: 485, w: 120, h: 28, style: 'wood' },
    { id: 'l3_real_high', kind: 'static', x: 1710, y: 440, w: 160, h: 30, oneWay: true, style: 'cloud' },
    // Hidden spring revealed when walking near
    { id: 'l3_p4', kind: 'static', x: 1940, y: 515, w: 240, h: 120, style: 'grass' },
    { id: 'l3_spring', kind: 'bounce', x: 2075, y: 483, w: 80, h: 32, style: 'flower', bouncePower: -860, isHiddenSpring: true },
    // Golden heart floating island high up
    { id: 'l3_secret', kind: 'static', x: 2060, y: 240, w: 150, h: 28, oneWay: true, style: 'cloud' },
    // Checkpoint island
    { id: 'l3_p5', kind: 'static', x: 2290, y: 495, w: 260, h: 130, style: 'grass' },
    // Reversing moving platform
    { id: 'l3_rev', kind: 'moving', x: 2600, y: 455, w: 155, h: 28, style: 'wood', moveX: 190, moveSpeed: 135, reverseOnApproach: true, movePause: 0.2 },
    // Falling cloud steps
    { id: 'l3_fc1', kind: 'falling', x: 2960, y: 455, w: 130, h: 30, style: 'cloud', delaySec: 0.5, respawnSec: 2.3 },
    { id: 'l3_fc2', kind: 'falling', x: 3170, y: 495, w: 130, h: 30, style: 'cloud', delaySec: 0.5, respawnSec: 2.3 },
    { id: 'l3_p6', kind: 'static', x: 3370, y: 510, w: 250, h: 120, style: 'grass' },
    // Fake finish gag! Jumping past the joke sign reaches the real final island
    { id: 'l3_bounce_end', kind: 'bounce', x: 3530, y: 478, w: 82, h: 32, style: 'flower', bouncePower: -820 },
    { id: 'l3_d3', kind: 'disappearing', x: 3690, y: 420, w: 150, h: 30, style: 'cloud', cyclePeriod: 3.4, cycleOffset: 0.6 },
    { id: 'l3_m2', kind: 'moving', x: 3910, y: 490, w: 145, h: 28, style: 'cloud', moveY: -90, moveSpeed: 85, movePause: 0.3 },
    { id: 'l3_goal', kind: 'static', x: 4120, y: 540, w: 420, h: 140, style: 'grass' },
  ],
  collectibles: [
    ...hearts.map((h) => ({ id: h.id, kind: 'heart' as const, x: h.x, y: h.y })),
    { id: 'l3_golden', kind: 'golden', x: 2135, y: 192 },
    { id: 'l3_mem', kind: 'memory', x: 4295, y: 495, memoryItem: 'loveLetter' },
  ],
  enemies: [
    { id: 'l3_e1', kind: 'bee', x: 1840, y: 340, rangeX: 110, speed: 120, phase: 0.4 },
    { id: 'l3_e2', kind: 'bee', x: 3070, y: 360, rangeX: 130, speed: 125, phase: 1.4 },
  ],
  checkpoints: [{ id: 'l3_cp1', x: 2420, y: 495 }],
  switches: [],
  signs: [
    { id: 'l3_s1', x: 1050, y: 500, textKey: 'signDefinitelySafe', fallsOnApproach: true },
    { id: 'l3_s2', x: 3465, y: 510, textKey: 'signFakeFinish', isFakeFinish: true },
  ],
  windZones: [],
  triggers: [
    {
      id: 'l3_tr_prank',
      x: 1070,
      y: 320,
      w: 110,
      h: 220,
      event: 'movePlatformAway',
      targetId: 'l3_prank',
      once: true,
    },
    {
      id: 'l3_tr_sign',
      x: 1000,
      y: 320,
      w: 90,
      h: 220,
      event: 'dropSign',
      targetId: 'l3_s1',
      once: true,
    },
    {
      id: 'l3_tr_spring',
      x: 1960,
      y: 350,
      w: 140,
      h: 200,
      event: 'revealSpring',
      targetId: 'l3_spring',
      once: true,
    },
    {
      id: 'l3_tr_end',
      x: 4250,
      y: 340,
      w: 140,
      h: 210,
      event: 'showDialogue',
      once: true,
      dialogueKey: 'level3End',
      speaker: 'main',
    },
  ],
  decorations: [
    { kind: 'waterfall', x: 640, y: 560, scale: 1.2 },
    { kind: 'tree', x: 120, y: 540, scale: 0.9 },
    { kind: 'flowerPatch', x: 260, y: 540 },
    { kind: 'waterfall', x: 2250, y: 550, scale: 1.1 },
    { kind: 'bush', x: 2350, y: 495 },
    { kind: 'flowerPatch', x: 3420, y: 510 },
    { kind: 'waterfall', x: 3820, y: 560, scale: 1.2 },
    { kind: 'tree', x: 4440, y: 540, scale: 1.0 },
  ],
};
