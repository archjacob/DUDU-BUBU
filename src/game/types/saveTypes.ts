import type { LanguageCode, TouchControlMode, TouchStyle, VisualQuality } from './gameTypes';
import { createEmptyJourneyStats, type JourneyStats } from './statisticsTypes';

export interface GameSettings {
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  muted: boolean;
  bubuMessagesEnabled: boolean;
  reducedMotion: boolean;
  cameraShake: boolean;
  visualQuality: VisualQuality;
  touchControls: TouchControlMode;
  touchStyle: TouchStyle;
  language: LanguageCode;
  equippedAura: string;
}

export interface LevelProgressData {
  completed: boolean;
  bestTimeSec: number | null;
  heartsCollectedIds: string[];
  goldenCollected: boolean;
  memoryCollected: boolean;
  deaths: number;
}

export interface SaveDataV1 {
  version: 1;
  unlockedLevel: number; // 1..7
  currentLevel: number; // 1..7
  currentCheckpointId: string | null;
  totalDeaths: number;
  lifetimeDeaths: number;
  consecutiveCheckpointDeaths: number;
  shownBubuMilestones: number[];
  totalPlaytimeSec: number;
  hasSeenIntro: boolean;
  hasSaveStarted: boolean;
  perfectEndingUnlocked: boolean;
  journeyStats: JourneyStats;
  completedJourneySummary: JourneyStats | null;
  levels: Record<number, LevelProgressData>;
  settings: GameSettings;
}

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 1,
  musicVolume: 0.45,
  sfxVolume: 0.7,
  muted: false,
  bubuMessagesEnabled: true,
  reducedMotion: false,
  cameraShake: true,
  visualQuality: 'high',
  touchControls: 'auto',
  touchStyle: 'buttons',
  language: 'en',
  equippedAura: 'none',
};

export function createEmptyLevelProgress(): LevelProgressData {
  return {
    completed: false,
    bestTimeSec: null,
    heartsCollectedIds: [],
    goldenCollected: false,
    memoryCollected: false,
    deaths: 0,
  };
}

export function createDefaultSave(): SaveDataV1 {
  const levels: Record<number, LevelProgressData> = {};
  for (let i = 1; i <= 7; i++) {
    levels[i] = createEmptyLevelProgress();
  }
  return {
    version: 1,
    unlockedLevel: 1,
    currentLevel: 1,
    currentCheckpointId: null,
    totalDeaths: 0,
    lifetimeDeaths: 0,
    consecutiveCheckpointDeaths: 0,
    shownBubuMilestones: [],
    totalPlaytimeSec: 0,
    hasSeenIntro: false,
    hasSaveStarted: false,
    perfectEndingUnlocked: false,
    journeyStats: createEmptyJourneyStats(),
    completedJourneySummary: null,
    levels,
    settings: { ...DEFAULT_SETTINGS },
  };
}
