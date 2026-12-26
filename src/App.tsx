import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngine, type EngineStatsDelta } from './game/GameEngine';
import { getDict, setLanguage } from './game/systems/LocalizationSystem';
import {
  buildJourneySummary,
  COLLECTIBLE_LEVEL_COUNT,
  recordLevelCompletion,
} from './game/systems/ProgressionSystem';
import { clearSave, loadSave, persistSave } from './game/systems/SaveSystem';
import type {
  GameScreen,
  HudSnapshot,
  LevelCompleteSnapshot,
  ModalOverlay,
} from './game/types/gameTypes';
import type { GameSettings, SaveDataV1 } from './game/types/saveTypes';
import { MainMenuOverlay } from './components/MainMenuOverlay';
import { WorldMapOverlay } from './components/WorldMapOverlay';
import { GameHUD } from './components/GameHUD';
import {
  CollectionModal,
  ConfirmModal,
  CreditsModal,
  EndingOverlay,
  LevelCompleteModal,
  PauseModal,
  PerfectEndingOverlay,
  SettingsModal,
  StatisticsModal,
} from './components/Modals';
import { HeartIconSvg } from './components/GameIcons';
import { AnimatedSprite } from './components/SpriteCharacter';
import { SpritePreviewModal } from './components/SpritePreviewModal';
import { characterAssets } from './game/characters/CharacterAssets';

const INITIAL_HUD: HudSnapshot = {
  screen: 'loading',
  levelId: 1,
  levelTitle: 'The First Step',
  heartsCollected: 0,
  heartsTotal: 20,
  hasCollectibles: true,
  goldenCollected: false,
  memoryCollected: false,
  progress: 0,
  elapsedSec: 0,
  deathsInLevel: 0,
  muted: false,
  interactPrompt: null,
  dialogueText: null,
  dialogueSpeaker: null,
  bubuMessage: null,
  idleBubbleText: null,
  tutorialHint: null,
  introSkippable: false,
  endingStep: 0,
  endingText: '',
  endingFinalVisible: false,
  endingControlsVisible: false,
  perfectEndingUnlocked: false,
  perfectEndingStep: 0,
  perfectEndingText: '',
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [save, setSave] = useState<SaveDataV1>(() => {
    const loaded = loadSave();
    setLanguage(loaded.settings.language);
    return loaded;
  });
  const saveRef = useRef<SaveDataV1>(save);
  saveRef.current = save;

  const [screen, setScreen] = useState<GameScreen>('loading');
  const [overlay, setOverlay] = useState<ModalOverlay>('none');
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [completeSummary, setCompleteSummary] = useState<LevelCompleteSnapshot | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [loadPct, setLoadPct] = useState(12);
  const [spriteError, setSpriteError] = useState<string | null>(null);
  const [showSpritePreview, setShowSpritePreview] = useState(false);
  const appDiagSentRef = useRef(false);
  const menuDiagSentRef = useRef(false);

  if (!appDiagSentRef.current) {
    appDiagSentRef.current = true;
    window.__diagMark?.('app', 'ok', 'App rendered');
  }

  const dict = useMemo(() => getDict(save.settings.language), [save.settings.language]);

  useEffect(() => {
    const checkViewport = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsTouchDevice(
        'ontouchstart' in window || navigator.maxTouchPoints > 0 || w < 768 || h <= 500
      );
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  // Helper to apply engine stats deltas cleanly without writing LocalStorage every frame
  function applyStatsDelta(delta: EngineStatsDelta, forcePersist: boolean) {
    const cur = saveRef.current;
    const lvExisting = cur.levels[delta.levelId] ?? {
      completed: false,
      bestTimeSec: null,
      heartsCollectedIds: [],
      goldenCollected: false,
      memoryCollected: false,
      deaths: 0,
    };

    const isCollectible = delta.levelId <= COLLECTIBLE_LEVEL_COUNT;
    const mergedHearts =
      isCollectible && delta.heartCollectedId
        ? Array.from(new Set([...lvExisting.heartsCollectedIds, delta.heartCollectedId]))
        : lvExisting.heartsCollectedIds;

    const prevDeaths = cur.journeyStats.levelDeaths[delta.levelId] ?? 0;
    const newLevelDeaths = Math.max(prevDeaths, lvExisting.deaths, delta.deathsInLevel);
    const deathDiff = Math.max(0, newLevelDeaths - Math.max(prevDeaths, lvExisting.deaths));

    const updatedLevels = {
      ...cur.levels,
      [delta.levelId]: {
        ...lvExisting,
        heartsCollectedIds: mergedHearts,
        goldenCollected: isCollectible && (lvExisting.goldenCollected || Boolean(delta.goldenCollected)),
        memoryCollected: isCollectible && (lvExisting.memoryCollected || Boolean(delta.memoryCollected)),
        deaths: newLevelDeaths,
      },
    };

    const nextStatsBase = {
      ...cur.journeyStats,
      totalJumps: cur.journeyStats.totalJumps + delta.jumps,
      totalDoubleJumps: cur.journeyStats.totalDoubleJumps + delta.doubleJumps,
      distanceTraveledPx: cur.journeyStats.distanceTraveledPx + delta.distancePx,
      activeGameplaySec: cur.journeyStats.activeGameplaySec + delta.activeSec,
      bubuMessagesReceived: cur.journeyStats.bubuMessagesReceived + delta.bubuMessages,
      totalDeaths: cur.journeyStats.totalDeaths + deathDiff,
      levelDeaths: {
        ...cur.journeyStats.levelDeaths,
        [delta.levelId]: newLevelDeaths,
      },
    };

    const nextSave: SaveDataV1 = {
      ...cur,
      totalDeaths: cur.totalDeaths + deathDiff,
      lifetimeDeaths: cur.lifetimeDeaths + deathDiff,
      totalPlaytimeSec: cur.totalPlaytimeSec + delta.activeSec,
      consecutiveCheckpointDeaths: delta.consecutiveCheckpointDeaths,
      shownBubuMilestones: delta.shownBubuMilestones,
      currentCheckpointId:
        delta.checkpointId !== undefined ? delta.checkpointId : cur.currentCheckpointId,
      levels: updatedLevels,
      journeyStats: buildJourneySummary({
        ...cur,
        totalDeaths: cur.totalDeaths + deathDiff,
        lifetimeDeaths: cur.lifetimeDeaths + deathDiff,
        levels: updatedLevels,
        journeyStats: nextStatsBase,
      }),
    };

    saveRef.current = nextSave;
    if (forcePersist) {
      persistSave(nextSave);
      setSave(nextSave);
    }
  }

  // Mount GameEngine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      window.__diagMark?.('engine', 'fail', 'canvasRef is null');
      return;
    }

    const reportDims = () => {
      const cRect = canvas.getBoundingClientRect();
      const pRect = canvas.parentElement?.getBoundingClientRect();
      window.__diagSetInfo?.(
        'canvas',
        `${Math.round(cRect.width)}x${Math.round(cRect.height)} (buf ${canvas.width}x${canvas.height}) parent=${pRect ? `${Math.round(pRect.width)}x${Math.round(pRect.height)}` : 'none'}`
      );
    };

    const initialSave = saveRef.current;
    let engine: GameEngine;
    try {
      engine = new GameEngine(canvas, initialSave.settings, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onScreenChange: (nextScreen) => {
        setScreen(nextScreen);
        if (nextScreen === 'ending') {
          // Snapshot completed journey summary when entering Ending so Stats screen always reflects real completed run
          const cur = saveRef.current;
          const summary = buildJourneySummary(cur);
          const next: SaveDataV1 = {
            ...cur,
            journeyStats: summary,
            completedJourneySummary: summary,
          };
          saveRef.current = next;
          persistSave(next);
          setSave(next);
        }
      },
      onStatsFlush: (delta, forcePersist) => {
        applyStatsDelta(delta, forcePersist);
      },
      onRequestPauseToggle: () => {
        setScreen((prev) => {
          if (prev === 'playing') {
            engine.setScreen('paused');
            return 'paused';
          }
          if (prev === 'paused') {
            engine.setScreen('playing');
            return 'playing';
          }
          return prev;
        });
      },
      onRequestMuteToggle: () => {
        const cur = saveRef.current;
        const next: SaveDataV1 = {
          ...cur,
          settings: { ...cur.settings, muted: !cur.settings.muted },
        };
        saveRef.current = next;
        persistSave(next);
        setSave(next);
        engine.updateSettings(next.settings);
      },
      onRequestFullscreenToggle: () => {
        toggleFullscreen();
      },
      onIntroFinished: () => {
        const cur = saveRef.current;
        const next: SaveDataV1 = { ...cur, hasSeenIntro: true, hasSaveStarted: true };
        saveRef.current = next;
        persistSave(next);
        setSave(next);
        engine.startLevel(1);
      },
      onLevelComplete: (summary) => {
        const cur = saveRef.current;
        const heartIds =
          summary.levelId <= COLLECTIBLE_LEVEL_COUNT
            ? cur.levels[summary.levelId]?.heartsCollectedIds ?? []
            : [];
        const res = recordLevelCompletion(
          cur,
          summary.levelId,
          summary.completionTimeSec,
          heartIds,
          summary.goldenCollected,
          summary.memoryCollected,
          summary.deathsInLevel
        );
        const updated: SaveDataV1 = {
          ...res.updated,
          completedJourneySummary:
            summary.levelId === 7 ? buildJourneySummary(res.updated) : cur.completedJourneySummary,
        };
        saveRef.current = updated;
        persistSave(updated);
        setSave(updated);
        engine.setMetaState(updated.perfectEndingUnlocked, 0, []);
        setCompleteSummary({
          ...summary,
          isNewBest: res.isNewBest,
          bestTimeSec: updated.levels[summary.levelId]?.bestTimeSec ?? summary.completionTimeSec,
        });
        engine.setScreen('levelComplete');
      },
    });
    } catch (err) {
      const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      window.__diagMark?.('engine', 'fail', msg);
      window.__diagError?.('ENGINE INIT', msg);
      return;
    }
    engine.setMetaState(
      initialSave.perfectEndingUnlocked,
      initialSave.consecutiveCheckpointDeaths,
      initialSave.shownBubuMilestones
    );
    engineRef.current = engine;
    engine.start();
    reportDims();
    window.__diagMark?.('engine', 'ok', 'Canvas2D GameEngine running');
    window.addEventListener('resize', reportDims);

    const params = new URLSearchParams(window.location.search);
    const autostart = params.get('autostart') === '1';
    const levelParam = parseInt(params.get('level') ?? '', 10);

    let tId: number | null = null;
    let cancelled = false;
    const unsubAssets = characterAssets.subscribe(() => {
      if (cancelled) return;
      const pct = Math.max(12, Math.round(characterAssets.getProgress() * 100));
      setLoadPct(pct);
      setSpriteError(characterAssets.getError());
    });

    if (autostart) {
      void characterAssets.loadAll().then(() => {
        if (cancelled) return;
        const loadErr = characterAssets.getError();
        window.__diagMark?.(
          'assets',
          loadErr ? 'fail' : 'ok',
          loadErr ? loadErr : characterAssets.getDiagnosticSummary()
        );
        if (loadErr) window.__diagError?.('ASSETS', loadErr);
        setLoadPct(100);
        engine.startLevel(
          Number.isFinite(levelParam) && levelParam >= 1 && levelParam <= 7 ? levelParam : 1
        );
      });
    } else {
      void characterAssets.loadAll().then(() => {
        if (cancelled) return;
        const loadErr = characterAssets.getError();
        window.__diagMark?.(
          'assets',
          loadErr ? 'fail' : 'ok',
          loadErr ? loadErr : characterAssets.getDiagnosticSummary()
        );
        if (loadErr) window.__diagError?.('ASSETS', loadErr);
        setLoadPct(100);
        tId = window.setTimeout(() => {
          if (!cancelled) engine.setScreen('menu');
        }, 120);
      });
    }

    const onDevKey = (e: KeyboardEvent) => {
      if (import.meta.env.DEV && e.key === 'F8') {
        e.preventDefault();
        setShowSpritePreview((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onDevKey);

    const onVisibility = () => {
      if (document.hidden && engineRef.current) {
        engineRef.current.flushPendingStats(true);
        setScreen((prev) => {
          if (prev === 'playing') {
            engineRef.current?.setScreen('paused');
            return 'paused';
          }
          return prev;
        });
      }
    };
    const onBeforeUnload = () => {
      engineRef.current?.flushPendingStats(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      cancelled = true;
      unsubAssets();
      window.removeEventListener('resize', reportDims);
      window.removeEventListener('keydown', onDevKey);
      if (tId !== null) window.clearTimeout(tId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.__diagSetInfo?.('engineDestroyed', `at ${Math.round(performance.now())}ms`);
      engine.flushPendingStats(true);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (screen === 'menu' && !menuDiagSentRef.current) {
      menuDiagSentRef.current = true;
      window.__diagMark?.('menu', 'ok', 'PLAY screen visible');
    }
  }, [screen]);

  useEffect(() => {
    if (screen !== 'menu' || overlay !== 'none') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handlePlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function unlockAudioAndClick() {
    engineRef.current?.audio.unlock();
    engineRef.current?.audio.playSfx('click');
  }

  function handleHover() {
    engineRef.current?.audio.unlock();
    engineRef.current?.audio.playSfx('hover');
  }

  function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        void document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore fullscreen denial inside sandboxed iframes
    }
  }

  function updateSettings(nextSettings: GameSettings) {
    setLanguage(nextSettings.language);
    const nextSave: SaveDataV1 = { ...saveRef.current, settings: nextSettings };
    saveRef.current = nextSave;
    persistSave(nextSave);
    setSave(nextSave);
    engineRef.current?.updateSettings(nextSettings);
  }

  function handlePlay() {
    unlockAudioAndClick();
    if (saveRef.current.hasSaveStarted) {
      setOverlay('confirmNewGame');
      return;
    }
    engineRef.current?.setScreen('intro');
  }

  function handleStartFresh() {
    unlockAudioAndClick();
    setOverlay('none');
    const next: SaveDataV1 = {
      ...saveRef.current,
      hasSaveStarted: true,
      currentLevel: 1,
      consecutiveCheckpointDeaths: 0,
      shownBubuMilestones: [],
    };
    saveRef.current = next;
    persistSave(next);
    setSave(next);
    engineRef.current?.setMetaState(next.perfectEndingUnlocked, 0, []);
    engineRef.current?.setScreen('intro');
  }

  function handleContinue() {
    unlockAudioAndClick();
    const lvId = Math.max(1, Math.min(7, saveRef.current.currentLevel || 1));
    const lvProg = saveRef.current.levels[lvId];
    engineRef.current?.startLevel(
      lvId,
      lvProg?.heartsCollectedIds ?? [],
      lvProg?.goldenCollected ?? false,
      lvProg?.memoryCollected ?? false
    );
  }

  function handleStartLevel(levelId: number) {
    unlockAudioAndClick();
    const next: SaveDataV1 = {
      ...saveRef.current,
      hasSaveStarted: true,
      currentLevel: levelId,
    };
    saveRef.current = next;
    persistSave(next);
    setSave(next);
    const lvProg = next.levels[levelId];
    engineRef.current?.startLevel(
      levelId,
      lvProg?.heartsCollectedIds ?? [],
      lvProg?.goldenCollected ?? false,
      lvProg?.memoryCollected ?? false
    );
  }

  function handleResetProgressConfirmed() {
    unlockAudioAndClick();
    const fresh = clearSave();
    setLanguage(fresh.settings.language);
    saveRef.current = fresh;
    setSave(fresh);
    engineRef.current?.updateSettings(fresh.settings);
    engineRef.current?.setMetaState(false, 0, []);
    setOverlay('none');
    engineRef.current?.setScreen('menu');
  }

  const showTouchControls =
    save.settings.touchControls === 'always' ||
    (save.settings.touchControls === 'auto' && isTouchDevice);

  const statsToShow = save.completedJourneySummary ?? buildJourneySummary(save);

  return (
    <main className="relative h-full w-full bg-[#0D1736] overflow-hidden">
      {/* Full-Viewport Responsive Game Canvas (edge-to-edge in both portrait & landscape) */}
      <div className="relative w-full h-full">
        <canvas
          ref={canvasRef}
          data-testid="game-canvas"
          className="block w-full h-full"
        />

        {/* Loading Screen with animated Dudu.run & floating hearts */}
        {screen === 'loading' && (
          <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#FFF3DC] gap-3 safe-area-pad">
            <div className="relative flex items-end justify-center gap-2">
              <span className="mb-4 animate-gentle-float">
                <HeartIconSvg size={18} />
              </span>
              <AnimatedSprite sheet="Dudu" frames={[4, 5, 6, 7]} fps={11} size={96} />
              <span className="mb-8 animate-gentle-float" style={{ animationDelay: '0.35s' }}>
                <HeartIconSvg size={14} />
              </span>
            </div>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-[#39231D] text-center">{dict.loadingText}</p>
            <div className="w-56 h-4 rounded-full border-3 border-[#39231D] bg-[#F4E3CB] overflow-hidden">
              <div
                className="h-full bg-[#FF4F83] transition-all duration-200"
                style={{ width: `${loadPct}%` }}
              />
            </div>
            {spriteError && (
              <p className="max-w-md text-center text-xs font-bold text-[#d94c5c] bg-[#FFE8EC] border-2 border-[#d94c5c] rounded-xl px-3 py-1.5">
                {spriteError}
              </p>
            )}
          </div>
        )}

        {/* Cinematic Night Main Menu */}
        {screen === 'menu' && (
          <MainMenuOverlay
            dict={dict}
            hasSave={save.hasSaveStarted}
            hasCompletedSummary={Boolean(save.completedJourneySummary)}
            perfectEndingUnlocked={save.perfectEndingUnlocked}
            isTouchDevice={showTouchControls}
            onPlay={handlePlay}
            onContinue={handleContinue}
            onLevelSelect={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('worldmap');
            }}
            onMemories={() => {
              unlockAudioAndClick();
              setOverlay('collection');
            }}
            onStatistics={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('statistics');
            }}
            onSettings={() => {
              unlockAudioAndClick();
              setOverlay('settings');
            }}
            onCredits={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('credits');
            }}
            onHover={handleHover}
          />
        )}

        {/* World Map Level Select */}
        {screen === 'worldmap' && (
          <WorldMapOverlay
            dict={dict}
            save={save}
            onSelectLevel={handleStartLevel}
            onOpenMemories={() => {
              unlockAudioAndClick();
              setOverlay('collection');
            }}
            onBack={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('menu');
            }}
            onHover={handleHover}
          />
        )}

        {/* Active Gameplay & Intro HUD */}
        {(screen === 'playing' || screen === 'intro') && (
          <GameHUD
            hud={hud}
            dict={dict}
            showTouchControls={showTouchControls}
            touchStyle={save.settings.touchStyle}
            onPause={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('paused');
            }}
            onRestartCheckpoint={() => {
              unlockAudioAndClick();
              engineRef.current?.restartCheckpoint();
            }}
            onToggleMute={() => {
              engineRef.current?.audio.unlock();
              updateSettings({ ...save.settings, muted: !save.settings.muted });
            }}
            onDismissBubuMessage={() => engineRef.current?.dismissBubuMessage()}
            onSkipIntro={() => engineRef.current?.skipIntro()}
            onTouchMove={(dir, active) => {
              engineRef.current?.audio.unlock();
              engineRef.current?.input.setTouchMove(dir === -1 ? 'left' : 'right', active);
            }}
            onTouchAxis={(axis) => {
              engineRef.current?.audio.unlock();
              engineRef.current?.input.setTouchAxis(axis);
            }}
            onTouchRun={(active) => {
              engineRef.current?.audio.unlock();
              engineRef.current?.input.setTouchRun(active);
            }}
            onTouchJump={(active) => {
              engineRef.current?.audio.unlock();
              engineRef.current?.input.setTouchJump(active);
            }}
            onTouchInteract={() => {
              engineRef.current?.audio.unlock();
              engineRef.current?.input.triggerTouchInteract();
            }}
          />
        )}

        {/* Pause Modal (Sleeping Dudu) */}
        {screen === 'paused' && overlay === 'none' && (
          <PauseModal
            dict={dict}
            onResume={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('playing');
            }}
            onRestartCheckpoint={() => {
              unlockAudioAndClick();
              engineRef.current?.restartCheckpoint();
            }}
            onRestartLevel={() => {
              unlockAudioAndClick();
              engineRef.current?.restartLevel();
            }}
            onSettings={() => {
              unlockAudioAndClick();
              setOverlay('settings');
            }}
            onLevelSelect={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('worldmap');
            }}
            onMainMenu={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('menu');
            }}
          />
        )}

        {/* Level Complete Modal */}
        {screen === 'levelComplete' && completeSummary && (
          <LevelCompleteModal
            dict={dict}
            summary={completeSummary}
            onNext={() => handleStartLevel(completeSummary.levelId + 1)}
            onReplay={() => handleStartLevel(completeSummary.levelId)}
            onMap={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('worldmap');
            }}
          />
        )}

        {/* Reunion Ending Cinematic Overlay */}
        {screen === 'ending' && (
          <EndingOverlay
            dict={dict}
            hud={hud}
            onViewStatistics={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('statistics');
            }}
            onPerfectEnding={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('perfectEnding');
            }}
            onWatchAgain={() => {
              unlockAudioAndClick();
              engineRef.current?.replayEnding();
            }}
            onMemories={() => {
              unlockAudioAndClick();
              setOverlay('collection');
            }}
            onPlayAgain={() => handleStartLevel(1)}
            onMainMenu={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('menu');
            }}
          />
        )}

        {/* Secret 100% Perfect Completion Ending */}
        {screen === 'perfectEnding' && (
          <PerfectEndingOverlay
            dict={dict}
            hud={hud}
            onContinue={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('statistics');
            }}
          />
        )}

        {/* Real Journey Statistics Summary */}
        {screen === 'statistics' && (
          <StatisticsModal
            dict={dict}
            stats={statsToShow}
            onWatchEnding={() => {
              unlockAudioAndClick();
              engineRef.current?.replayEnding();
            }}
            onMemories={() => {
              unlockAudioAndClick();
              setOverlay('collection');
            }}
            onPlayAgain={() => handleStartLevel(1)}
            onMainMenu={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('menu');
            }}
          />
        )}

        {/* Credits Screen */}
        {screen === 'credits' && (
          <CreditsModal
            dict={dict}
            onClose={() => {
              unlockAudioAndClick();
              engineRef.current?.setScreen('menu');
            }}
          />
        )}

        {/* Settings Modal Overlay */}
        {overlay === 'settings' && (
          <SettingsModal
            dict={dict}
            settings={save.settings}
            onChange={updateSettings}
            onFullscreen={toggleFullscreen}
            onRequestReset={() => setOverlay('confirmReset')}
            onClose={() => {
              unlockAudioAndClick();
              setOverlay('none');
            }}
          />
        )}

        {/* Scrapbook Our Memories Modal */}
        {overlay === 'collection' && (
          <CollectionModal
            dict={dict}
            save={save}
            onEquipAura={(id) => {
              unlockAudioAndClick();
              updateSettings({ ...save.settings, equippedAura: id });
            }}
            onClose={() => {
              unlockAudioAndClick();
              setOverlay('none');
            }}
          />
        )}

        {/* Confirmation Modals */}
        {overlay === 'confirmNewGame' && (
          <ConfirmModal
            title={dict.confirmNewGameTitle}
            body={dict.confirmNewGameBody}
            confirmLabel={dict.startFresh}
            cancelLabel={dict.cancel}
            onConfirm={handleStartFresh}
            onCancel={() => {
              unlockAudioAndClick();
              setOverlay('none');
            }}
          />
        )}

        {overlay === 'confirmReset' && (
          <ConfirmModal
            title={dict.confirmResetTitle}
            body={dict.confirmResetBody}
            confirmLabel={dict.confirm}
            cancelLabel={dict.cancel}
            danger
            onConfirm={handleResetProgressConfirmed}
            onCancel={() => {
              unlockAudioAndClick();
              setOverlay('settings');
            }}
          />
        )}
      </div>

      {/* Dev-only Sprite Preview (F8) */}
      {import.meta.env.DEV && showSpritePreview && (
        <SpritePreviewModal onClose={() => setShowSpritePreview(false)} />
      )}
    </main>
  );
}
