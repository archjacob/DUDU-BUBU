import { GAME_CONFIG } from '../../config/gameConfig';
import {
  DEFAULT_SETTINGS,
  createDefaultSave,
  createEmptyLevelProgress,
  type GameSettings,
  type LevelProgressData,
  type SaveDataV1,
} from '../types/saveTypes';
import type { LanguageCode, TouchControlMode, TouchStyle, VisualQuality } from '../types/gameTypes';

import { createEmptyJourneyStats, type JourneyStats } from '../types/statisticsTypes';

function clamp01(n: unknown, fallback: number): number {
  if (typeof n !== 'number' || Number.isNaN(n)) return fallback;
  return Math.max(0, Math.min(1, n));
}

function nonNegInt(n: unknown, fallback = 0): number {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return fallback;
  return Math.floor(n);
}

function nonNegFloat(n: unknown, fallback = 0): number {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) return fallback;
  return n;
}

function isLanguage(val: unknown): val is LanguageCode {
  return val === 'en' || val === 'sq';
}

function isQuality(val: unknown): val is VisualQuality {
  return val === 'high' || val === 'medium' || val === 'low';
}

function isTouchMode(val: unknown): val is TouchControlMode {
  return val === 'auto' || val === 'always' || val === 'off';
}

function isTouchStyle(val: unknown): val is TouchStyle {
  return val === 'buttons' || val === 'joystick';
}

function sanitizeStats(raw: unknown): JourneyStats {
  const base = createEmptyJourneyStats();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const levelDeaths: Record<number, number> = {};
  const levelBestTimes: Record<number, number | null> = {};
  const rawDeaths = obj.levelDeaths && typeof obj.levelDeaths === 'object' ? (obj.levelDeaths as Record<string, unknown>) : {};
  const rawTimes = obj.levelBestTimes && typeof obj.levelBestTimes === 'object' ? (obj.levelBestTimes as Record<string, unknown>) : {};
  for (let i = 1; i <= GAME_CONFIG.TOTAL_LEVELS; i++) {
    levelDeaths[i] = nonNegInt(rawDeaths[String(i)], 0);
    const t = rawTimes[String(i)];
    levelBestTimes[i] = typeof t === 'number' && Number.isFinite(t) && t > 0 ? t : null;
  }
  const mostCh = obj.mostChallengingLevelId;
  const bestLv = obj.bestLevelId;
  return {
    heartsCollected: nonNegInt(obj.heartsCollected, 0),
    goldenHeartsCollected: nonNegInt(obj.goldenHeartsCollected, 0),
    totalDeaths: nonNegInt(obj.totalDeaths, 0),
    totalJumps: nonNegInt(obj.totalJumps, 0),
    totalDoubleJumps: nonNegInt(obj.totalDoubleJumps, 0),
    activeGameplaySec: nonNegFloat(obj.activeGameplaySec, 0),
    worldsCrossed: Math.min(GAME_CONFIG.TOTAL_LEVELS, nonNegInt(obj.worldsCrossed, 0)),
    memoriesCollected: nonNegInt(obj.memoriesCollected, 0),
    distanceTraveledPx: nonNegFloat(obj.distanceTraveledPx, 0),
    bubuMessagesReceived: nonNegInt(obj.bubuMessagesReceived, 0),
    mostChallengingLevelId:
      typeof mostCh === 'number' && mostCh >= 1 && mostCh <= GAME_CONFIG.TOTAL_LEVELS
        ? Math.floor(mostCh)
        : null,
    bestLevelId:
      typeof bestLv === 'number' && bestLv >= 1 && bestLv <= GAME_CONFIG.TOTAL_LEVELS
        ? Math.floor(bestLv)
        : null,
    levelDeaths,
    levelBestTimes,
  };
}

export function sanitizeSave(raw: unknown): SaveDataV1 {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') {
    return base;
  }
  const obj = raw as Record<string, unknown>;
  const settingsRaw =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Record<string, unknown>)
      : {};

  const settings: GameSettings = {
    masterVolume: clamp01(settingsRaw.masterVolume, DEFAULT_SETTINGS.masterVolume),
    musicVolume: clamp01(settingsRaw.musicVolume, DEFAULT_SETTINGS.musicVolume),
    sfxVolume: clamp01(settingsRaw.sfxVolume, DEFAULT_SETTINGS.sfxVolume),
    muted: typeof settingsRaw.muted === 'boolean' ? settingsRaw.muted : DEFAULT_SETTINGS.muted,
    bubuMessagesEnabled:
      typeof settingsRaw.bubuMessagesEnabled === 'boolean'
        ? settingsRaw.bubuMessagesEnabled
        : DEFAULT_SETTINGS.bubuMessagesEnabled,
    reducedMotion:
      typeof settingsRaw.reducedMotion === 'boolean'
        ? settingsRaw.reducedMotion
        : DEFAULT_SETTINGS.reducedMotion,
    cameraShake:
      typeof settingsRaw.cameraShake === 'boolean'
        ? settingsRaw.cameraShake
        : DEFAULT_SETTINGS.cameraShake,
    visualQuality: isQuality(settingsRaw.visualQuality)
      ? settingsRaw.visualQuality
      : DEFAULT_SETTINGS.visualQuality,
    touchControls: isTouchMode(settingsRaw.touchControls)
      ? settingsRaw.touchControls
      : DEFAULT_SETTINGS.touchControls,
    touchStyle: isTouchStyle(settingsRaw.touchStyle)
      ? settingsRaw.touchStyle
      : DEFAULT_SETTINGS.touchStyle,
    language: isLanguage(settingsRaw.language) ? settingsRaw.language : DEFAULT_SETTINGS.language,
    equippedAura:
      typeof settingsRaw.equippedAura === 'string' && settingsRaw.equippedAura.length > 0
        ? settingsRaw.equippedAura
        : DEFAULT_SETTINGS.equippedAura,
  };

  const levels: Record<number, LevelProgressData> = {};
  const rawLevels =
    obj.levels && typeof obj.levels === 'object' ? (obj.levels as Record<string, unknown>) : {};

  for (let i = 1; i <= GAME_CONFIG.TOTAL_LEVELS; i++) {
    const entry = rawLevels[String(i)];
    if (!entry || typeof entry !== 'object') {
      levels[i] = createEmptyLevelProgress();
      continue;
    }
    const lv = entry as Record<string, unknown>;
    const rawIds = Array.isArray(lv.heartsCollectedIds) ? lv.heartsCollectedIds : [];
    const uniqueIds = Array.from(
      new Set(rawIds.filter((id): id is string => typeof id === 'string' && id.length > 0))
    );
    levels[i] = {
      completed: lv.completed === true,
      bestTimeSec:
        typeof lv.bestTimeSec === 'number' && Number.isFinite(lv.bestTimeSec) && lv.bestTimeSec > 0
          ? lv.bestTimeSec
          : null,
      heartsCollectedIds: uniqueIds,
      goldenCollected: lv.goldenCollected === true,
      memoryCollected: lv.memoryCollected === true,
      deaths: nonNegInt(lv.deaths, 0),
    };
  }

  const unlocked =
    typeof obj.unlockedLevel === 'number' && Number.isFinite(obj.unlockedLevel)
      ? Math.max(1, Math.min(GAME_CONFIG.TOTAL_LEVELS, Math.floor(obj.unlockedLevel)))
      : 1;
  const current =
    typeof obj.currentLevel === 'number' && Number.isFinite(obj.currentLevel)
      ? Math.max(1, Math.min(unlocked, Math.floor(obj.currentLevel)))
      : 1;

  const rawShown = Array.isArray(obj.shownBubuMilestones) ? obj.shownBubuMilestones : [];
  const shownBubuMilestones = Array.from(
    new Set(rawShown.filter((v): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0).map(Math.floor))
  );

  const totalDeaths = nonNegInt(obj.totalDeaths, 0);

  return {
    version: 1,
    unlockedLevel: unlocked,
    currentLevel: current,
    currentCheckpointId:
      typeof obj.currentCheckpointId === 'string' ? obj.currentCheckpointId : null,
    totalDeaths,
    lifetimeDeaths: nonNegInt(obj.lifetimeDeaths, totalDeaths),
    consecutiveCheckpointDeaths: nonNegInt(obj.consecutiveCheckpointDeaths, 0),
    shownBubuMilestones,
    totalPlaytimeSec: nonNegFloat(obj.totalPlaytimeSec, 0),
    hasSeenIntro: obj.hasSeenIntro === true,
    hasSaveStarted: obj.hasSaveStarted === true,
    perfectEndingUnlocked: obj.perfectEndingUnlocked === true,
    journeyStats: sanitizeStats(obj.journeyStats),
    completedJourneySummary: obj.completedJourneySummary ? sanitizeStats(obj.completedJourneySummary) : null,
    levels,
    settings,
  };
}

export function loadSave(): SaveDataV1 {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultSave();
    }
    const raw = window.localStorage.getItem(GAME_CONFIG.SAVE_KEY);
    if (!raw) return createDefaultSave();
    const parsed: unknown = JSON.parse(raw);
    return sanitizeSave(parsed);
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: SaveDataV1): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(GAME_CONFIG.SAVE_KEY, JSON.stringify(save));
  } catch {
    // Gracefully ignore storage quota errors
  }
}

export function clearSave(): SaveDataV1 {
  const fresh = createDefaultSave();
  persistSave(fresh);
  return fresh;
}
