import { PERSONALIZATION } from './personalization';
import { VISUAL_TOKENS } from './visualTokens';

export type BearAnimationName =
  | 'idle'
  | 'blink'
  | 'lookAround'
  | 'lookPlayer'
  | 'scratchHead'
  | 'sit'
  | 'sitPhoto'
  | 'sitTogether'
  | 'restHead'
  | 'sleep'
  | 'walk'
  | 'run'
  | 'jumpAnticipation'
  | 'jumpAscend'
  | 'jumpApex'
  | 'fall'
  | 'doubleJump'
  | 'land'
  | 'hardLand'
  | 'slide'
  | 'push'
  | 'collectHeart'
  | 'surprised'
  | 'confused'
  | 'scared'
  | 'hurt'
  | 'defeat'
  | 'dizzy'
  | 'respawn'
  | 'celebrate'
  | 'wave'
  | 'hug'
  | 'kiss'
  | 'blush'
  | 'shiver'
  | 'worried'
  | 'laugh'
  | 'impatient'
  | 'excitedJump'
  | 'happyCry'
  | 'blowKiss'
  | 'sitFlower';

export interface CharacterConfig {
  id: 'main' | 'companion';
  name: string;
  assetKey: string;
  spriteSheetUrl?: string;
  renderWidth: number;
  renderHeight: number;
  hitboxWidth: number;
  hitboxHeight: number;
  furColor: string;
  furMidtone: string;
  furHighlight: string;
  furShadow: string;
  earInnerColor: string;
  earOuterColor: string;
  eyeColor: string;
  mouthColor: string;
  cheekColor: string;
  outlineColor: string;
  hasDarkShoulders: boolean;
}

/**
 * Authoritative Dudu & Bubu character definitions (Reference 2 palette & proportions).
 * No scarves, no bows, no flowers, no animal noses, no eyebrows.
 */
export const CHARACTER_CONFIG: Record<'main' | 'companion', CharacterConfig> = {
  main: {
    id: 'main',
    name: PERSONALIZATION.playerCharacter,
    assetKey: PERSONALIZATION.mainCharacterAssetKey,
    renderWidth: 68,
    renderHeight: 74,
    hitboxWidth: 36,
    hitboxHeight: 50,
    furColor: VISUAL_TOKENS.duduFur,
    furMidtone: VISUAL_TOKENS.duduMidtone,
    furHighlight: VISUAL_TOKENS.duduHighlight,
    furShadow: VISUAL_TOKENS.duduShadow,
    earOuterColor: VISUAL_TOKENS.duduFur,
    earInnerColor: VISUAL_TOKENS.duduInnerEar,
    eyeColor: VISUAL_TOKENS.duduEyes,
    mouthColor: VISUAL_TOKENS.duduMouth,
    cheekColor: VISUAL_TOKENS.duduCheeks,
    outlineColor: VISUAL_TOKENS.chocolateOutline,
    hasDarkShoulders: false,
  },
  companion: {
    id: 'companion',
    name: PERSONALIZATION.companionCharacter,
    assetKey: PERSONALIZATION.companionAssetKey,
    renderWidth: 66,
    renderHeight: 72,
    hitboxWidth: 36,
    hitboxHeight: 50,
    furColor: VISUAL_TOKENS.bubuFur,
    furMidtone: VISUAL_TOKENS.bubuShadow,
    furHighlight: VISUAL_TOKENS.bubuHighlight,
    furShadow: VISUAL_TOKENS.bubuDeepShadow,
    earOuterColor: VISUAL_TOKENS.bubuEars,
    earInnerColor: VISUAL_TOKENS.bubuEars,
    eyeColor: VISUAL_TOKENS.bubuEyes,
    mouthColor: VISUAL_TOKENS.bubuMouth,
    cheekColor: VISUAL_TOKENS.bubuCheeks,
    outlineColor: VISUAL_TOKENS.chocolateOutline,
    hasDarkShoulders: true,
  },
};
