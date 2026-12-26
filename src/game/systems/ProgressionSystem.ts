import { GAME_CONFIG } from '../../config/gameConfig';
import { createEmptyLevelProgress, type SaveDataV1 } from '../types/saveTypes';
import type { JourneyStats } from '../types/statisticsTypes';

export const COLLECTIBLE_LEVEL_COUNT = 6;
export const HEARTS_PER_LEVEL = 20;
export const TOTAL_STANDARD_HEARTS = COLLECTIBLE_LEVEL_COUNT * HEARTS_PER_LEVEL; // 120
export const TOTAL_GOLDEN_HEARTS = COLLECTIBLE_LEVEL_COUNT; // 6
export const TOTAL_MEMORIES = COLLECTIBLE_LEVEL_COUNT; // 6

export interface ProgressTotals {
  heartsCollected: number;
  heartsTotal: number;
  goldenCollected: number;
  goldenTotal: number;
  memoriesCollected: number;
  memoriesTotal: number;
  levelsCompleted: number;
}

export function computeProgressTotals(save: SaveDataV1): ProgressTotals {
  let heartsCollected = 0;
  let goldenCollected = 0;
  let memoriesCollected = 0;
  let levelsCompleted = 0;

  for (let i = 1; i <= GAME_CONFIG.TOTAL_LEVELS; i++) {
    const lv = save.levels[i] ?? createEmptyLevelProgress();
    if (i <= COLLECTIBLE_LEVEL_COUNT) {
      heartsCollected += Math.min(HEARTS_PER_LEVEL, lv.heartsCollectedIds.length);
      if (lv.goldenCollected) goldenCollected += 1;
      if (lv.memoryCollected) memoriesCollected += 1;
    }
    if (lv.completed) levelsCompleted += 1;
  }

  return {
    heartsCollected,
    heartsTotal: TOTAL_STANDARD_HEARTS,
    goldenCollected,
    goldenTotal: TOTAL_GOLDEN_HEARTS,
    memoriesCollected,
    memoriesTotal: TOTAL_MEMORIES,
    levelsCompleted,
  };
}

export function isPerfectCompletion(save: SaveDataV1): boolean {
  const totals = computeProgressTotals(save);
  return (
    totals.heartsCollected >= TOTAL_STANDARD_HEARTS &&
    totals.goldenCollected >= TOTAL_GOLDEN_HEARTS &&
    totals.memoriesCollected >= TOTAL_MEMORIES
  );
}

export function computeMostChallengingAndBestLevel(
  save: SaveDataV1,
  levelDeathsMap?: Record<number, number>
): { mostChallengingLevelId: number | null; bestLevelId: number | null } {
  let mostChallengingLevelId: number | null = null;
  let maxDeaths = 0;
  let bestLevelId: number | null = null;
  let bestDeaths = Number.POSITIVE_INFINITY;
  let bestTime = Number.POSITIVE_INFINITY;

  for (let i = 1; i <= GAME_CONFIG.TOTAL_LEVELS; i++) {
    const lv = save.levels[i] ?? createEmptyLevelProgress();
    const deaths = Math.max(lv.deaths, levelDeathsMap?.[i] ?? 0);
    if (deaths > maxDeaths) {
      maxDeaths = deaths;
      mostChallengingLevelId = i;
    }
    if (lv.completed) {
      const time = lv.bestTimeSec ?? Number.POSITIVE_INFINITY;
      if (deaths < bestDeaths || (deaths === bestDeaths && time < bestTime)) {
        bestDeaths = deaths;
        bestTime = time;
        bestLevelId = i;
      }
    }
  }

  return { mostChallengingLevelId, bestLevelId };
}

export function buildJourneySummary(save: SaveDataV1): JourneyStats {
  const totals = computeProgressTotals(save);
  const { mostChallengingLevelId, bestLevelId } = computeMostChallengingAndBestLevel(
    save,
    save.journeyStats.levelDeaths
  );
  const levelDeaths: Record<number, number> = {};
  const levelBestTimes: Record<number, number | null> = {};
  for (let i = 1; i <= GAME_CONFIG.TOTAL_LEVELS; i++) {
    const lv = save.levels[i] ?? createEmptyLevelProgress();
    levelDeaths[i] = Math.max(lv.deaths, save.journeyStats.levelDeaths[i] ?? 0);
    levelBestTimes[i] = lv.bestTimeSec;
  }

  return {
    ...save.journeyStats,
    heartsCollected: totals.heartsCollected,
    goldenHeartsCollected: totals.goldenCollected,
    memoriesCollected: totals.memoriesCollected,
    worldsCrossed: totals.levelsCompleted,
    totalDeaths: Math.max(save.lifetimeDeaths, save.totalDeaths, save.journeyStats.totalDeaths),
    mostChallengingLevelId,
    bestLevelId,
    levelDeaths,
    levelBestTimes,
  };
}

export function recordLevelCompletion(
  save: SaveDataV1,
  levelId: number,
  timeSec: number,
  heartIds: string[],
  goldenCollected: boolean,
  memoryCollected: boolean,
  deathsInLevel: number
): { updated: SaveDataV1; isNewBest: boolean } {
  const existing = save.levels[levelId] ?? createEmptyLevelProgress();
  const isCollectibleLevel = levelId <= COLLECTIBLE_LEVEL_COUNT;
  const mergedHearts = isCollectibleLevel
    ? Array.from(new Set([...existing.heartsCollectedIds, ...heartIds]))
    : [];
  const safeTime = Math.max(0.1, Number.isFinite(timeSec) ? timeSec : 0.1);
  const isNewBest = existing.bestTimeSec === null || safeTime < existing.bestTimeSec;

  const updatedLevels = {
    ...save.levels,
    [levelId]: {
      completed: true,
      bestTimeSec: isNewBest ? safeTime : existing.bestTimeSec,
      heartsCollectedIds: mergedHearts,
      goldenCollected: isCollectibleLevel ? existing.goldenCollected || goldenCollected : false,
      memoryCollected: isCollectibleLevel ? existing.memoryCollected || memoryCollected : false,
      deaths: Math.max(existing.deaths, save.journeyStats.levelDeaths[levelId] ?? 0, deathsInLevel),
    },
  };

  const nextUnlocked = Math.min(GAME_CONFIG.TOTAL_LEVELS, Math.max(save.unlockedLevel, levelId + 1));

  const tempSave: SaveDataV1 = {
    ...save,
    unlockedLevel: nextUnlocked,
    currentLevel: Math.min(GAME_CONFIG.TOTAL_LEVELS, levelId + 1),
    currentCheckpointId: null,
    consecutiveCheckpointDeaths: 0,
    shownBubuMilestones: [],
    hasSaveStarted: true,
    levels: updatedLevels,
  };
  const perfectEndingUnlocked = save.perfectEndingUnlocked || isPerfectCompletion(tempSave);
  const summary = buildJourneySummary({
    ...tempSave,
    perfectEndingUnlocked,
    journeyStats: {
      ...tempSave.journeyStats,
      levelDeaths: {
        ...tempSave.journeyStats.levelDeaths,
        [levelId]: Math.max(tempSave.journeyStats.levelDeaths[levelId] ?? 0, deathsInLevel),
      },
    },
  });

  return {
    isNewBest,
    updated: {
      ...tempSave,
      perfectEndingUnlocked,
      journeyStats: summary,
    },
  };
}

export function formatTime(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return '--:--';
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatCount2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}
