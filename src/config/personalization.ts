export interface PersonalMemoryPhoto {
  id: string;
  imageUrl?: string;
  captionEn: string;
  captionSq: string;
  dateLabel?: string;
}

export interface PersonalizationConfig {
  gameTitle: string;
  subtitle: string;
  subtitleEn: string;
  subtitleSq: string;
  taglineEn: string;
  taglineSq: string;
  playerCharacter: string;
  companionCharacter: string;
  /** Compatibility aliases */
  mainCharacterName: string;
  companionName: string;
  mainCharacterAssetKey: string;
  companionAssetKey: string;
  playerName: string;
  partnerName: string;
  anniversary: string;
  enablePersonalDedication: boolean;
  dedicationEn: string;
  dedicationSq: string;
  secretMessageEn: string;
  secretMessageSq: string;
  openingMessageEn: string;
  openingMessageSq: string;
  endingLinesEn: string[];
  endingLinesSq: string[];
  endingFinalEn: string;
  endingFinalSq: string;
  memoryPhotos: PersonalMemoryPhoto[];
  customMusic: Record<string, string> | null;
}

export const PERSONALIZATION: PersonalizationConfig = {
  gameTitle: 'Dudu & Bubu',
  subtitle: 'A Journey for Love',
  subtitleEn: 'A Journey for Love',
  subtitleSq: 'Një Udhëtim për Dashurinë',
  taglineEn: 'Every jump brings me closer to you.',
  taglineSq: 'Çdo kërcim më afron më shumë te ty.',
  playerCharacter: 'Dudu',
  companionCharacter: 'Bubu',
  mainCharacterName: 'Dudu',
  companionName: 'Bubu',
  mainCharacterAssetKey: 'bear_dudu',
  companionAssetKey: 'bear_bubu',
  playerName: '',
  partnerName: '',
  anniversary: '',
  enablePersonalDedication: false,
  dedicationEn: 'For the person who makes every journey worth taking.',
  dedicationSq: 'Për personin që e bën çdo udhëtim të ia vlejë.',
  secretMessageEn: '',
  secretMessageSq: '',
  openingMessageEn: "Wait for me, Bubu! I'm coming!",
  openingMessageSq: 'Më prit, Bubu! Po vij!',
  endingLinesEn: [
    'I crossed forests.',
    'I climbed mountains.',
    'I fell more times than I can remember.',
    'But I would do it all again.',
  ],
  endingLinesSq: [
    'Kalova pyje.',
    'Ngjita male.',
    'U rrëzova më shumë herë nga sa mbaj mend.',
    'Por do ta bëja përsëri.',
  ],
  endingFinalEn: 'I would go through every level,\nin every world,\njust to find you.',
  endingFinalSq: 'Do të kaloja çdo nivel,\nnë çdo botë,\nvetëm për të të gjetur ty.',
  memoryPhotos: [],
  customMusic: null,
};
