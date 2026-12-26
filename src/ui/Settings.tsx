import { useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import type { GameSettings, GraphicsQuality } from '../game/GameConfig';

interface SettingsProps {
  settings: GameSettings;
  onUpdate: (patch: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onBack: () => void;
}

export function Settings({ settings, onUpdate, onResetProgress, onBack }: SettingsProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const qualities: GraphicsQuality[] = ['low', 'medium', 'high'];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/80">
      <div className="w-full max-w-xl max-h-[92vh] flex flex-col bg-[#162040] border-4 border-[#0b1122] rounded-3xl p-5 sm:p-7 shadow-[0_10px_0_#070b18] animate-screen-in">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-3xl font-black text-[#a855f7] text-outline-dark">
              SETTINGS
            </h2>
            <p className="text-sm text-slate-300 font-semibold">
              All preferences save automatically to your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="btn-arcade h-11 px-4 rounded-xl bg-[#0e1528] border-2 border-[#2a3b6e] font-display font-bold text-sm text-white flex items-center gap-2 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK</span>
          </button>
        </div>

        <div className="arcade-scroll space-y-4 pr-1">
          {/* Audio section */}
          <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <label htmlFor="toggle-sfx" className="font-display font-bold text-white">
                Sound Effects
              </label>
              <button
                id="toggle-sfx"
                type="button"
                aria-pressed={settings.sfxEnabled}
                onClick={() => onUpdate({ sfxEnabled: !settings.sfxEnabled })}
                className={`px-4 py-1.5 rounded-xl font-display text-xs font-black border-2 border-[#0b1122] ${
                  settings.sfxEnabled ? 'bg-[#34d399] text-[#0b1122]' : 'bg-[#334155] text-slate-300'
                }`}
              >
                {settings.sfxEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                <label htmlFor="sfx-vol">SFX Volume</label>
                <span className="tabular-nums">{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                id="sfx-vol"
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.sfxVolume * 100)}
                onChange={(e) => onUpdate({ sfxVolume: Number(e.target.value) / 100 })}
                className="arcade-slider w-full"
              />
            </div>

            <div className="h-px bg-[#243563]" />

            <div className="flex items-center justify-between">
              <label htmlFor="toggle-music" className="font-display font-bold text-white">
                Background Music
              </label>
              <button
                id="toggle-music"
                type="button"
                aria-pressed={settings.musicEnabled}
                onClick={() => onUpdate({ musicEnabled: !settings.musicEnabled })}
                className={`px-4 py-1.5 rounded-xl font-display text-xs font-black border-2 border-[#0b1122] ${
                  settings.musicEnabled ? 'bg-[#34d399] text-[#0b1122]' : 'bg-[#334155] text-slate-300'
                }`}
              >
                {settings.musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                <label htmlFor="music-vol">Music Volume</label>
                <span className="tabular-nums">{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input
                id="music-vol"
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.musicVolume * 100)}
                onChange={(e) => onUpdate({ musicVolume: Number(e.target.value) / 100 })}
                className="arcade-slider w-full"
              />
            </div>
          </div>

          {/* Visuals & Controls */}
          <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between">
              <label htmlFor="toggle-particles" className="font-display font-bold text-white">
                Particle Effects
              </label>
              <button
                id="toggle-particles"
                type="button"
                aria-pressed={settings.particlesEnabled}
                onClick={() => onUpdate({ particlesEnabled: !settings.particlesEnabled })}
                className={`px-4 py-1.5 rounded-xl font-display text-xs font-black border-2 border-[#0b1122] ${
                  settings.particlesEnabled ? 'bg-[#34d399] text-[#0b1122]' : 'bg-[#334155] text-slate-300'
                }`}
              >
                {settings.particlesEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label htmlFor="toggle-shake" className="font-display font-bold text-white">
                Screen Shake
              </label>
              <button
                id="toggle-shake"
                type="button"
                aria-pressed={settings.screenShakeEnabled}
                onClick={() => onUpdate({ screenShakeEnabled: !settings.screenShakeEnabled })}
                className={`px-4 py-1.5 rounded-xl font-display text-xs font-black border-2 border-[#0b1122] ${
                  settings.screenShakeEnabled ? 'bg-[#34d399] text-[#0b1122]' : 'bg-[#334155] text-slate-300'
                }`}
              >
                {settings.screenShakeEnabled ? 'ON' : 'OFF'}
              </button>
            </div>

            <div>
              <div className="text-sm font-display font-bold text-white mb-2">Graphics Quality</div>
              <div className="grid grid-cols-3 gap-2">
                {qualities.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onUpdate({ graphicsQuality: q })}
                    className={`h-10 rounded-xl font-display font-black text-xs uppercase border-2 border-[#0b1122] ${
                      settings.graphicsQuality === q
                        ? 'bg-[#22d3ee] text-[#0b1122]'
                        : 'bg-[#162040] text-slate-300'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-300 mb-1.5">
                <label htmlFor="control-sens">Aim Sensitivity</label>
                <span className="tabular-nums">{settings.controlSensitivity.toFixed(1)}x</span>
              </div>
              <input
                id="control-sens"
                type="range"
                min={5}
                max={18}
                value={Math.round(settings.controlSensitivity * 10)}
                onChange={(e) => onUpdate({ controlSensitivity: Number(e.target.value) / 10 })}
                className="arcade-slider w-full"
              />
            </div>
          </div>

          {/* Reset progress with confirmation */}
          <div className="bg-[#0e1528] border-2 border-[#f43f5e]/50 rounded-2xl p-4">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-arcade w-full h-11 rounded-xl bg-[#7f1d1d] hover:bg-[#991b1b] text-white font-display font-bold text-sm border-2 border-[#0b1122] flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>RESET SAVED PROGRESS</span>
              </button>
            ) : (
              <div className="text-center space-y-3">
                <p className="text-sm font-bold text-[#fb7185]">
                  Reset all scores, coins, unlocked levels, and shop items?
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="btn-arcade flex-1 h-10 rounded-xl bg-[#1e2d5a] text-white font-display font-bold text-sm"
                  >
                    CANCEL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="btn-arcade flex-1 h-10 rounded-xl bg-[#f43f5e] text-white font-display font-black text-sm border-2 border-[#0b1122]"
                  >
                    YES, RESET
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
