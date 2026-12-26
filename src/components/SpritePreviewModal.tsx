import { useEffect, useState } from 'react';
import { X, Play, Pause, RotateCcw, ChevronLeft, ChevronRight, FlipHorizontal2 } from 'lucide-react';
import { characterAssets } from '../game/characters/CharacterAssets';
import {
  SPRITE_CHARACTER_CONFIG,
  type CharacterSheetKey,
} from '../game/characters/CharacterConfig';
import { SpriteFrame } from './SpriteCharacter';

interface SpritePreviewModalProps {
  onClose: () => void;
}

type PreviewBg = 'checker' | 'light' | 'dark';

export function SpritePreviewModal({ onClose }: SpritePreviewModalProps) {
  const [sheet, setSheet] = useState<CharacterSheetKey>('Dudu');
  const [selectedClipKey, setSelectedClipKey] = useState<string>('Dudu.idle');
  const [manualMode, setManualMode] = useState(false);
  const [frameIndex, setFrameIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [fpsOverride, setFpsOverride] = useState<number>(6);
  const [scale, setScale] = useState<number>(0.72);
  const [flipX, setFlipX] = useState(false);
  const [showBaseline, setShowBaseline] = useState(true);
  const [showHitbox, setShowHitbox] = useState(false);
  const [bg, setBg] = useState<PreviewBg>('checker');
  const [gameplaySize, setGameplaySize] = useState(false);

  const clips = characterAssets.getClipsForSheet(sheet);
  const activeClip = characterAssets.getClip(selectedClipKey) ?? clips[0] ?? null;

  useEffect(() => {
    if (clips.length > 0 && !clips.some((c) => c.key === selectedClipKey)) {
      setSelectedClipKey(clips[0].key);
      setFpsOverride(clips[0].fps);
      setFrameIndex(clips[0].frames[0] ?? 0);
    }
  }, [sheet, clips, selectedClipKey]);

  useEffect(() => {
    if (!playing || manualMode || !activeClip || activeClip.frames.length <= 1) return;
    let cursor = Math.max(0, activeClip.frames.indexOf(frameIndex));
    const timer = window.setInterval(() => {
      cursor = (cursor + 1) % activeClip.frames.length;
      setFrameIndex(activeClip.frames[cursor]);
    }, Math.max(40, Math.round(1000 / Math.max(1, fpsOverride))));
    return () => window.clearInterval(timer);
  }, [playing, manualMode, activeClip, fpsOverride, frameIndex]);

  const effectiveScale = gameplaySize
    ? sheet === 'Dudu'
      ? SPRITE_CHARACTER_CONFIG.dudu.gameplayScale
      : sheet === 'Bubu'
        ? SPRITE_CHARACTER_CONFIG.bubu.gameplayScale
        : SPRITE_CHARACTER_CONFIG.together.reunionScale
    : scale;

  const displayPx = Math.round(320 * effectiveScale);
  const baselinePx = Math.round((308 / 320) * displayPx);
  const hitW = Math.round(
    SPRITE_CHARACTER_CONFIG.colliderWidth *
      (effectiveScale / SPRITE_CHARACTER_CONFIG.dudu.gameplayScale)
  );
  const hitH = Math.round(
    SPRITE_CHARACTER_CONFIG.colliderHeight *
      (effectiveScale / SPRITE_CHARACTER_CONFIG.dudu.gameplayScale)
  );

  const bgClass =
    bg === 'light'
      ? 'bg-[#FFF8F0]'
      : bg === 'dark'
        ? 'bg-[#121D3D]'
        : 'bg-[repeating-conic-gradient(#d8d2cb_0%_25%,#f4efe9_0%_50%)] bg-[length:20px_20px]';

  const frameName = characterAssets.getFrameName(sheet, frameIndex);

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#0D1736]/70 safe-area-pad sm:p-5">
      <div className="w-full max-w-4xl rounded-[24px] border-4 border-[#39231D] bg-[#FFF3DC] p-4 sm:p-5 shadow-[0_10px_0_rgba(57,35,29,0.45)] max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-display text-xl font-extrabold text-[#39231D]">
              Sprite Preview (Dev · F8)
            </h2>
            <p className="text-xs font-bold text-[#7A5646]">
              Sheets: {characterAssets.getSheet(sheet)?.width ?? 0}×
              {characterAssets.getSheet(sheet)?.height ?? 0} · Clips registered:{' '}
              {characterAssets.getRegisteredClipCount()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="game-btn game-btn-secondary px-3 py-1.5 text-xs"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-4">
          {/* Preview Viewport */}
          <div
            className={`relative flex items-center justify-center min-h-[300px] rounded-2xl border-3 border-[#39231D] overflow-hidden ${bgClass}`}
          >
            <div className="relative" style={{ width: displayPx, height: displayPx }}>
              <SpriteFrame
                sheet={sheet}
                frame={frameIndex}
                size={displayPx}
                flipX={flipX}
              />

              {showBaseline && (
                <div
                  className="pointer-events-none absolute left-0 right-0 border-t-2 border-dashed border-[#FF4F83]"
                  style={{ top: baselinePx }}
                />
              )}

              {showHitbox && (
                <div
                  className="pointer-events-none absolute border-2 border-[#32B77A] bg-[#32B77A]/15"
                  style={{
                    width: hitW,
                    height: hitH,
                    left: Math.round((displayPx - hitW) / 2),
                    top: baselinePx - hitH,
                  }}
                />
              )}
            </div>

            <div className="absolute top-2 left-2 rounded-full border-2 border-[#39231D] bg-[#FFF3DC]/95 px-2.5 py-0.5 font-display text-xs font-bold text-[#39231D]">
              {sheet} · f{String(frameIndex).padStart(2, '0')} ({frameName})
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-3 text-xs font-bold text-[#39231D]">
            {/* Sheet Selector */}
            <div className="flex gap-1.5">
              {(['Dudu', 'Bubu', 'Together'] as CharacterSheetKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setSheet(k);
                    setManualMode(false);
                    setPlaying(true);
                  }}
                  className={`flex-1 rounded-xl border-2 border-[#39231D] py-1.5 font-display font-bold cursor-pointer ${
                    sheet === k ? 'bg-[#FF4F83] text-white' : 'bg-white'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Animation Selector */}
            <label className="flex flex-col gap-1">
              <span>Animation Clip</span>
              <select
                value={selectedClipKey}
                onChange={(e) => {
                  const key = e.target.value;
                  setSelectedClipKey(key);
                  const clip = characterAssets.getClip(key);
                  if (clip) {
                    setFpsOverride(clip.fps);
                    setFrameIndex(clip.frames[0] ?? 0);
                  }
                  setManualMode(false);
                  setPlaying(true);
                }}
                className="rounded-xl border-2 border-[#39231D] bg-white px-2.5 py-1.5 font-display"
              >
                {clips.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.key} ({c.fps} fps)
                  </option>
                ))}
              </select>
            </label>

            {/* Transport */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setManualMode(true);
                  setPlaying(false);
                  setFrameIndex((prev) => (prev + 15) % 16);
                }}
                className="flex-1 rounded-xl border-2 border-[#39231D] bg-white py-1.5 flex items-center justify-center cursor-pointer"
                title="Previous frame"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualMode(false);
                  setPlaying((p) => !p);
                }}
                className="flex-1 rounded-xl border-2 border-[#39231D] bg-[#FFD447] py-1.5 flex items-center justify-center gap-1 cursor-pointer"
              >
                {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualMode(false);
                  setFrameIndex(activeClip?.frames[0] ?? 0);
                  setPlaying(true);
                }}
                className="flex-1 rounded-xl border-2 border-[#39231D] bg-white py-1.5 flex items-center justify-center cursor-pointer"
                title="Restart"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualMode(true);
                  setPlaying(false);
                  setFrameIndex((prev) => (prev + 1) % 16);
                }}
                className="flex-1 rounded-xl border-2 border-[#39231D] bg-white py-1.5 flex items-center justify-center cursor-pointer"
                title="Next frame"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Sliders */}
            <label className="flex flex-col gap-1">
              <span>FPS: {fpsOverride}</span>
              <input
                type="range"
                min={1}
                max={20}
                value={fpsOverride}
                onChange={(e) => setFpsOverride(Number(e.target.value))}
                className="game-slider"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span>Scale: {effectiveScale.toFixed(2)} ({displayPx}px)</span>
              <input
                type="range"
                min={0.2}
                max={1.0}
                step={0.02}
                disabled={gameplaySize}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="game-slider"
              />
            </label>

            {/* Toggles */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setFlipX((f) => !f)}
                className={`rounded-xl border-2 border-[#39231D] py-1.5 flex items-center justify-center gap-1 cursor-pointer ${flipX ? 'bg-[#FFD447]' : 'bg-white'}`}
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" /> Flip
              </button>
              <button
                type="button"
                onClick={() => setGameplaySize((g) => !g)}
                className={`rounded-xl border-2 border-[#39231D] py-1.5 cursor-pointer ${gameplaySize ? 'bg-[#FFD447]' : 'bg-white'}`}
              >
                Game Size
              </button>
              <button
                type="button"
                onClick={() => setShowBaseline((b) => !b)}
                className={`rounded-xl border-2 border-[#39231D] py-1.5 cursor-pointer ${showBaseline ? 'bg-[#FFD447]' : 'bg-white'}`}
              >
                Baseline
              </button>
              <button
                type="button"
                onClick={() => setShowHitbox((h) => !h)}
                className={`rounded-xl border-2 border-[#39231D] py-1.5 cursor-pointer ${showHitbox ? 'bg-[#FFD447]' : 'bg-white'}`}
              >
                Hitbox
              </button>
            </div>

            {/* Background selector */}
            <div className="flex gap-1.5">
              {(['checker', 'light', 'dark'] as PreviewBg[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBg(b)}
                  className={`flex-1 rounded-xl border-2 border-[#39231D] py-1 capitalize cursor-pointer ${bg === b ? 'bg-[#FF80AB] text-white' : 'bg-white'}`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* All 16 Frames Strip */}
        <div className="mt-4 grid grid-cols-8 gap-1.5">
          {Array.from({ length: 16 }, (_, fi) => (
            <button
              key={fi}
              type="button"
              onClick={() => {
                setManualMode(true);
                setPlaying(false);
                setFrameIndex(fi);
              }}
              className={`flex flex-col items-center rounded-xl border-2 p-1 cursor-pointer transition ${
                frameIndex === fi
                  ? 'border-[#FF4F83] bg-[#FFE8F0] scale-105'
                  : 'border-[#39231D]/30 bg-white hover:border-[#39231D]'
              }`}
            >
              <SpriteFrame sheet={sheet} frame={fi} size={42} />
              <span className="text-[9px] font-bold text-[#39231D] tabular-nums">
                {String(fi).padStart(2, '0')}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
