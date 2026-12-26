import type { BubuExpression } from '../../config/messageMilestones';

export type GameScreen =
  | 'loading'
  | 'menu'
  | 'intro'
  | 'worldmap'
  | 'playing'
  | 'paused'
  | 'levelComplete'
  | 'ending'
  | 'perfectEnding'
  | 'statistics'
  | 'credits';

export type ModalOverlay = 'none' | 'settings' | 'collection' | 'confirmNewGame' | 'confirmReset';

export type BiomeId =
  | 'meadow'
  | 'woodland'
  | 'sky'
  | 'snow'
  | 'nightForest'
  | 'castle'
  | 'sunsetGarden';

export type LanguageCode = 'en' | 'sq';

export type VisualQuality = 'high' | 'medium' | 'low';

export type TouchControlMode = 'auto' | 'always' | 'off';

export type TouchStyle = 'buttons' | 'joystick';

export interface BubuMessagePayload {
  id: number;
  text: string;
  expression: BubuExpression;
  fromIdle?: boolean;
}

export interface HudSnapshot {
  screen: GameScreen;
  levelId: number;
  levelTitle: string;
  heartsCollected: number;
  heartsTotal: number;
  hasCollectibles: boolean;
  goldenCollected: boolean;
  memoryCollected: boolean;
  progress: number; // 0..1
  elapsedSec: number;
  deathsInLevel: number;
  muted: boolean;
  interactPrompt: string | null;
  dialogueText: string | null;
  dialogueSpeaker: 'main' | 'companion' | 'sign' | 'note' | null;
  bubuMessage: BubuMessagePayload | null;
  idleBubbleText: string | null;
  tutorialHint: string | null;
  introSkippable: boolean;
  endingStep: number;
  endingText: string;
  endingFinalVisible: boolean;
  endingControlsVisible: boolean;
  perfectEndingUnlocked: boolean;
  perfectEndingStep: number;
  perfectEndingText: string;
}

export interface LevelCompleteSnapshot {
  levelId: number;
  levelTitle: string;
  completionTimeSec: number;
  bestTimeSec: number | null;
  isNewBest: boolean;
  heartsCollected: number;
  heartsTotal: number;
  hasCollectibles: boolean;
  goldenCollected: boolean;
  memoryCollected: boolean;
  memoryTitleKey: string;
  deathsInLevel: number;
  hasNextLevel: boolean;
  endDialogue: string;
}
