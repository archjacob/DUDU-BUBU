export interface JourneyStats {
  heartsCollected: number; // out of 120
  goldenHeartsCollected: number; // out of 6
  memoriesCollected: number; // out of 6
  worldsCrossed: number; // out of 7
  totalDeaths: number;
  totalJumps: number;
  totalDoubleJumps: number;
  activeGameplaySec: number;
  distanceTraveledPx: number;
  bubuMessagesReceived: number;
  mostChallengingLevelId: number | null;
  bestLevelId: number | null;
  levelDeaths: Record<number, number>;
  levelBestTimes: Record<number, number | null>;
}

export function createEmptyJourneyStats(): JourneyStats {
  const levelDeaths: Record<number, number> = {};
  const levelBestTimes: Record<number, number | null> = {};
  for (let i = 1; i <= 7; i++) {
    levelDeaths[i] = 0;
    levelBestTimes[i] = null;
  }
  return {
    heartsCollected: 0,
    goldenHeartsCollected: 0,
    memoriesCollected: 0,
    worldsCrossed: 0,
    totalDeaths: 0,
    totalJumps: 0,
    totalDoubleJumps: 0,
    activeGameplaySec: 0,
    distanceTraveledPx: 0,
    bubuMessagesReceived: 0,
    mostChallengingLevelId: null,
    bestLevelId: null,
    levelDeaths,
    levelBestTimes,
  };
}
