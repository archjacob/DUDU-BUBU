import type { BubuExpression } from '../../config/messageMilestones';
import type { CharacterSheetKey } from './CharacterConfig';

export type DuduClipName =
  | 'idle'
  | 'look'
  | 'walk'
  | 'run'
  | 'jump'
  | 'doubleJump'
  | 'land'
  | 'surprise'
  | 'defeat'
  | 'celebrate'
  | 'flower';

export type BubuClipName =
  | 'idle'
  | 'look'
  | 'walk'
  | 'run'
  | 'jump'
  | 'doubleJump'
  | 'land'
  | 'wave'
  | 'laugh'
  | 'tears';

export type TogetherClipName = 'hug' | 'kiss' | 'cuddle' | 'gift';

export interface AnimationClipDef {
  key: string; // e.g. 'Dudu.run'
  sheet: CharacterSheetKey;
  name: string;
  frames: number[];
  fps: number;
  repeat: number; // -1 = loop, 0 = play once and hold final frame
}

export interface SheetAnimationManifest {
  frameWidth: number;
  frameHeight: number;
  origin: [number, number];
  frames: string[];
  animations: Record<string, { frames: number[]; fps: number; repeat: number }>;
}

export type BearAnimationManifest = Record<CharacterSheetKey, SheetAnimationManifest>;

/** Maps Bubu milestone message expressions to authoritative Bubu.png frames & loops */
export function getBubuPortraitClipForExpression(expression: BubuExpression): {
  frames: number[];
  fps: number;
  label: string;
} {
  switch (expression) {
    case 'encourage':
      return { frames: [12, 13], fps: 4, label: 'wave' };
    case 'worried':
      return { frames: [0, 3, 1], fps: 1.8, label: 'idle-look' };
    case 'pleading':
      return { frames: [0, 15, 0], fps: 2.2, label: 'tears' };
    case 'playful':
      return { frames: [1, 14], fps: 2.2, label: 'laugh' };
    case 'laughing':
      return { frames: [14, 1, 14], fps: 3.2, label: 'laugh' };
    case 'impatient':
      return { frames: [0, 1], fps: 1.4, label: 'idle' };
    case 'confused':
      return { frames: [3, 0, 3], fps: 2.0, label: 'look' };
    case 'holdingLaugh':
      return { frames: [12, 13, 12], fps: 3.5, label: 'wave' };
    case 'armsFolded':
      return { frames: [0, 3], fps: 1.6, label: 'idle-look' };
    case 'blushing':
      return { frames: [14, 0, 1], fps: 2.0, label: 'happy-idle' };
    default:
      return { frames: [0, 1], fps: 2, label: 'idle' };
  }
}
