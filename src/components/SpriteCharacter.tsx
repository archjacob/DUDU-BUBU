import { useEffect, useState } from 'react';
import {
  SPRITE_ASSET_BASE,
  SPRITE_CHARACTER_CONFIG,
  type CharacterSheetKey,
} from '../game/characters/CharacterConfig';

interface SpriteFrameProps {
  sheet: CharacterSheetKey;
  frame: number;
  size: number;
  /** Optional non-destructive sub-crop within the 320x320 frame (e.g. head portrait) */
  crop?: { x: number; y: number; w: number; h: number };
  flipX?: boolean;
  className?: string;
  alt?: string;
}

/**
 * Displays a single frame (0..15) from one of the authoritative 1280x1280 sprite sheets
 * without copying textures or redrawing characters. Uses overflow-hidden clipped <img>
 * so it shares the browser-cached PNG seamlessly with the Canvas2D game engine.
 */
export function SpriteFrame({
  sheet,
  frame,
  size,
  crop,
  flipX = false,
  className = '',
  alt = '',
}: SpriteFrameProps) {
  const safeFrame = Math.max(0, Math.min(SPRITE_CHARACTER_CONFIG.totalFrames - 1, Math.floor(frame)));
  const col = safeFrame % SPRITE_CHARACTER_CONFIG.columns;
  const row = Math.floor(safeFrame / SPRITE_CHARACTER_CONFIG.columns);

  const cx = crop?.x ?? 0;
  const cy = crop?.y ?? 0;
  const cw = crop?.w ?? SPRITE_CHARACTER_CONFIG.frameWidth;
  const ch = crop?.h ?? SPRITE_CHARACTER_CONFIG.frameHeight;

  const scale = size / Math.max(cw, ch);
  const viewW = cw * scale;
  const viewH = ch * scale;
  const sheetW = 1280 * scale;
  const sheetH = 1280 * scale;
  const offsetX = -(col * 320 + cx) * scale;
  const offsetY = -(row * 320 + cy) * scale;

  return (
    <span
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className={`relative inline-block overflow-hidden select-none pointer-events-none shrink-0 ${className}`}
      style={{
        width: `${viewW}px`,
        height: `${viewH}px`,
        transform: flipX ? 'scaleX(-1)' : undefined,
      }}
    >
      <img
        src={`${SPRITE_ASSET_BASE}${sheet}.png`}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          left: `${offsetX}px`,
          top: `${offsetY}px`,
          width: `${sheetW}px`,
          height: `${sheetH}px`,
          maxWidth: 'none',
          maxHeight: 'none',
          imageRendering: 'auto',
        }}
      />
    </span>
  );
}

interface AnimatedSpriteProps {
  sheet: CharacterSheetKey;
  frames: number[];
  fps: number;
  size: number;
  crop?: { x: number; y: number; w: number; h: number };
  flipX?: boolean;
  loop?: boolean;
  className?: string;
}

/** Lightweight animated UI sprite (used in Loading screen, World Map, Bubu Messages, and Statistics) */
export function AnimatedSprite({
  sheet,
  frames,
  fps,
  size,
  crop,
  flipX = false,
  loop = true,
  className = '',
}: AnimatedSpriteProps) {
  const [idx, setIdx] = useState(0);
  const frameListKey = frames.join(',');

  useEffect(() => {
    setIdx(0);
  }, [sheet, frameListKey]);

  useEffect(() => {
    if (frames.length <= 1 || fps <= 0) return;
    const intervalMs = Math.max(60, Math.round(1000 / fps));
    const timer = window.setInterval(() => {
      setIdx((prev) => {
        if (prev + 1 < frames.length) return prev + 1;
        return loop ? 0 : prev;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [frames.length, fps, loop, frameListKey]);

  const currentFrame = frames[idx] ?? frames[0] ?? 0;
  return (
    <SpriteFrame
      sheet={sheet}
      frame={currentFrame}
      size={size}
      crop={crop}
      flipX={flipX}
      className={className}
    />
  );
}
