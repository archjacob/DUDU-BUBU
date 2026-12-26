export type BubuExpression =
  | 'encourage'
  | 'worried'
  | 'pleading'
  | 'playful'
  | 'laughing'
  | 'impatient'
  | 'confused'
  | 'holdingLaugh'
  | 'armsFolded'
  | 'blushing';

export interface MessageMilestone {
  deaths: number;
  expression: BubuExpression;
  textEn: string;
  textSq: string;
}

export const BUBU_MESSAGE_MILESTONES: MessageMilestone[] = [
  { deaths: 3, expression: 'encourage', textEn: 'Come on, baby! ❤️', textSq: 'Hajde, zemër! ❤️' },
  { deaths: 5, expression: 'worried', textEn: "I'm still waiting for you...", textSq: 'Po të pres akoma...' },
  { deaths: 10, expression: 'pleading', textEn: 'Do you need a little help? 🥺', textSq: 'Të duhet pak ndihmë? 🥺' },
  { deaths: 15, expression: 'playful', textEn: 'Maybe I should come rescue you instead.', textSq: 'Mos duhet të vij unë të të shpëtoj ty?' },
  { deaths: 20, expression: 'laughing', textEn: 'I love you, but please hurry up. 😂', textSq: 'Të dua, por të lutem nxito pak. 😂' },
  { deaths: 30, expression: 'impatient', textEn: "At this point, I'm getting hungry.", textSq: 'Tani më mori edhe uria.' },
  { deaths: 40, expression: 'confused', textEn: 'Dudu... are you sightseeing?', textSq: 'Dudu... ke dalë për shëtitje?' },
  { deaths: 50, expression: 'holdingLaugh', textEn: 'Should I just send you my location?', textSq: 'Ta dërgoj vendndodhjen?' },
  { deaths: 75, expression: 'armsFolded', textEn: 'I could have walked home by now.', textSq: 'Do të kisha ardhur vetë në këmbë deri tani.' },
  { deaths: 100, expression: 'blushing', textEn: "You're lucky you're cute.", textSq: 'Ke fat që je kaq i lezetshëm.' },
];

export const BUBU_EXTRA_MESSAGES: Array<{ expression: BubuExpression; textEn: string; textSq: string }> = [
  { expression: 'encourage', textEn: 'I believe in you, Dudu! ❤️', textSq: 'Unë besoj te ty, Dudu! ❤️' },
  { expression: 'playful', textEn: 'Try jumping... higher?', textSq: 'Provo të kërcesh... më lart?' },
  { expression: 'blushing', textEn: 'Still cheering for my favorite bear.', textSq: 'Ende po brohoras për arushin tim të preferuar.' },
];

export function findMilestoneForDeaths(
  consecutiveDeaths: number,
  shownMilestones: number[]
): MessageMilestone | null {
  for (const m of BUBU_MESSAGE_MILESTONES) {
    if (consecutiveDeaths >= m.deaths && !shownMilestones.includes(m.deaths)) {
      return m;
    }
  }
  return null;
}
