import { useEffect, useRef, useState } from 'react';
import {
  Pause,
  Volume2,
  VolumeX,
  X,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  MessageCircle,
  RotateCcw,
  Zap,
} from 'lucide-react';
import type { HudSnapshot, TouchStyle } from '../game/types/gameTypes';
import type { TranslationDict } from '../locales/en';
import { formatCount2 } from '../game/systems/ProgressionSystem';
import { computeJoystickOutput } from '../game/systems/viewportMath';
import { BearBadgeSvg, BubuBadgeSvg, BubuPortraitSvg, HeartIconSvg } from './GameIcons';

interface GameHUDProps {
  hud: HudSnapshot;
  dict: TranslationDict;
  showTouchControls: boolean;
  touchStyle: TouchStyle;
  onPause: () => void;
  onRestartCheckpoint: () => void;
  onToggleMute: () => void;
  onDismissBubuMessage: () => void;
  onSkipIntro: () => void;
  onTouchMove: (dir: -1 | 1, active: boolean) => void;
  onTouchAxis: (axis: number | null) => void;
  onTouchRun: (active: boolean) => void;
  onTouchJump: (active: boolean) => void;
  onTouchInteract: () => void;
}

const JOYSTICK_RADIUS = 38;

export function GameHUD({
  hud,
  dict,
  showTouchControls,
  touchStyle,
  onPause,
  onRestartCheckpoint,
  onToggleMute,
  onDismissBubuMessage,
  onSkipIntro,
  onTouchMove,
  onTouchAxis,
  onTouchRun,
  onTouchJump,
  onTouchInteract,
}: GameHUDProps) {
  const movePadRef = useRef<HTMLDivElement | null>(null);
  const movePointerIdRef = useRef<number | null>(null);
  const [btnDir, setBtnDir] = useState<-1 | 0 | 1>(0);

  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyPointerIdRef = useRef<number | null>(null);
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const runPointerIdRef = useRef<number | null>(null);
  const [runActive, setRunActive] = useState(false);

  const jumpPointerIdRef = useRef<number | null>(null);
  const [jumpActive, setJumpActive] = useState(false);

  // Release any held touch inputs if touch controls hide, style switches, or component unmounts
  useEffect(() => {
    return () => {
      onTouchMove(-1, false);
      onTouchMove(1, false);
      onTouchAxis(null);
      onTouchRun(false);
      onTouchJump(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    movePointerIdRef.current = null;
    joyPointerIdRef.current = null;
    setBtnDir(0);
    setJoyKnob({ x: 0, y: 0, active: false });
    onTouchMove(-1, false);
    onTouchMove(1, false);
    onTouchAxis(null);
    // Only reset movement inputs when style or visibility changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [touchStyle, showTouchControls]);

  const applyButtonDir = (dir: -1 | 0 | 1) => {
    setBtnDir(dir);
    onTouchMove(-1, dir === -1);
    onTouchMove(1, dir === 1);
  };

  const resolveDirFromPoint = (clientX: number): -1 | 1 => {
    const el = movePadRef.current;
    if (!el) return 1;
    const rect = el.getBoundingClientRect();
    const mid = rect.left + rect.width * 0.5;
    return clientX < mid ? -1 : 1;
  };

  const handleMovePadDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (movePointerIdRef.current !== null && movePointerIdRef.current !== e.pointerId) return;
    movePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore environments without pointer capture
    }
    applyButtonDir(resolveDirFromPoint(e.clientX));
  };

  const handleMovePadMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (movePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    applyButtonDir(resolveDirFromPoint(e.clientX));
  };

  const handleMovePadUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (movePointerIdRef.current !== e.pointerId) return;
    movePointerIdRef.current = null;
    applyButtonDir(0);
  };

  const updateJoystickFromEvent = (clientX: number, clientY: number) => {
    const el = joyBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const out = computeJoystickOutput(clientX - cx, clientY - cy, JOYSTICK_RADIUS, 0.18);
    setJoyKnob({ x: out.knobX, y: out.knobY, active: out.active });
    onTouchAxis(out.axis);
  };

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (joyPointerIdRef.current !== null && joyPointerIdRef.current !== e.pointerId) return;
    joyPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore environments without pointer capture
    }
    updateJoystickFromEvent(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateJoystickFromEvent(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerIdRef.current !== e.pointerId) return;
    joyPointerIdRef.current = null;
    setJoyKnob({ x: 0, y: 0, active: false });
    onTouchAxis(null);
  };

  const handleRunDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    runPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    setRunActive(true);
    onTouchRun(true);
  };

  const handleRunUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (runPointerIdRef.current !== null && runPointerIdRef.current !== e.pointerId) return;
    runPointerIdRef.current = null;
    setRunActive(false);
    onTouchRun(false);
  };

  const handleJumpDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    jumpPointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
    setJumpActive(true);
    onTouchJump(true);
  };

  const handleJumpUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (jumpPointerIdRef.current !== null && jumpPointerIdRef.current !== e.pointerId) return;
    jumpPointerIdRef.current = null;
    setJumpActive(false);
    onTouchJump(false);
  };

  if (hud.screen === 'intro') {
    return (
      <div className="pointer-events-none fixed inset-0 z-20 flex items-end justify-end safe-area-hud">
        <button
          type="button"
          onClick={onSkipIntro}
          className="pointer-events-auto game-btn game-btn-soft min-h-[44px] px-5 py-2.5 text-sm sm:text-base"
        >
          <span>{dict.skip}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between safe-area-hud">
      {/* Top HUD Bar */}
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        {/* Top-Left: Heart Counter + Level Progress Bar */}
        <div className="flex flex-col gap-1.5 min-w-0 sm:flex-row sm:items-center sm:gap-3.5">
          {hud.hasCollectibles ? (
            <div className="inline-flex w-fit items-center gap-1.5 sm:gap-2 rounded-full border-3 border-[#39231D] bg-[#FFF3DC]/95 px-3 py-1 sm:px-3.5 sm:py-1.5 shadow-[0_3px_0_rgba(57,35,29,0.28)]">
              <HeartIconSvg size={20} />
              <span className="font-display text-sm sm:text-lg font-extrabold text-[#39231D] tabular-nums whitespace-nowrap">
                {formatCount2(hud.heartsCollected)} / {formatCount2(hud.heartsTotal)}
              </span>
              {hud.goldenCollected && (
                <span className="ml-0.5 flex items-center" title={dict.goldenHeartLabel}>
                  <HeartIconSvg size={16} golden />
                </span>
              )}
            </div>
          ) : (
            <div className="inline-flex w-fit max-w-[220px] sm:max-w-none items-center gap-1.5 rounded-full border-3 border-[#39231D] bg-[#FFF3DC]/95 px-3 py-1 sm:px-3.5 sm:py-1.5 shadow-[0_3px_0_rgba(57,35,29,0.28)]">
              <HeartIconSvg size={18} />
              <span className="font-display text-[11px] sm:text-sm font-bold text-[#57352A] truncate">
                {dict.reunionQuietNote}
              </span>
            </div>
          )}

          {/* Progress Bar (compact on portrait phones, full width on tablet/desktop) */}
          <div className="flex flex-col gap-0.5 w-[156px] sm:w-auto sm:min-w-[190px] md:min-w-[230px]">
            <div className="relative h-2.5 sm:h-3.5 w-full rounded-full border-2 border-[#39231D] bg-[#FFF3DC]/88 shadow-[0_2px_0_rgba(57,35,29,0.22)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF80AB] to-[#FF4F83] transition-[width] duration-100"
                style={{ width: `${Math.max(4, Math.min(100, hud.progress * 100))}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none transition-[left] duration-100"
                style={{ left: `${Math.max(5, Math.min(95, hud.progress * 100))}%` }}
              >
                <BearBadgeSvg size={22} />
              </div>
              <div className="absolute -right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                {hud.levelId === 7 ? <BubuBadgeSvg size={20} /> : <HeartIconSvg size={17} />}
              </div>
            </div>
            <span className="font-display text-[10px] sm:text-[11px] font-bold text-[#FFF3DC] drop-shadow-[0_1.5px_0_#39231D] tracking-wide px-0.5 truncate">
              {hud.levelId}. {hud.levelTitle}
            </span>
          </div>
        </div>

        {/* Top-Right: Restart Checkpoint, Mute, Pause + Bubu Dynamic Message Bubble */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            {showTouchControls && (
              <button
                type="button"
                onClick={onRestartCheckpoint}
                aria-label={dict.restartCheckpoint}
                title={dict.restartCheckpoint}
                className="flex h-11 w-11 items-center justify-center rounded-2xl border-3 border-[#39231D] bg-[#FFF3DC] text-[#39231D] shadow-[0_3px_0_#39231D] transition hover:bg-[#FFFFFF] active:translate-y-0.5 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={hud.muted ? 'Unmute' : 'Mute'}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border-3 border-[#39231D] bg-[#FFF3DC] text-[#39231D] shadow-[0_3px_0_#39231D] transition hover:bg-[#FFFFFF] active:translate-y-0.5 cursor-pointer"
            >
              {hud.muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label={dict.pausedTitle}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border-3 border-[#39231D] bg-[#FFF3DC] text-[#39231D] shadow-[0_3px_0_#39231D] transition hover:bg-[#FFFFFF] active:translate-y-0.5 cursor-pointer"
            >
              <Pause className="w-5 h-5 fill-current" />
            </button>
          </div>

          {/* Bubu Dynamic Message Speech Bubble */}
          {hud.bubuMessage && (
            <div
              key={hud.bubuMessage.id}
              className="pointer-events-auto flex max-w-[260px] sm:max-w-[300px] items-center gap-2 rounded-3xl border-3 border-[#39231D] bg-[#FFF3DC] px-2.5 py-1.5 sm:px-3 sm:py-2 shadow-[0_5px_0_rgba(57,35,29,0.28)] animate-pop-in"
            >
              <div className="shrink-0 rounded-full border-2 border-[#FF80AB] bg-[#FFE8F0] p-0.5">
                <BubuPortraitSvg expression={hud.bubuMessage.expression} size={40} />
              </div>
              <div className="min-w-0 flex-1">
                <span className="block font-display text-[10px] font-bold uppercase tracking-wider text-[#FF4F83]">
                  Bubu
                </span>
                <p className="font-display text-xs sm:text-sm font-bold leading-snug text-[#39231D]">
                  {hud.bubuMessage.text}
                </p>
              </div>
              <button
                type="button"
                onClick={onDismissBubuMessage}
                aria-label={dict.close}
                className="shrink-0 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-[#7A5646] hover:bg-[#FFE0EB] hover:text-[#39231D] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Center / Mid Feedback Pills */}
      <div className="flex flex-col items-center gap-1.5 sm:gap-2 mb-auto mt-2 sm:mt-3 px-2">
        {hud.dialogueText && (
          <div className="max-w-md rounded-3xl border-3 border-[#39231D] bg-[#FFFAF0]/96 px-4 py-2 sm:px-5 sm:py-2.5 text-center shadow-[0_4px_0_rgba(57,35,29,0.25)]">
            <p className="font-display text-sm sm:text-lg font-bold text-[#39231D]">
              {hud.dialogueText}
            </p>
          </div>
        )}

        {hud.idleBubbleText && !hud.dialogueText && (
          <div className="rounded-3xl border-3 border-[#39231D] bg-[#FFF3DC]/95 px-3.5 py-1.5 shadow-[0_3px_0_rgba(57,35,29,0.25)] animate-pop-in">
            <p className="font-display text-xs sm:text-sm font-bold text-[#B96F3D]">
              Dudu: “{hud.idleBubbleText}”
            </p>
          </div>
        )}

        {hud.tutorialHint && !showTouchControls && (
          <div className="rounded-full border-2 border-[#39231D] bg-[#FFD447]/95 px-4 py-1 text-xs sm:text-sm font-bold text-[#39231D] shadow-[0_3px_0_rgba(57,35,29,0.2)]">
            {hud.tutorialHint}
          </div>
        )}

        {hud.interactPrompt && !showTouchControls && (
          <div className="rounded-full border-2 border-[#39231D] bg-[#FFF3DC]/95 px-3.5 py-1 text-xs sm:text-sm font-bold text-[#39231D]">
            {hud.interactPrompt}
          </div>
        )}
      </div>

      {/* Bottom Touch Controls (multi-touch pointer captured, safe-area padded) */}
      {showTouchControls && (
        <div
          className="pointer-events-none flex items-end justify-between gap-4 pb-1"
          data-testid="touch-controls"
        >
          {/* Left Thumb Zone: Buttons OR Virtual Joystick */}
          <div className="pointer-events-auto touch-control-surface">
            {touchStyle === 'buttons' ? (
              <div
                ref={movePadRef}
                role="group"
                aria-label="Movement controls"
                data-testid="touch-buttons-pad"
                onPointerDown={handleMovePadDown}
                onPointerMove={handleMovePadMove}
                onPointerUp={handleMovePadUp}
                onPointerCancel={handleMovePadUp}
                className="flex items-center gap-3 p-1 touch-control-surface"
              >
                <div
                  role="button"
                  aria-label="Move Left"
                  aria-pressed={btnDir === -1}
                  className={`flex h-15 w-15 sm:h-16 sm:w-16 items-center justify-center rounded-full border-3 border-[#39231D] text-[#39231D] shadow-[0_4px_0_rgba(57,35,29,0.35)] transition-transform duration-100 ${
                    btnDir === -1
                      ? 'bg-[#FFD447] scale-95 translate-y-0.5'
                      : 'bg-[#FFF3DC]/86'
                  }`}
                >
                  <ArrowLeft className="w-7 h-7 pointer-events-none" />
                </div>
                <div
                  role="button"
                  aria-label="Move Right"
                  aria-pressed={btnDir === 1}
                  className={`flex h-15 w-15 sm:h-16 sm:w-16 items-center justify-center rounded-full border-3 border-[#39231D] text-[#39231D] shadow-[0_4px_0_rgba(57,35,29,0.35)] transition-transform duration-100 ${
                    btnDir === 1
                      ? 'bg-[#FFD447] scale-95 translate-y-0.5'
                      : 'bg-[#FFF3DC]/86'
                  }`}
                >
                  <ArrowRight className="w-7 h-7 pointer-events-none" />
                </div>
              </div>
            ) : (
              <div
                ref={joyBaseRef}
                role="application"
                aria-label={dict.touchJoystick}
                data-testid="touch-joystick-pad"
                onPointerDown={handleJoyDown}
                onPointerMove={handleJoyMove}
                onPointerUp={handleJoyUp}
                onPointerCancel={handleJoyUp}
                className="relative flex h-[124px] w-[124px] items-center justify-center rounded-full border-3 border-[#39231D] bg-[#FFF3DC]/55 shadow-[inset_0_3px_8px_rgba(57,35,29,0.22),0_4px_0_rgba(57,35,29,0.28)] touch-control-surface"
              >
                <ArrowLeft className="pointer-events-none absolute left-2.5 w-4 h-4 text-[#39231D]/55" />
                <ArrowRight className="pointer-events-none absolute right-2.5 w-4 h-4 text-[#39231D]/55" />
                <div
                  className={`pointer-events-none flex h-13 w-13 items-center justify-center rounded-full border-3 border-[#39231D] shadow-[0_3px_0_rgba(57,35,29,0.35)] transition-colors duration-100 ${
                    joyKnob.active ? 'bg-[#FFD447]' : 'bg-[#FFF3DC]/92'
                  }`}
                  style={{
                    transform: `translate3d(${joyKnob.x}px, ${joyKnob.y}px, 0)`,
                  }}
                >
                  <span className="h-3.5 w-3.5 rounded-full bg-[#FF4F83]/80" />
                </div>
              </div>
            )}
          </div>

          {/* Right Thumb Zone: Interact (contextual), Run (hold), Jump (primary) */}
          <div className="pointer-events-auto flex items-end gap-2.5 sm:gap-3 touch-control-surface">
            {hud.interactPrompt && (
              <button
                type="button"
                aria-label={dict.interactPrompt}
                onPointerDown={(e) => {
                  e.preventDefault();
                  onTouchInteract();
                }}
                className="flex h-13 w-13 items-center justify-center rounded-full border-3 border-[#39231D] bg-[#FFE49A]/92 text-[#39231D] shadow-[0_4px_0_rgba(57,35,29,0.3)] active:translate-y-0.5 touch-control-surface"
              >
                <MessageCircle className="w-6 h-6" />
              </button>
            )}

            <button
              type="button"
              aria-label={dict.runLabel}
              aria-pressed={runActive}
              data-testid="touch-run-btn"
              onPointerDown={handleRunDown}
              onPointerUp={handleRunUp}
              onPointerCancel={handleRunUp}
              className={`flex flex-col h-14 w-14 sm:h-15 sm:w-15 items-center justify-center rounded-full border-3 border-[#39231D] shadow-[0_4px_0_rgba(57,35,29,0.32)] transition-transform duration-100 touch-control-surface ${
                runActive
                  ? 'bg-[#FFD447] text-[#39231D] scale-95 translate-y-0.5'
                  : 'bg-[#FFF3DC]/86 text-[#39231D]'
              }`}
            >
              <Zap className="w-5 h-5 fill-current pointer-events-none" />
              <span className="font-display text-[10px] font-bold leading-none mt-0.5 pointer-events-none">
                {dict.runLabel}
              </span>
            </button>

            <button
              type="button"
              aria-label={dict.tutJump}
              aria-pressed={jumpActive}
              data-testid="touch-jump-btn"
              onPointerDown={handleJumpDown}
              onPointerUp={handleJumpUp}
              onPointerCancel={handleJumpUp}
              className={`flex h-17 w-17 sm:h-18 sm:w-18 items-center justify-center rounded-full border-3 border-[#39231D] text-white shadow-[0_4px_0_rgba(57,35,29,0.35)] transition-transform duration-100 touch-control-surface ${
                jumpActive
                  ? 'bg-[#e33d71] scale-95 translate-y-0.5'
                  : 'bg-[#FF4F83]/92'
              }`}
            >
              <ArrowUp className="w-8 h-8 pointer-events-none" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
