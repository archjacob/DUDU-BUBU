import { useState } from 'react';
import { Lock, Play, BookHeart, ArrowLeft } from 'lucide-react';
import { ALL_LEVELS } from '../game/levels';
import type { SaveDataV1 } from '../game/types/saveTypes';
import type { TranslationDict } from '../locales/en';
import { formatCount2, formatTime } from '../game/systems/ProgressionSystem';
import { HeartIconSvg, MemoryIconSvg } from './GameIcons';
import { AnimatedSprite } from './SpriteCharacter';

interface WorldMapOverlayProps {
  dict: TranslationDict;
  save: SaveDataV1;
  onSelectLevel: (levelId: number) => void;
  onOpenMemories: () => void;
  onBack: () => void;
  onHover: () => void;
}

const NODE_COLORS = [
  '#79D943', // 1 meadow
  '#32B77A', // 2 woodland
  '#50C8FF', // 3 sky
  '#B8EAFF', // 4 snow
  '#5B6EA6', // 5 night forest
  '#B98CFF', // 6 castle
  '#FF80AB', // 7 sunset garden
];

export function WorldMapOverlay({
  dict,
  save,
  onSelectLevel,
  onOpenMemories,
  onBack,
  onHover,
}: WorldMapOverlayProps) {
  const [selectedId, setSelectedId] = useState<number>(save.currentLevel);
  const selectedLevel = ALL_LEVELS.find((l) => l.id === selectedId) ?? ALL_LEVELS[0];
  const selectedProg = save.levels[selectedId];
  const selectedUnlocked = selectedId <= save.unlockedLevel;
  const hasCollectibles = selectedLevel.id <= 6;

  const pathPoints = ALL_LEVELS.map(
    (lv) => `${lv.mapPosition.x * 1000},${lv.mapPosition.y * 500}`
  ).join(' ');

  return (
    <div className="pointer-events-auto fixed inset-0 z-20 flex flex-col justify-between safe-area-pad sm:p-6 bg-[#FFF3DC]/95 overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onMouseEnter={onHover}
          onClick={onBack}
          className="game-btn game-btn-secondary min-h-[44px] px-3 sm:px-4 py-2 text-xs sm:text-base shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{dict.back}</span>
        </button>

        <div className="text-center min-w-0">
          <h2 className="font-display text-lg sm:text-3xl font-bold text-[#39231D] truncate">
            {dict.levelSelect}
          </h2>
          <p className="hidden sm:block text-xs sm:text-sm font-semibold text-[#7A5646] truncate">
            {dict.worldMapSubtitle}
          </p>
        </div>

        <button
          type="button"
          onMouseEnter={onHover}
          onClick={onOpenMemories}
          className="game-btn game-btn-soft min-h-[44px] px-3 sm:px-4 py-2 text-xs sm:text-base shrink-0"
        >
          <BookHeart className="w-4 h-4" />
          <span className="hidden sm:inline">{dict.memories}</span>
        </button>
      </div>

      {/* Illustrated winding map canvas (scrolls horizontally cleanly on narrow phones so nodes never overlap) */}
      <div className="relative mx-auto w-full max-w-[1040px] flex-1 my-2.5 sm:my-3 min-h-[220px] rounded-[24px] sm:rounded-[28px] border-4 border-[#39231D] bg-[#E8F8E2] overflow-x-auto overflow-y-hidden shadow-[inset_0_4px_0_rgba(255,255,255,0.7),0_8px_0_rgba(57,35,29,0.28)]">
        <div className="relative h-full w-full min-w-[680px]">
          <svg viewBox="0 0 1000 500" className="absolute inset-0 w-full h-full" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 360 Q250 280 500 340 T1000 300 L1000 500 L0 500 Z" fill="#C9EEBE" />
            <path d="M0 150 Q280 90 560 155 T1000 110 L1000 0 L0 0 Z" fill="#C7ECFF" />
            <polyline
              points={pathPoints}
              fill="none"
              stroke="#39231D"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1 24"
              opacity="0.24"
            />
            <polyline
              points={pathPoints}
              fill="none"
              stroke="#FF4F83"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="10 14"
              opacity="0.78"
            />
          </svg>

          {ALL_LEVELS.map((lv, idx) => {
            const unlocked = lv.id <= save.unlockedLevel;
            const completed = save.levels[lv.id]?.completed ?? false;
            const isSelected = lv.id === selectedId;
            return (
              <button
                key={lv.id}
                type="button"
                onMouseEnter={onHover}
                onClick={() => setSelectedId(lv.id)}
                style={{
                  left: `${lv.mapPosition.x * 100}%`,
                  top: `${lv.mapPosition.y * 100}%`,
                  transform: 'translate(-50%, -50%)',
                  backgroundColor: unlocked ? NODE_COLORS[idx] : '#CFC7BE',
                }}
                aria-label={`${lv.id}. ${dict[lv.titleKey as 'level1Title']}${unlocked ? '' : ` (${dict.locked})`}`}
                className={`absolute flex flex-col items-center justify-center rounded-full border-4 border-[#39231D] transition-all cursor-pointer ${
                  isSelected
                    ? 'w-16 h-16 sm:w-20 sm:h-20 shadow-[0_0_0_5px_#FFD447,0_6px_0_#39231D] z-20 scale-105'
                    : 'w-14 h-14 sm:w-16 sm:h-16 shadow-[0_4px_0_#39231D] hover:scale-105 z-10'
                } ${!unlocked ? 'grayscale opacity-75' : ''}`}
              >
                {!unlocked ? (
                  <Lock className="w-5 h-5 text-[#39231D]" />
                ) : (
                  <span className="font-display text-lg sm:text-2xl font-bold text-[#39231D]">
                    {lv.id}
                  </span>
                )}

                {completed && (
                  <span className="absolute -top-3 -right-2">
                    <HeartIconSvg size={22} />
                  </span>
                )}

                {isSelected ? (
                  <span className="absolute -top-11 pointer-events-none">
                    {lv.id === 7 && completed ? (
                      <AnimatedSprite sheet="Together" frames={[8, 9, 10, 11, 10, 9]} fps={2} size={46} />
                    ) : (
                      <AnimatedSprite sheet="Dudu" frames={[0, 1]} fps={2} size={40} />
                    )}
                  </span>
                ) : lv.id === 7 ? (
                  <span className="absolute -top-11 pointer-events-none">
                    {completed ? (
                      <AnimatedSprite sheet="Together" frames={[8, 9, 10, 11, 10, 9]} fps={2} size={46} />
                    ) : (
                      <AnimatedSprite sheet="Bubu" frames={[12, 13]} fps={4} size={40} />
                    )}
                  </span>
                ) : null}

                <span className="absolute -bottom-6 whitespace-nowrap font-display text-[11px] sm:text-xs font-semibold text-[#39231D] bg-[#FFF3DC]/95 px-2 py-0.5 rounded-full border border-[#39231D]/30">
                  {dict[lv.titleKey as 'level1Title']}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected level action bar */}
      <div className="mx-auto w-full max-w-[1040px] game-panel px-4 py-3 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`shrink-0 ${selectedProg?.memoryCollected || !hasCollectibles ? '' : 'opacity-40 grayscale'}`}>
            <MemoryIconSvg item={selectedLevel.memoryItem} size={40} />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#39231D] truncate">
              {selectedLevel.id}. {dict[selectedLevel.titleKey as 'level1Title']}
            </h3>
            {hasCollectibles ? (
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-[#7A5646] tabular-nums">
                <span>{dict.heartsLabel}: {formatCount2(selectedProg?.heartsCollectedIds.length ?? 0)} / 20</span>
                <span aria-hidden="true">·</span>
                <span>{dict.bestTimeLabel}: {formatTime(selectedProg?.bestTimeSec ?? null)}</span>
                <span aria-hidden="true">·</span>
                <span>{dict.goldenHeartLabel}: {selectedProg?.goldenCollected ? dict.collected : dict.notFound}</span>
              </div>
            ) : (
              <p className="text-xs sm:text-sm font-bold text-[#FF4F83]">
                {dict.reunionQuietNote}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={!selectedUnlocked}
          onMouseEnter={onHover}
          onClick={() => onSelectLevel(selectedId)}
          className="game-btn game-btn-primary px-7 py-3 text-lg"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>{selectedUnlocked ? dict.play : dict.locked}</span>
        </button>
      </div>
    </div>
  );
}
