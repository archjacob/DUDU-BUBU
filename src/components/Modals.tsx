import { useEffect, useState } from 'react';
import {
  Play,
  RotateCcw,
  Settings,
  Map,
  Home,
  Maximize2,
  Trash2,
  X,
  BarChart3,
  BookHeart,
  Sparkles,
  Check,
  Lock,
} from 'lucide-react';
import { ALL_LEVELS } from '../game/levels';
import type { HudSnapshot, LevelCompleteSnapshot, LanguageCode, TouchControlMode, TouchStyle, VisualQuality } from '../game/types/gameTypes';
import type { GameSettings, SaveDataV1 } from '../game/types/saveTypes';
import type { JourneyStats } from '../game/types/statisticsTypes';
import type { TranslationDict } from '../locales/en';
import { computeProgressTotals, formatCount2, formatTime } from '../game/systems/ProgressionSystem';
import { HeartIconSvg, MemoryIconSvg, SleepingDuduSvg } from './GameIcons';
import { AnimatedSprite, SpriteFrame } from './SpriteCharacter';

const AURA_REWARDS = [
  { id: 'none', nameKey: 'auraNone' as const, requiredGolden: 0, swatch: '#E8D6C3' },
  { id: 'softGlow', nameKey: 'auraSoftGlow' as const, requiredGolden: 2, swatch: '#FFD447' },
  { id: 'starlight', nameKey: 'auraStarlight' as const, requiredGolden: 4, swatch: '#50C8FF' },
  { id: 'heartFloat', nameKey: 'auraHeartFloat' as const, requiredGolden: 6, swatch: '#FF4F83' },
];

export function PauseModal({
  dict,
  onResume,
  onRestartCheckpoint,
  onRestartLevel,
  onSettings,
  onLevelSelect,
  onMainMenu,
}: {
  dict: TranslationDict;
  onResume: () => void;
  onRestartCheckpoint: () => void;
  onRestartLevel: () => void;
  onSettings: () => void;
  onLevelSelect: () => void;
  onMainMenu: () => void;
}) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#182246]/55 safe-area-pad backdrop-blur-[2px]">
      <div className="game-panel w-full max-w-sm max-h-[90dvh] overflow-y-auto p-5 sm:p-6 text-center flex flex-col items-center gap-3">
        <div className="-mt-1 sm:-mt-2">
          <SleepingDuduSvg size={92} />
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[#39231D]">
          {dict.pausedTitle}
        </h2>
        <p className="text-xs font-bold text-[#7A5646] -mt-2">{dict.pausedSubtitle}</p>

        <div className="mt-1 flex w-full flex-col gap-2">
          <button type="button" onClick={onResume} className="game-btn game-btn-primary w-full justify-center py-2.5 text-base">
            <Play className="w-4 h-4 fill-current" />
            <span>{dict.resume}</span>
          </button>
          <button type="button" onClick={onRestartCheckpoint} className="game-btn game-btn-soft w-full justify-center py-2 text-sm">
            <RotateCcw className="w-4 h-4" />
            <span>{dict.restartCheckpoint}</span>
          </button>
          <button type="button" onClick={onRestartLevel} className="game-btn game-btn-soft w-full justify-center py-2 text-sm">
            <RotateCcw className="w-4 h-4" />
            <span>{dict.restartLevel}</span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onSettings} className="game-btn game-btn-soft justify-center py-2 text-sm">
              <Settings className="w-4 h-4" />
              <span>{dict.settings}</span>
            </button>
            <button type="button" onClick={onLevelSelect} className="game-btn game-btn-soft justify-center py-2 text-sm">
              <Map className="w-4 h-4" />
              <span>{dict.levelSelect}</span>
            </button>
          </div>
          <button type="button" onClick={onMainMenu} className="game-btn game-btn-secondary w-full justify-center py-2 text-sm">
            <Home className="w-4 h-4" />
            <span>{dict.mainMenu}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function SettingsModal({
  dict,
  settings,
  onChange,
  onFullscreen,
  onRequestReset,
  onClose,
}: {
  dict: TranslationDict;
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onFullscreen: () => void;
  onRequestReset: () => void;
  onClose: () => void;
}) {
  const toggleBtn = (active: boolean) =>
    `min-h-[38px] px-4 py-1.5 rounded-full border-2 border-[#39231D] font-display text-xs font-bold cursor-pointer transition ${
      active ? 'bg-[#32B77A] text-white' : 'bg-[#FFF3DC] text-[#57352A]'
    }`;

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#182246]/60 safe-area-pad backdrop-blur-[2px]">
      <div className="game-panel w-full max-w-lg max-h-[90dvh] overflow-y-auto p-4 sm:p-6">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-2xl font-extrabold text-[#39231D]">
            {dict.settings}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.close}
            className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#39231D] bg-[#FFF3DC] text-[#39231D] hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3.5 text-sm font-bold text-[#39231D]">
          {/* Language */}
          <div className="flex items-center justify-between gap-2">
            <span>{dict.language}</span>
            <div className="flex gap-2">
              {(['en', 'sq'] as LanguageCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChange({ ...settings, language: code })}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-full border-2 border-[#39231D] font-display text-xs font-bold cursor-pointer ${
                    settings.language === code ? 'bg-[#FF4F83] text-white' : 'bg-[#FFF3DC] text-[#39231D]'
                  }`}
                >
                  {code === 'en' ? 'English' : 'Shqip'}
                </button>
              ))}
            </div>
          </div>

          {/* Audio Sliders */}
          <label className="block">
            <div className="flex justify-between mb-1">
              <span>{dict.masterVolume}</span>
              <span className="tabular-nums">{Math.round(settings.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) => onChange({ ...settings, masterVolume: parseFloat(e.target.value) })}
              className="w-full accent-[#FF4F83]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between mb-1">
              <span>{dict.musicVolume}</span>
              <span className="tabular-nums">{Math.round(settings.musicVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) => onChange({ ...settings, musicVolume: parseFloat(e.target.value) })}
              className="w-full accent-[#FF4F83]"
            />
          </label>

          <label className="block">
            <div className="flex justify-between mb-1">
              <span>{dict.sfxVolume}</span>
              <span className="tabular-nums">{Math.round(settings.sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) => onChange({ ...settings, sfxVolume: parseFloat(e.target.value) })}
              className="w-full accent-[#FF4F83]"
            />
          </label>

          {/* Toggles */}
          <div className="flex items-center justify-between">
            <span>{dict.masterMute}</span>
            <button
              type="button"
              onClick={() => onChange({ ...settings, muted: !settings.muted })}
              className={toggleBtn(settings.muted)}
            >
              {settings.muted ? dict.onLabel : dict.offLabel}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span>{dict.bubuMessages}</span>
            <button
              type="button"
              onClick={() =>
                onChange({ ...settings, bubuMessagesEnabled: !settings.bubuMessagesEnabled })
              }
              className={toggleBtn(settings.bubuMessagesEnabled)}
            >
              {settings.bubuMessagesEnabled ? dict.onLabel : dict.offLabel}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span>{dict.reducedMotion}</span>
            <button
              type="button"
              onClick={() => onChange({ ...settings, reducedMotion: !settings.reducedMotion })}
              className={toggleBtn(settings.reducedMotion)}
            >
              {settings.reducedMotion ? dict.onLabel : dict.offLabel}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <span>{dict.cameraShake}</span>
            <button
              type="button"
              onClick={() => onChange({ ...settings, cameraShake: !settings.cameraShake })}
              className={toggleBtn(settings.cameraShake)}
            >
              {settings.cameraShake ? dict.onLabel : dict.offLabel}
            </button>
          </div>

          {/* Quality */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{dict.visualQuality}</span>
            <div className="flex gap-1.5">
              {(['high', 'medium', 'low'] as VisualQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onChange({ ...settings, visualQuality: q })}
                  className={`min-h-[38px] px-3 py-1 rounded-full border-2 border-[#39231D] text-xs font-bold cursor-pointer ${
                    settings.visualQuality === q ? 'bg-[#FFD447] text-[#39231D]' : 'bg-[#FFF3DC] text-[#57352A]'
                  }`}
                >
                  {q === 'high' ? dict.qualityHigh : q === 'medium' ? dict.qualityMedium : dict.qualityLow}
                </button>
              ))}
            </div>
          </div>

          {/* Touch Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{dict.touchControls}</span>
            <div className="flex gap-1.5">
              {(['auto', 'always', 'off'] as TouchControlMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChange({ ...settings, touchControls: mode })}
                  className={`min-h-[38px] px-3 py-1 rounded-full border-2 border-[#39231D] text-xs font-bold cursor-pointer ${
                    settings.touchControls === mode ? 'bg-[#FFD447] text-[#39231D]' : 'bg-[#FFF3DC] text-[#57352A]'
                  }`}
                >
                  {mode === 'auto' ? dict.touchAuto : mode === 'always' ? dict.touchAlways : dict.touchOff}
                </button>
              ))}
            </div>
          </div>

          {/* Touch Movement Style */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>{dict.touchStyle}</span>
            <div className="flex gap-1.5">
              {(['buttons', 'joystick'] as TouchStyle[]).map((style) => (
                <button
                  key={style}
                  type="button"
                  data-testid={`touch-style-${style}`}
                  aria-pressed={settings.touchStyle === style}
                  onClick={() => onChange({ ...settings, touchStyle: style })}
                  className={`min-h-[38px] px-3.5 py-1 rounded-full border-2 border-[#39231D] text-xs font-bold cursor-pointer transition ${
                    settings.touchStyle === style ? 'bg-[#FF4F83] text-white' : 'bg-[#FFF3DC] text-[#57352A]'
                  }`}
                >
                  {style === 'buttons' ? dict.touchButtons : dict.touchJoystick}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between pt-2 border-t-2 border-[#39231D]/15 gap-2">
            <button type="button" onClick={onFullscreen} className="game-btn game-btn-soft min-h-[42px] px-4 py-2 text-xs">
              <Maximize2 className="w-4 h-4" />
              <span>{dict.fullscreen}</span>
            </button>
            <button type="button" onClick={onRequestReset} className="game-btn game-btn-secondary min-h-[42px] px-4 py-2 text-xs text-[#C62B50]">
              <Trash2 className="w-4 h-4" />
              <span>{dict.resetProgress}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Scrapbook-style OUR MEMORIES modal (6 collectible memories + harmless golden glow trails) */
export function CollectionModal({
  dict,
  save,
  onEquipAura,
  onClose,
}: {
  dict: TranslationDict;
  save: SaveDataV1;
  onEquipAura: (auraId: string) => void;
  onClose: () => void;
}) {
  const totals = computeProgressTotals(save);
  const collectibleLevels = ALL_LEVELS.filter((lv) => lv.id <= 6);

  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#182246]/62 safe-area-pad backdrop-blur-[2px]">
      <div className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-[28px] border-4 border-[#39231D] bg-[#FFFAF0] p-4 sm:p-6 shadow-[0_10px_0_rgba(57,35,29,0.34)]">
        {/* Decorative scrapbook tape strips */}
        <span aria-hidden="true" className="absolute top-3 left-8 h-4 w-16 -rotate-6 rounded-sm bg-[#FFD447]/65 border border-[#39231D]/20" />
        <span aria-hidden="true" className="absolute top-3 right-14 h-4 w-16 rotate-6 rounded-sm bg-[#FF80AB]/55 border border-[#39231D]/20" />

        <div className="flex items-start justify-between gap-3 mb-4 pt-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#39231D] flex items-center gap-2">
              <BookHeart className="w-7 h-7 text-[#FF4F83]" />
              <span>{dict.memories}</span>
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-[#7A5646]">
              {dict.scrapbookSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.close}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#39231D] bg-[#FFF3DC] text-[#39231D] hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary totals */}
        <div className="grid grid-cols-3 gap-2.5 mb-5">
          <div className="rounded-2xl border-2 border-[#39231D] bg-[#FFEBF1] px-3 py-2 text-center">
            <div className="flex items-center justify-center gap-1 font-display text-lg font-extrabold text-[#39231D] tabular-nums">
              <HeartIconSvg size={18} />
              <span>{totals.heartsCollected}/{totals.heartsTotal}</span>
            </div>
            <span className="text-[11px] font-bold text-[#7A5646]">{dict.totalHeartsLabel}</span>
          </div>
          <div className="rounded-2xl border-2 border-[#39231D] bg-[#FFF5D6] px-3 py-2 text-center">
            <div className="flex items-center justify-center gap-1 font-display text-lg font-extrabold text-[#39231D] tabular-nums">
              <HeartIconSvg size={18} golden />
              <span>{totals.goldenCollected}/{totals.goldenTotal}</span>
            </div>
            <span className="text-[11px] font-bold text-[#7A5646]">{dict.totalGoldenLabel}</span>
          </div>
          <div className="rounded-2xl border-2 border-[#39231D] bg-[#F3EAFF] px-3 py-2 text-center">
            <div className="font-display text-lg font-extrabold text-[#39231D] tabular-nums">
              {totals.memoriesCollected}/{totals.memoriesTotal}
            </div>
            <span className="text-[11px] font-bold text-[#7A5646]">{dict.totalMemoriesLabel}</span>
          </div>
        </div>

        {/* Scrapbook grid of the 6 canonical memory items */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {collectibleLevels.map((lv, idx) => {
            const prog = save.levels[lv.id];
            const found = prog?.memoryCollected ?? false;
            return (
              <div
                key={lv.id}
                className={`relative rounded-2xl border-2 border-[#39231D] p-3 flex items-start gap-3 ${
                  idx % 2 === 0 ? '-rotate-[0.6deg]' : 'rotate-[0.6deg]'
                } ${found ? 'bg-[#FFF3DC] shadow-[0_3px_0_rgba(57,35,29,0.2)]' : 'bg-[#EFE8DF] opacity-75'}`}
              >
                <div className={`shrink-0 rounded-xl border-2 border-[#39231D]/30 bg-white p-1.5 ${found ? '' : 'grayscale opacity-50'}`}>
                  {found ? <MemoryIconSvg item={lv.memoryItem} size={40} /> : <Lock className="w-8 h-8 text-[#7A5646] m-1" />}
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF4F83]">
                    {lv.id}. {dict[lv.titleKey as 'level1Title']}
                  </span>
                  <h3 className="font-display text-base font-bold text-[#39231D]">
                    {found ? dict[lv.memoryTitleKey as 'memPhotoTitle'] : dict.notFound}
                  </h3>
                  <p className="text-xs font-semibold text-[#6D4B3C] leading-snug">
                    {found ? dict[lv.memoryNoteKey as 'memPhotoNote'] : dict.locked}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Optional subtle golden glow trails (keeps Dudu & Bubu completely outfit-free!) */}
        <div className="rounded-2xl border-2 border-[#39231D]/25 bg-[#FFF3DC]/70 p-3">
          <p className="font-display text-sm font-bold text-[#39231D] mb-2 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FFB51B]" />
            <span>{dict.auraStyle}</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {AURA_REWARDS.map((aura) => {
              const unlocked = totals.goldenCollected >= aura.requiredGolden;
              const active = save.settings.equippedAura === aura.id;
              return (
                <button
                  key={aura.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => onEquipAura(aura.id)}
                  className={`rounded-xl border-2 border-[#39231D] px-2.5 py-2 text-center text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#FFD447] text-[#39231D]'
                      : unlocked
                        ? 'bg-white text-[#39231D] hover:bg-[#FFF8E6]'
                        : 'bg-[#E3DDD5] text-[#7A5646] cursor-not-allowed'
                  }`}
                >
                  <span
                    className="mx-auto mb-1 block h-3.5 w-3.5 rounded-full border border-[#39231D]"
                    style={{ backgroundColor: aura.swatch }}
                  />
                  <span className="block truncate">{dict[aura.nameKey]}</span>
                  <span className="block text-[10px] opacity-80 mt-0.5">
                    {active ? (
                      <span className="inline-flex items-center gap-0.5"><Check className="w-3 h-3" /> {dict.equipped}</span>
                    ) : unlocked ? (
                      dict.equip
                    ) : (
                      `${dict.unlockWithGolden} ${aura.requiredGolden}`
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LevelCompleteModal({
  dict,
  summary,
  onNext,
  onReplay,
  onMap,
}: {
  dict: TranslationDict;
  summary: LevelCompleteSnapshot;
  onNext: () => void;
  onReplay: () => void;
  onMap: () => void;
}) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-[#182246]/55 safe-area-pad backdrop-blur-[2px]">
      <div className="game-panel w-full max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6 text-center">
        <div className="mx-auto mb-1 inline-flex items-center justify-center">
          <AnimatedSprite sheet="Dudu" frames={[14, 0, 14]} fps={3.2} size={74} />
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[#39231D]">
          {dict.levelCompleteTitle}
        </h2>
        <p className="font-display text-base font-bold text-[#FF4F83] mt-0.5">
          “{summary.endDialogue}”
        </p>

        <div className="grid grid-cols-2 gap-2.5 my-4 text-left">
          <div className="rounded-2xl border-2 border-[#39231D] bg-[#FFF3DC] p-2.5">
            <span className="text-[11px] font-bold text-[#7A5646]">{dict.timeLabel}</span>
            <p className="font-display text-xl font-extrabold text-[#39231D] tabular-nums">
              {formatTime(summary.completionTimeSec)}
              {summary.isNewBest && (
                <span className="ml-1.5 text-[10px] rounded-full bg-[#FFD447] px-2 py-0.5 align-middle">
                  {dict.newBest}
                </span>
              )}
            </p>
          </div>
          <div className="rounded-2xl border-2 border-[#39231D] bg-[#FFF3DC] p-2.5">
            <span className="text-[11px] font-bold text-[#7A5646]">{dict.deathsLabel}</span>
            <p className="font-display text-xl font-extrabold text-[#39231D] tabular-nums">
              {summary.deathsInLevel}
            </p>
          </div>
          {summary.hasCollectibles && (
            <>
              <div className="rounded-2xl border-2 border-[#39231D] bg-[#FFEBF1] p-2.5">
                <span className="text-[11px] font-bold text-[#7A5646]">{dict.heartsLabel}</span>
                <p className="font-display text-xl font-extrabold text-[#39231D] tabular-nums">
                  {formatCount2(summary.heartsCollected)} / {formatCount2(summary.heartsTotal)}
                </p>
              </div>
              <div className="rounded-2xl border-2 border-[#39231D] bg-[#FFF5D6] p-2.5">
                <span className="text-[11px] font-bold text-[#7A5646]">{dict.goldenHeartLabel}</span>
                <p className="font-display text-base font-extrabold text-[#39231D]">
                  {summary.goldenCollected ? dict.collected : dict.notFound}
                </p>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {summary.hasNextLevel && (
            <button type="button" onClick={onNext} className="game-btn game-btn-primary w-full justify-center py-3 text-lg">
              <Play className="w-5 h-5 fill-current" />
              <span>{dict.nextLevel}</span>
            </button>
          )}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={onReplay} className="game-btn game-btn-soft justify-center py-2 text-sm">
              <RotateCcw className="w-4 h-4" />
              <span>{dict.playAgain}</span>
            </button>
            <button type="button" onClick={onMap} className="game-btn game-btn-secondary justify-center py-2 text-sm">
              <Map className="w-4 h-4" />
              <span>{dict.levelSelect}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EndingOverlay({
  dict,
  hud,
  onViewStatistics,
  onPerfectEnding,
  onWatchAgain,
  onMemories,
  onPlayAgain,
  onMainMenu,
}: {
  dict: TranslationDict;
  hud: HudSnapshot;
  onViewStatistics: () => void;
  onPerfectEnding: () => void;
  onWatchAgain: () => void;
  onMemories: () => void;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between safe-area-pad sm:p-8">
      <div className="mt-2 sm:mt-4 max-w-xl rounded-3xl border-3 border-[#39231D] bg-[#FFF3DC]/95 px-5 py-3 sm:px-6 sm:py-4 text-center shadow-[0_6px_0_rgba(57,35,29,0.28)]">
        <p className={`font-display font-extrabold text-[#39231D] ${hud.endingFinalVisible ? 'text-2xl sm:text-3xl text-[#FF4F83]' : 'text-xl sm:text-2xl'}`}>
          {hud.endingText || '...'}
        </p>
      </div>

      {hud.endingControlsVisible && (
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2.5 max-w-2xl">
          {hud.perfectEndingUnlocked && (
            <button type="button" onClick={onPerfectEnding} className="game-btn bg-[#FFD447] text-[#39231D] border-3 border-[#39231D] px-5 py-2.5 text-sm shadow-[0_4px_0_#39231D]">
              <HeartIconSvg size={18} golden />
              <span>{dict.perfectEndingBadge}</span>
            </button>
          )}
          <button type="button" onClick={onViewStatistics} className="game-btn game-btn-primary px-5 py-2.5 text-sm">
            <BarChart3 className="w-4 h-4" />
            <span>{dict.statsView}</span>
          </button>
          <button type="button" onClick={onWatchAgain} className="game-btn game-btn-soft px-4 py-2 text-sm">
            <span>{dict.watchAgain}</span>
          </button>
          <button type="button" onClick={onMemories} className="game-btn game-btn-soft px-4 py-2 text-sm">
            <span>{dict.memories}</span>
          </button>
          <button type="button" onClick={onPlayAgain} className="game-btn game-btn-secondary px-4 py-2 text-sm">
            <span>{dict.playAgain}</span>
          </button>
          <button type="button" onClick={onMainMenu} className="game-btn game-btn-secondary px-4 py-2 text-sm">
            <span>{dict.mainMenu}</span>
          </button>
        </div>
      )}
    </div>
  );
}

/** Special 100% completion secret ending overlay (120 hearts + 6 golden hearts + 6 memories) */
export function PerfectEndingOverlay({
  dict,
  hud,
  onContinue,
}: {
  dict: TranslationDict;
  hud: HudSnapshot;
  onContinue: () => void;
}) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-20 flex flex-col items-center justify-between safe-area-pad sm:p-10">
      <div className="flex items-center gap-2 rounded-full border-3 border-[#39231D] bg-[#FFD447] px-4 py-1.5 shadow-[0_4px_0_#39231D]">
        <HeartIconSvg size={20} golden />
        <span className="font-display text-sm font-extrabold text-[#39231D] uppercase tracking-wider">
          {dict.perfectEndingBadge}
        </span>
      </div>

      <div className="max-w-lg rounded-3xl border-3 border-[#39231D] bg-[#FFF3DC]/95 px-7 py-5 text-center shadow-[0_6px_0_rgba(57,35,29,0.3)] mb-auto mt-10">
        <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#39231D]">
          “{hud.perfectEndingText}”
        </p>
      </div>

      <button type="button" onClick={onContinue} className="game-btn game-btn-primary px-7 py-3 text-base mb-4">
        <span>{dict.statsView}</span>
      </button>
    </div>
  );
}

/** Real Journey Statistics Summary (`YOUR JOURNEY FOR LOVE`) with count-up, Skip, and exact emotional reveal */
export function StatisticsModal({
  dict,
  stats,
  onWatchEnding,
  onMemories,
  onPlayAgain,
  onMainMenu,
}: {
  dict: TranslationDict;
  stats: JourneyStats;
  onWatchEnding: () => void;
  onMemories: () => void;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}) {
  const [phase, setPhase] = useState<'counting' | 'zero' | 'reveal'>('counting');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (phase !== 'counting') return;
    let frame = 0;
    const start = performance.now();
    const duration = 2200;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setProgress(p);
      if (p < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setPhase('zero');
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'zero') return;
    const timer = window.setTimeout(() => setPhase('reveal'), 2000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  const lerpInt = (val: number) => Math.round(val * progress);
  const meters = Math.round(stats.distanceTraveledPx / 32);

  const getLevelName = (id: number | null): string => {
    if (!id) return dict.statsNoneYet;
    const lv = ALL_LEVELS.find((l) => l.id === id);
    return lv ? `${id}. ${dict[lv.titleKey as 'level1Title']}` : dict.statsNoneYet;
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-30 flex flex-col items-center justify-start safe-area-pad sm:p-6 overflow-y-auto bg-[#0D1736]/48">
      <div className="w-full max-w-3xl rounded-[28px] border-4 border-[#39231D] bg-[#FFF3DC]/96 p-4 sm:p-6 shadow-[0_8px_0_rgba(57,35,29,0.38)] my-auto">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            {phase === 'reveal' ? (
              <AnimatedSprite sheet="Together" frames={[4, 5, 6, 7, 6, 5, 8, 9, 10, 11]} fps={3} size={64} />
            ) : (
              <AnimatedSprite sheet="Together" frames={[0, 1, 2, 3]} fps={3} size={64} />
            )}
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#39231D] leading-none">
                {dict.statsTitle}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-[#FF4F83] mt-0.5">
                {dict.statsSubtitle}
              </p>
            </div>
          </div>

          {phase !== 'reveal' && (
            <button
              type="button"
              onClick={() => {
                setProgress(1);
                setPhase('reveal');
              }}
              className="game-btn game-btn-soft px-3.5 py-1.5 text-xs"
            >
              {dict.skip}
            </button>
          )}
        </div>

        {/* Real Stat Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-left">
          <StatTile label={dict.statsHearts} value={`${lerpInt(stats.heartsCollected)} / 120`} />
          <StatTile label={dict.statsGolden} value={`${lerpInt(stats.goldenHeartsCollected)} / 6`} />
          <StatTile label={dict.statsMemories} value={`${lerpInt(stats.memoriesCollected)} / 6`} />
          <StatTile label={dict.statsWorlds} value={`${lerpInt(stats.worldsCrossed)} / 7`} />
          <StatTile label={dict.statsDeaths} value={`${lerpInt(stats.totalDeaths)}`} />
          <StatTile label={dict.statsBubuMessages} value={`${lerpInt(stats.bubuMessagesReceived)}`} />
          <StatTile label={dict.statsJumps} value={`${lerpInt(stats.totalJumps)}`} />
          <StatTile label={dict.statsDoubleJumps} value={`${lerpInt(stats.totalDoubleJumps)}`} />
          <StatTile label={dict.statsDistance} value={`${lerpInt(meters)} ${dict.statsMeters}`} />
          <StatTile label={dict.statsPlaytime} value={formatTime(stats.activeGameplaySec * progress)} />
          <StatTile label={dict.statsMostChallenging} value={getLevelName(stats.mostChallengingLevelId)} small />
          <StatTile label={dict.statsBestLevel} value={getLevelName(stats.bestLevelId)} small />
        </div>

        {/* Emotional Closing Reveal with real Together reaction */}
        <div className="mt-4 rounded-2xl border-3 border-[#39231D] bg-[#FFEBF1] p-4 text-center min-h-[112px] flex flex-col items-center justify-center gap-1">
          <div className="flex items-center justify-center gap-3 mb-0.5">
            <SpriteFrame sheet="Dudu" frame={phase === 'reveal' ? 14 : 13} size={46} />
            <AnimatedSprite
              sheet="Together"
              frames={phase === 'reveal' ? [4, 5, 6, 7, 6, 5, 8, 9, 10, 11] : [8, 9, 10, 11, 10, 9]}
              fps={phase === 'reveal' ? 3 : 2}
              size={62}
            />
            <SpriteFrame sheet="Bubu" frame={phase === 'reveal' ? 14 : 12} size={46} flipX />
          </div>
          <p className="font-display text-lg sm:text-xl font-extrabold text-[#39231D]">
            {dict.statsZeroLabel}:{' '}
            <span className="text-[#FF4F83] text-2xl sm:text-3xl align-middle">0</span>
          </p>
          {phase === 'reveal' && (
            <p className="mt-0.5 font-display text-xl sm:text-2xl font-extrabold text-[#FF4F83] animate-pop-in">
              {dict.statsZeroReveal}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button type="button" onClick={onWatchEnding} className="game-btn game-btn-primary px-4 py-2 text-sm">
            {dict.statsWatchEnding}
          </button>
          <button type="button" onClick={onMemories} className="game-btn game-btn-soft px-4 py-2 text-sm">
            {dict.memories}
          </button>
          <button type="button" onClick={onPlayAgain} className="game-btn game-btn-secondary px-4 py-2 text-sm">
            {dict.playAgain}
          </button>
          <button type="button" onClick={onMainMenu} className="game-btn game-btn-secondary px-4 py-2 text-sm">
            {dict.mainMenu}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatTile({ label, value, small = false }: { label: string; value: string; small?: boolean }) {
  return (
    <div className="rounded-2xl border-2 border-[#39231D]/80 bg-white/90 px-3 py-2">
      <span className="block text-[10px] sm:text-[11px] font-bold text-[#7A5646] uppercase tracking-wide">
        {label}
      </span>
      <span className={`block font-display font-extrabold text-[#39231D] tabular-nums truncate ${small ? 'text-sm sm:text-base mt-0.5' : 'text-lg sm:text-xl'}`}>
        {value}
      </span>
    </div>
  );
}

export function CreditsModal({
  dict,
  onClose,
}: {
  dict: TranslationDict;
  onClose: () => void;
}) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#0D1736]/62 safe-area-pad backdrop-blur-[2px]">
      <div className="game-panel w-full max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6 text-center space-y-3">
        <div className="flex items-center justify-center gap-2">
          <AnimatedSprite sheet="Together" frames={[8, 9, 10, 11, 10, 9]} fps={2} size={94} />
          <HeartIconSvg size={24} />
        </div>
        <h2 className="font-display text-3xl font-extrabold text-[#39231D]">
          {dict.creditsTitle}
        </h2>
        <p className="font-display text-base font-bold text-[#FF4F83]">{dict.creditsCreated}</p>
        <p className="text-sm font-semibold text-[#57352A]">{dict.creditsArt}</p>
        <p className="text-sm font-semibold text-[#57352A]">{dict.creditsAudio}</p>
        <p className="text-sm italic font-bold text-[#7A5646] pt-2">{dict.creditsDedicated}</p>
        <button type="button" onClick={onClose} className="game-btn game-btn-primary w-full justify-center py-2.5 mt-2">
          <span>{dict.back}</span>
        </button>
      </div>
    </div>
  );
}

export function ConfirmModal({
  title,
  body,
  confirmLabel,
  cancelLabel,
  danger = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#182246]/65 safe-area-pad">
      <div className="game-panel w-full max-w-sm max-h-[90dvh] overflow-y-auto p-5 sm:p-6 text-center space-y-3">
        <h3 className="font-display text-2xl font-extrabold text-[#39231D]">{title}</h3>
        <p className="text-sm font-semibold text-[#6D4B3C]">{body}</p>
        <div className="flex gap-2.5 pt-2">
          <button type="button" onClick={onCancel} className="game-btn game-btn-soft flex-1 justify-center py-2.5">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`game-btn flex-1 justify-center py-2.5 ${danger ? 'bg-[#FF315F] text-white border-3 border-[#39231D] shadow-[0_4px_0_#39231D]' : 'game-btn-primary'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function RotatePrompt({
  dict,
  onDismiss,
}: {
  dict: TranslationDict;
  onDismiss: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1736]/85 p-6 text-center">
      <div className="game-panel max-w-xs p-6 space-y-3">
        <div className="mx-auto inline-flex justify-center">
          <AnimatedSprite sheet="Dudu" frames={[0, 3]} fps={2} size={64} />
        </div>
        <h3 className="font-display text-xl font-extrabold text-[#39231D]">{dict.rotateTitle}</h3>
        <p className="text-sm font-semibold text-[#6D4B3C]">{dict.rotateBody}</p>
        <button type="button" onClick={onDismiss} className="game-btn game-btn-primary w-full justify-center py-2.5">
          {dict.continueAnyway}
        </button>
      </div>
    </div>
  );
}
