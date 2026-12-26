import { useEffect, useRef, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { GameEngine } from './game/GameEngine';
import {
  DEFAULT_SETTINGS,
  type GameScreen,
  type GameSettings,
  type HudSnapshot,
  type ImpactEffectId,
  type RunStats,
  type SaveData,
  type SkinId,
  type TrailId,
} from './game/GameConfig';
import { createDefaultSaveData } from './game/rules';
import { MainMenu } from './ui/MainMenu';
import { HUD } from './ui/HUD';
import { PauseMenu } from './ui/PauseMenu';
import { LevelSelect } from './ui/LevelSelect';
import { CharacterSelect } from './ui/CharacterSelect';
import { Shop } from './ui/Shop';
import { Settings } from './ui/Settings';
import { HowToPlay } from './ui/HowToPlay';
import { ResultsModal } from './ui/ResultsModal';

const INITIAL_HUD: HudSnapshot = {
  screen: 'loading',
  levelId: 1,
  levelName: 'The First Fall',
  score: 0,
  bestScore: 0,
  distance: 0,
  totalDistance: 100,
  progressPct: 0,
  combo: 0,
  comboTimerPct: 0,
  coins: 0,
  phase: 'aim',
  launchPowerPct: 0,
  muted: false,
  musicMuted: false,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const settingsReturnRef = useRef<GameScreen>('title');

  const [screen, setScreen] = useState<GameScreen>('loading');
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [save, setSave] = useState<SaveData>(() => createDefaultSaveData());
  const [runStats, setRunStats] = useState<RunStats | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, {
      onScreenChange: (nextScreen) => setScreen(nextScreen),
      onHudUpdate: (nextHud) => setHud(nextHud),
      onRunEnded: (stats) => setRunStats(stats),
      onSaveChanged: (nextSave) => setSave({ ...nextSave }),
    });

    engineRef.current = engine;
    setSave({ ...engine.storage.getData() });

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handlePlay = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.audio.playClick();
    const highestUnlocked = Math.max(...engine.storage.getData().unlockedLevels);
    engine.startLevel(highestUnlocked);
  };

  const handleOpenScreen = (target: Exclude<GameScreen, 'playing' | 'loading'>) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (target === 'settings') {
      settingsReturnRef.current = screen === 'paused' ? 'paused' : 'title';
    }
    engine.openSubScreen(target);
  };

  const handleBackFromSettings = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.audio.playClick();
    if (settingsReturnRef.current === 'paused') {
      engine.setScreen('paused');
    } else {
      engine.returnToTitle();
    }
  };

  const handleUpdateSettings = (patch: Partial<GameSettings>) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.storage.updateSettings(patch);
    engine.syncSettings();
  };

  const handleResetProgress = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.storage.resetProgress();
    engine.syncSettings();
    engine.audio.playClick();
  };

  const handleBuySkin = (id: SkinId, price: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.storage.buySkin(id, price)) {
      engine.audio.playCoin();
      setSave({ ...engine.storage.getData() });
    }
  };

  const handleSelectSkin = (id: SkinId) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.storage.selectSkin(id)) {
      engine.audio.playClick();
      setSave({ ...engine.storage.getData() });
    }
  };

  const handleBuyTrail = (id: TrailId, price: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.storage.buyOrEquipTrail(id, price)) {
      engine.audio.playCoin();
      setSave({ ...engine.storage.getData() });
    }
  };

  const handleBuyImpact = (id: ImpactEffectId, price: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.storage.buyOrEquipImpact(id, price)) {
      engine.audio.playCoin();
      setSave({ ...engine.storage.getData() });
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e1528]">
      {/* Isolated full-bleed live physics canvas */}
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        className="block w-full h-full touch-none"
      />

      {/* Loading screen */}
      {screen === 'loading' && (
        <div className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-[#0e1528] text-center p-6">
          <div className="font-display text-4xl font-black text-[#facc15] text-outline-heavy animate-float-bob">
            RAGDOLL FALL
          </div>
          <div className="mt-3 w-48 h-3 rounded-full bg-[#162040] overflow-hidden border-2 border-[#0b1122]">
            <div className="h-full w-2/3 bg-[#22d3ee]" />
          </div>
          <p className="mt-3 text-sm font-bold text-slate-300">Loading physics arena...</p>
        </div>
      )}

      {/* Main menu */}
      {screen === 'title' && (
        <MainMenu
          save={save}
          onPlay={handlePlay}
          onOpen={handleOpenScreen}
          onToggleSfx={() => engineRef.current?.toggleSfx()}
          onToggleMusic={() => engineRef.current?.toggleMusic()}
        />
      )}

      {/* Gameplay HUD */}
      {screen === 'playing' && (
        <HUD
          hud={hud}
          onPause={() => engineRef.current?.togglePause()}
          onRestart={() => engineRef.current?.restartLevel()}
          onToggleSfx={() => engineRef.current?.toggleSfx()}
        />
      )}

      {/* Pause menu */}
      {screen === 'paused' && (
        <PauseMenu
          levelId={hud.levelId}
          levelName={hud.levelName}
          onResume={() => engineRef.current?.togglePause()}
          onRestart={() => engineRef.current?.restartLevel()}
          onSettings={() => handleOpenScreen('settings')}
          onMainMenu={() => engineRef.current?.returnToTitle()}
        />
      )}

      {/* Level selection */}
      {screen === 'levels' && (
        <LevelSelect
          save={save}
          onSelectLevel={(lvId) => {
            engineRef.current?.audio.playClick();
            engineRef.current?.startLevel(lvId);
          }}
          onBack={() => engineRef.current?.returnToTitle()}
        />
      )}

      {/* Character selection */}
      {screen === 'characters' && (
        <CharacterSelect
          save={save}
          onSelect={handleSelectSkin}
          onBuy={handleBuySkin}
          onBack={() => engineRef.current?.returnToTitle()}
        />
      )}

      {/* Shop */}
      {screen === 'shop' && (
        <Shop
          save={save}
          onBuySkin={handleBuySkin}
          onBuyTrail={handleBuyTrail}
          onBuyImpact={handleBuyImpact}
          onBack={() => engineRef.current?.returnToTitle()}
        />
      )}

      {/* Settings */}
      {screen === 'settings' && (
        <Settings
          settings={save.settings ?? DEFAULT_SETTINGS}
          onUpdate={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onBack={handleBackFromSettings}
        />
      )}

      {/* How to play */}
      {screen === 'howto' && (
        <HowToPlay onBack={() => engineRef.current?.returnToTitle()} />
      )}

      {/* Results modal (Game Over / Level Complete) */}
      {(screen === 'gameover' || screen === 'levelcomplete') && runStats && (
        <ResultsModal
          stats={runStats}
          bestScore={save.bestScore}
          canGoNext={runStats.levelId < 10 && save.unlockedLevels.includes(runStats.levelId + 1)}
          onPlayAgain={() => engineRef.current?.restartLevel()}
          onNextLevel={() => engineRef.current?.startNextLevel()}
          onMainMenu={() => engineRef.current?.returnToTitle()}
        />
      )}

      {/* Helpful portrait suggestion on very short mobile landscape */}
      <div className="rotate-hint fixed inset-0 z-50 bg-[#0b1122]/95 flex-col items-center justify-center text-center p-6">
        <Smartphone className="w-12 h-12 text-[#facc15] mb-3" />
        <h2 className="font-display text-2xl font-black text-white">Rotate to Portrait</h2>
        <p className="text-sm text-slate-300 mt-1 max-w-xs">
          Ragdoll Fall Challenge plays best vertically on smartphones so you can see upcoming obstacles.
        </p>
      </div>
    </div>
  );
}
