import type { BubuExpression } from '../config/messageMilestones';
import { SPRITE_CHARACTER_CONFIG } from '../game/characters/CharacterConfig';
import { getBubuPortraitClipForExpression } from '../game/characters/CharacterStates';
import type { MemoryItemKind } from '../game/types/levelTypes';
import { AnimatedSprite, SpriteFrame } from './SpriteCharacter';

/** Authoritative Dudu head portrait cropped non-destructively from /sprites/Dudu.png */
export function BearBadgeSvg({ size = 28 }: { size?: number }) {
  return (
    <SpriteFrame
      sheet="Dudu"
      frame={0}
      size={size}
      crop={SPRITE_CHARACTER_CONFIG.dudu.headCrop}
    />
  );
}

/** Authoritative Bubu head portrait cropped non-destructively from /sprites/Bubu.png */
export function BubuBadgeSvg({ size = 28 }: { size?: number }) {
  return (
    <SpriteFrame
      sheet="Bubu"
      frame={0}
      size={size}
      crop={SPRITE_CHARACTER_CONFIG.bubu.headCrop}
    />
  );
}

/** Animated Bubu portrait powered by authoritative Bubu.png frames for every milestone expression */
export function BubuPortraitSvg({
  expression = 'encourage',
  size = 54,
}: {
  expression?: BubuExpression;
  size?: number;
}) {
  const clip = getBubuPortraitClipForExpression(expression);
  return (
    <AnimatedSprite
      sheet="Bubu"
      frames={clip.frames}
      fps={clip.fps}
      size={size}
      crop={SPRITE_CHARACTER_CONFIG.bubu.headCrop}
    />
  );
}

/** Resting Dudu illustration for Pause Menu using authoritative Dudu.png blink/breathe frames + floating Zs */
export function SleepingDuduSvg({ size = 96 }: { size?: number }) {
  return (
    <div className="relative inline-flex items-end justify-center" style={{ width: size, height: size * 0.92 }}>
      <AnimatedSprite
        sheet="Dudu"
        frames={[2, 2, 13, 2]}
        fps={1.1}
        size={size * 0.88}
      />
      <span className="pointer-events-none absolute top-0 right-1 font-display text-sm font-extrabold text-[#FF4F83] animate-gentle-float">
        z
      </span>
      <span
        className="pointer-events-none absolute -top-2 right-0 font-display text-lg font-extrabold text-[#FFB51B] animate-gentle-float"
        style={{ animationDelay: '0.4s' }}
      >
        Z
      </span>
    </div>
  );
}

export function HeartIconSvg({ size = 24, golden = false }: { size?: number; golden?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={golden ? 'ghGrad' : 'phGrad'} x1="4" y1="4" x2="24" y2="25" gradientUnits="userSpaceOnUse">
          <stop stopColor={golden ? '#FFE97D' : '#FF80AB'} />
          <stop offset="1" stopColor={golden ? '#FF913D' : '#FF4F83'} />
        </linearGradient>
      </defs>
      <path
        d="M14 23.5 C14 23.5 4 17 4 10.2 C4 6.6 6.8 4 10.1 4 C12 4 13.4 5 14 6.4 C14.6 5 16 4 17.9 4 C21.2 4 24 6.6 24 10.2 C24 17 14 23.5 14 23.5 Z"
        fill={`url(#${golden ? 'ghGrad' : 'phGrad'})`}
        stroke="#39231D"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <ellipse cx="9.8" cy="8.8" rx="2.4" ry="1.4" transform="rotate(-25 9.8 8.8)" fill="#FFF8F1" opacity="0.82" />
    </svg>
  );
}

export function MemoryIconSvg({ item, size = 34 }: { item: MemoryItemKind; size?: number }) {
  switch (item) {
    case 'picnicPhoto':
      return (
        <div
          className="relative inline-flex flex-col items-center justify-center rounded border-2 border-[#39231D] bg-[#FFFAF0] p-0.5 shadow-sm"
          style={{ width: size, height: size }}
        >
          <div className="flex w-full flex-1 items-end justify-center rounded-xs bg-gradient-to-b from-[#7AD4FF] to-[#79D943] overflow-hidden">
            <SpriteFrame sheet="Together" frame={8} size={size * 0.72} />
          </div>
        </div>
      );
    case 'strawberry':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <path d="M18 30 C11 26 9 18 11 13 C12.5 9.5 23.5 9.5 25 13 C27 18 25 26 18 30 Z" fill="#FF315F" stroke="#39231D" strokeWidth="2.2" />
          <path d="M18 10 C15 6.5 11 8 11 11.5 C14.5 11 16 12 18 12 C20 12 21.5 11 25 11.5 C25 8 21 6.5 18 10 Z" fill="#32B77A" stroke="#39231D" strokeWidth="1.8" />
          <circle cx="15" cy="17" r="1.2" fill="#FFD447" />
          <circle cx="21" cy="17" r="1.2" fill="#FFD447" />
          <circle cx="18" cy="22" r="1.2" fill="#FFD447" />
        </svg>
      );
    case 'loveLetter':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <rect x="5" y="9" width="26" height="19" rx="3" fill="#FFF3DC" stroke="#39231D" strokeWidth="2.2" />
          <path d="M6 10 L18 20 L30 10" stroke="#39231D" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="18" cy="19.5" r="4" fill="#FF4F83" stroke="#39231D" strokeWidth="1.6" />
          <path d="M16.5 19.3 Q18 17.5 19.5 19.3 Q18 21.3 16.5 19.3 Z" fill="#FFF8F1" />
        </svg>
      );
    case 'snowGlobe':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="16" r="11" fill="#BCEEFF" stroke="#39231D" strokeWidth="2.2" />
          <path d="M9.5 22 Q18 17 26.5 22 L25 25 H11 Z" fill="#FFFFFF" />
          <circle cx="14.5" cy="12" r="1.3" fill="#FFFFFF" />
          <circle cx="22" cy="13.5" r="1.2" fill="#FFFFFF" />
          <circle cx="18" cy="16.5" r="1.4" fill="#FFFFFF" />
          <path d="M18 19 C16 17.5 15 16 16.5 15 C17.5 14.5 18 15.5 18 16 C18 15.5 18.5 14.5 19.5 15 C21 16 20 17.5 18 19 Z" fill="#FF4F83" />
          <rect x="9" y="25" width="18" height="6" rx="2.5" fill="#B96F3D" stroke="#39231D" strokeWidth="2.2" />
        </svg>
      );
    case 'note':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <rect x="7" y="6" width="22" height="24" rx="3" fill="#FFFAF0" stroke="#39231D" strokeWidth="2.2" />
          <line x1="12" y1="13" x2="24" y2="13" stroke="#C8A28B" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="18" x2="24" y2="18" stroke="#C8A28B" strokeWidth="2" strokeLinecap="round" />
          <line x1="12" y1="23" x2="19" y2="23" stroke="#C8A28B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="23.5" cy="24" r="3" fill="#FF4F83" />
        </svg>
      );
    case 'pendant':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <path d="M12 6 C14 14 22 14 24 6" stroke="#FFB51B" strokeWidth="2" fill="none" />
          <path d="M18 28 C18 28 9 22 9 16 C9 12.8 11.6 10.5 14.5 10.5 C16.2 10.5 17.4 11.4 18 12.6 C18.6 11.4 19.8 10.5 21.5 10.5 C24.4 10.5 27 12.8 27 16 C27 22 18 28 18 28 Z" fill="#FF4F83" stroke="#39231D" strokeWidth="2.1" />
          <circle cx="14.5" cy="14.5" r="1.4" fill="#FFF8F1" />
        </svg>
      );
    default:
      return <HeartIconSvg size={size * 0.78} />;
  }
}
