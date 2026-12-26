import { BookHeart, BarChart3, Play, Settings, Map } from 'lucide-react';
import { PERSONALIZATION } from '../config/personalization';
import type { TranslationDict } from '../locales/en';
import { getLanguage } from '../game/systems/LocalizationSystem';
import { HeartIconSvg } from './GameIcons';

interface MainMenuOverlayProps {
  dict: TranslationDict;
  hasSave: boolean;
  hasCompletedSummary: boolean;
  perfectEndingUnlocked: boolean;
  isTouchDevice?: boolean;
  onPlay: () => void;
  onContinue: () => void;
  onLevelSelect: () => void;
  onMemories: () => void;
  onStatistics: () => void;
  onSettings: () => void;
  onCredits: () => void;
  onHover: () => void;
}

export function MainMenuOverlay({
  dict,
  hasSave,
  hasCompletedSummary,
  perfectEndingUnlocked,
  isTouchDevice = false,
  onPlay,
  onContinue,
  onLevelSelect,
  onMemories,
  onStatistics,
  onSettings,
  onCredits,
  onHover,
}: MainMenuOverlayProps) {
  const isSq = getLanguage() === 'sq';
  const tagline = isSq ? PERSONALIZATION.taglineSq : PERSONALIZATION.taglineEn;

  return (
    <div className="pointer-events-none fixed inset-0 flex flex-col justify-between safe-area-pad sm:p-8 lg:p-12 overflow-hidden">
      {/* Adaptive atmospheric scrim: bottom-up on portrait phones, left-side on landscape/desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#0B1430]/82 via-[#0B1430]/42 to-transparent md:hidden"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:block absolute inset-y-0 left-0 w-[62%] bg-gradient-to-r from-[#0B1430]/72 via-[#0B1430]/35 to-transparent"
      />

      {/* Top row: Credits & optional Golden Heart achievement badge */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {perfectEndingUnlocked && (
            <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border-2 border-[#39231D] bg-[#FFF3DC]/95 px-2.5 py-1 shadow-[0_3px_0_#39231D]">
              <HeartIconSvg size={16} golden />
              <span className="font-display text-[11px] sm:text-xs font-bold text-[#57352A] truncate">
                {dict.perfectEndingBadge}
              </span>
            </div>
          )}
        </div>
        <button
          type="button"
          onMouseEnter={onHover}
          onClick={onCredits}
          className="pointer-events-auto min-h-[44px] rounded-full border-2 border-[#FFF3DC]/40 bg-[#142249]/55 px-4 py-1.5 font-display text-xs font-semibold text-[#FFF3DC] backdrop-blur-sm transition hover:bg-[#1E336B]/80 cursor-pointer whitespace-nowrap shrink-0"
        >
          {dict.credits}
        </button>
      </div>

      {/* Portrait: logo in top sky zone, Dudu & Bubu cuddling visible in middle, buttons in bottom thumb zone.
          Landscape / Desktop: cohesive left-aligned title + button stack keeping right side open. */}
      <div className="relative z-10 flex flex-1 flex-col justify-between md:justify-center items-center md:items-start gap-3 py-2 sm:py-3 max-w-full md:max-w-[440px]">
        {/* Illustrated DUDU & BUBU Title Lockup */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left select-none mt-1 md:mt-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <span
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#DF945B]"
              style={{
                WebkitTextStroke: '3px #39231D',
                paintOrder: 'stroke fill',
                filter: 'drop-shadow(0 4px 0 #39231D)',
              }}
            >
              DUDU
            </span>
            <span className="relative inline-flex items-center justify-center -mx-1 animate-gentle-float">
              <HeartIconSvg size={32} />
              <span
                aria-hidden="true"
                className="absolute font-display text-sm font-extrabold text-[#FFF8F1]"
                style={{ transform: 'translateY(-2px)' }}
              >
                &amp;
              </span>
            </span>
            <span
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#FFF8F1]"
              style={{
                WebkitTextStroke: '3px #39231D',
                paintOrder: 'stroke fill',
                filter: 'drop-shadow(0 4px 0 #FF4F83)',
              }}
            >
              BUBU
            </span>
          </div>

          <h1
            className="mt-1 font-display text-base sm:text-xl lg:text-2xl font-bold tracking-[0.14em] text-[#FFD447] uppercase"
            style={{ textShadow: '0 2px 0 #39231D, 0 4px 14px rgba(0,0,0,0.45)' }}
          >
            {isSq ? PERSONALIZATION.subtitleSq : PERSONALIZATION.subtitle}
          </h1>

          <p className="mt-1 font-body text-xs sm:text-sm lg:text-base font-semibold italic text-[#FFF3DC]/95 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">
            “{tagline}”
          </p>
        </div>

        {/* Action Stack (ergonomic bottom thumb zone on portrait phones, compact on short landscape phones) */}
        <div className="pointer-events-auto flex w-full max-w-[320px] md:max-w-[300px] flex-col gap-2 sm:gap-2.5 mt-auto md:mt-4">
          <button
            type="button"
            onMouseEnter={onHover}
            onClick={onPlay}
            className="game-btn game-btn-primary w-full min-h-[48px] justify-center py-2.5 sm:py-3 text-base sm:text-lg lg:text-xl"
            style={{
              background: 'linear-gradient(180deg, #FF6D9B 0%, #FF4F83 100%)',
              color: '#FFFFFF',
            }}
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{dict.play}</span>
          </button>

          {hasSave && (
            <button
              type="button"
              onMouseEnter={onHover}
              onClick={onContinue}
              className="game-btn game-btn-secondary w-full min-h-[44px] justify-center py-2 sm:py-2.5 text-sm sm:text-base"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{dict.continue}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            <button
              type="button"
              onMouseEnter={onHover}
              onClick={onLevelSelect}
              className="game-btn game-btn-soft min-h-[44px] justify-center px-3 py-2 text-xs sm:text-sm"
            >
              <Map className="w-4 h-4 shrink-0" />
              <span className="truncate">{dict.levelSelect}</span>
            </button>

            <button
              type="button"
              onMouseEnter={onHover}
              onClick={onMemories}
              className="game-btn game-btn-soft min-h-[44px] justify-center px-3 py-2 text-xs sm:text-sm"
            >
              <BookHeart className="w-4 h-4 shrink-0" />
              <span className="truncate">{dict.memories}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onMouseEnter={onHover}
              onClick={onSettings}
              className="game-btn game-btn-soft flex-1 min-h-[44px] justify-center py-2 text-xs sm:text-sm"
            >
              <Settings className="w-4 h-4" />
              <span>{dict.settings}</span>
            </button>

            {hasCompletedSummary && (
              <button
                type="button"
                onMouseEnter={onHover}
                onClick={onStatistics}
                className="game-btn game-btn-secondary min-h-[44px] min-w-[44px] justify-center px-3.5 py-2 text-xs sm:text-sm"
                aria-label={dict.statsView}
                title={dict.statsView}
              >
                <BarChart3 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom control hint */}
      <div className="relative z-10 flex items-center justify-center md:justify-start text-center md:text-left text-[10px] sm:text-xs font-semibold text-[#FFF3DC]/80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)] pt-1">
        <span>{isTouchDevice ? dict.controlsHintTouch : dict.controlsHint}</span>
      </div>
    </div>
  );
}
