import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeSave } from './SaveSystem';
import {
  buildJourneySummary,
  computeMostChallengingAndBestLevel,
  computeProgressTotals,
  formatTime,
  isPerfectCompletion,
  recordLevelCompletion,
  TOTAL_GOLDEN_HEARTS,
  TOTAL_MEMORIES,
  TOTAL_STANDARD_HEARTS,
} from './ProgressionSystem';
import { computeJumpEnvelope, getSlopeSurfaceY } from './physicsMath';
import { createDefaultSave } from '../types/saveTypes';
import { findMilestoneForDeaths } from '../../config/messageMilestones';
import { en } from '../../locales/en';
import { sq } from '../../locales/sq';

test('save sanitization gracefully recovers from corrupt, partial, or legacy v1 data', () => {
  const s1 = sanitizeSave(null);
  assert.equal(s1.unlockedLevel, 1);
  assert.equal(s1.settings.language, 'en');
  assert.equal(s1.settings.masterVolume, 1);
  assert.equal(s1.settings.bubuMessagesEnabled, true);
  assert.equal(s1.settings.equippedAura, 'none');
  assert.equal(s1.settings.touchStyle, 'buttons');

  const s2 = sanitizeSave({
    unlockedLevel: 99,
    currentLevel: 50,
    totalDeaths: -4,
    lifetimeDeaths: 12,
    consecutiveCheckpointDeaths: 4,
    shownBubuMilestones: [3, 'bad', 3, 5],
    settings: {
      masterVolume: 2.5,
      musicVolume: 5,
      bubuMessagesEnabled: false,
      language: 'sq',
      visualQuality: 'invalid',
      touchStyle: 'joystick',
    },
    levels: { '1': { completed: true, heartsCollectedIds: ['a', 'a', 'b', 123], deaths: 4 } },
  });
  assert.equal(s2.unlockedLevel, 7);
  assert.equal(s2.currentLevel, 7);
  assert.equal(s2.totalDeaths, 0);
  assert.equal(s2.lifetimeDeaths, 12);
  assert.equal(s2.consecutiveCheckpointDeaths, 4);
  assert.deepEqual(s2.shownBubuMilestones, [3, 5]);
  assert.equal(s2.settings.masterVolume, 1);
  assert.equal(s2.settings.musicVolume, 1);
  assert.equal(s2.settings.bubuMessagesEnabled, false);
  assert.equal(s2.settings.language, 'sq');
  assert.equal(s2.settings.visualQuality, 'high');
  assert.equal(s2.settings.touchStyle, 'joystick');
  assert.deepEqual(s2.levels[1].heartsCollectedIds, ['a', 'b']);

  const s3 = sanitizeSave({ settings: { touchStyle: 'dpad-bogus' } });
  assert.equal(s3.settings.touchStyle, 'buttons');
});

test('progression totals are strictly 120 hearts, 6 golden hearts, and 6 memories across levels 1-6', () => {
  assert.equal(TOTAL_STANDARD_HEARTS, 120);
  assert.equal(TOTAL_GOLDEN_HEARTS, 6);
  assert.equal(TOTAL_MEMORIES, 6);

  const base = createDefaultSave();
  const r1 = recordLevelCompletion(base, 1, 52.4, ['h1', 'h2', 'h2'], true, false, 1);
  assert.equal(r1.isNewBest, true);
  assert.equal(r1.updated.unlockedLevel, 2);
  assert.equal(r1.updated.levels[1].heartsCollectedIds.length, 2);

  const r2 = recordLevelCompletion(r1.updated, 1, 41.0, ['h2', 'h3'], false, true, 0);
  assert.equal(r2.isNewBest, true);
  assert.equal(r2.updated.levels[1].heartsCollectedIds.length, 3);
  assert.equal(r2.updated.levels[1].goldenCollected, true);
  assert.equal(r2.updated.levels[1].memoryCollected, true);

  const r3 = recordLevelCompletion(r2.updated, 1, 60.0, ['h3'], false, false, 2);
  assert.equal(r3.isNewBest, false);
  assert.equal(r3.updated.levels[1].bestTimeSec, 41.0);
  assert.equal(r3.updated.levels[1].deaths, 2);

  // Level 7 records completion without adding collectibles
  const r7 = recordLevelCompletion(r3.updated, 7, 25.0, ['ignored'], true, true, 0);
  assert.equal(r7.updated.levels[7].heartsCollectedIds.length, 0);
  assert.equal(r7.updated.levels[7].goldenCollected, false);
  assert.equal(r7.updated.levels[7].memoryCollected, false);

  const totals = computeProgressTotals(r7.updated);
  assert.equal(totals.heartsCollected, 3);
  assert.equal(totals.heartsTotal, 120);
  assert.equal(totals.goldenCollected, 1);
  assert.equal(totals.goldenTotal, 6);
  assert.equal(totals.memoriesCollected, 1);
  assert.equal(totals.memoriesTotal, 6);
  assert.equal(totals.levelsCompleted, 2);
});

test('perfect completion unlocks only when all 120 hearts, 6 golden hearts, and 6 memories are collected', () => {
  let save = createDefaultSave();
  for (let lv = 1; lv <= 6; lv++) {
    const ids = Array.from({ length: 20 }, (_, i) => `l${lv}-h${i}`);
    save = recordLevelCompletion(save, lv, 45 + lv, ids, true, lv !== 6, 0).updated;
  }
  assert.equal(isPerfectCompletion(save), false);
  assert.equal(save.perfectEndingUnlocked, false);

  // Collect the final missing memory in level 6
  save = recordLevelCompletion(save, 6, 40, [], false, true, 0).updated;
  assert.equal(isPerfectCompletion(save), true);
  assert.equal(save.perfectEndingUnlocked, true);
});

test('statistics identify most challenging level and best level with deterministic tie-breaking', () => {
  let save = createDefaultSave();
  save = recordLevelCompletion(save, 1, 50, [], false, false, 0).updated;
  save = recordLevelCompletion(save, 2, 35, [], false, false, 0).updated;
  save = recordLevelCompletion(save, 3, 60, [], false, false, 7).updated;
  save = recordLevelCompletion(save, 4, 55, [], false, false, 7).updated;

  const { mostChallengingLevelId, bestLevelId } = computeMostChallengingAndBestLevel(save);
  assert.equal(mostChallengingLevelId, 3); // first level hitting max deaths (7)
  assert.equal(bestLevelId, 2); // fewest deaths (0) then fastest time (35s)

  const summary = buildJourneySummary(save);
  assert.equal(summary.mostChallengingLevelId, 3);
  assert.equal(summary.bestLevelId, 2);
  assert.equal(summary.worldsCrossed, 4);
});

test('Bubu death milestone lookup fires once per threshold and skips already shown milestones', () => {
  assert.equal(findMilestoneForDeaths(2, []), null);
  const m3 = findMilestoneForDeaths(3, []);
  assert.equal(m3?.deaths, 3);
  assert.equal(m3?.expression, 'encourage');
  assert.equal(findMilestoneForDeaths(3, [3]), null);
  assert.equal(findMilestoneForDeaths(4, [3]), null);
  assert.equal(findMilestoneForDeaths(5, [3])?.deaths, 5);
  assert.equal(findMilestoneForDeaths(100, [3, 5, 10, 15, 20, 30, 40, 50, 75])?.deaths, 100);
  assert.equal(findMilestoneForDeaths(100, [3, 5, 10, 15, 20, 30, 40, 50, 75, 100]), null);
});

test('time formatting outputs clean MM:SS', () => {
  assert.equal(formatTime(null), '--:--');
  assert.equal(formatTime(65), '01:05');
  assert.equal(formatTime(0), '00:00');
});

test('physics jump envelope satisfies platformer expectations', () => {
  const env = computeJumpEnvelope();
  assert.ok(env.singleHeight > 110 && env.singleHeight < 140);
  assert.ok(env.doubleHeight > 200);
  assert.ok(env.doubleRunDist > 400);
  assert.ok(env.bounceHeight > 220);
  assert.equal(getSlopeSurfaceY(150, 100, 200, 100, 50), 225);
});

test('English and Albanian dictionaries share identical keys, closing lines, and Albanian orthography', () => {
  const enKeys = Object.keys(en).sort();
  const sqKeys = Object.keys(sq).sort();
  assert.deepEqual(sqKeys, enKeys);
  assert.ok(sq.settings.includes('Ë') || sq.levelCompleteTitle.includes('ë') || sq.controlsHint.includes('ç'));
  assert.equal(en.statsZeroLabel, 'Times I thought about giving up');
  assert.equal(en.statsZeroReveal, 'Because it was you. ❤️');
  assert.equal(sq.statsZeroLabel, 'Sa herë mendova të dorëzohesha');
  assert.equal(sq.statsZeroReveal, 'Sepse ishe ti. ❤️');
  assert.equal(sq.perfectLines.length, en.perfectLines.length);
  assert.equal(sq.deathQuips.length, en.deathQuips.length);
});
