import { Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { HudSnapshot } from '../game/GameConfig';

interface HUDProps {
  hud: HudSnapshot;
  onPause: () => void;
  onRestart: () => void;
  onToggleSfx: () => void;
}

export function HUD({ hud, onPause, onRestart, onToggleSfx }: HUDProps) {
  return (
    <div className="fixed inset-0 z-10 pointer-events-none p-3 sm:p-5 flex flex-col justify-between">
      {/* Top perimeter HUD bar */}
      <div className="flex items-start justify-between gap-3">
        {/* Top-left: Score & Distance */}
        <div className="flex flex-col gap-1.5">
          <div className="bg-[#0b1122]/85 border-2 border-[#2a3b6e] rounded-2xl px-3.5 py-2 shadow-[0_4px_0_#070b18] flex items-center gap-4">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300 leading-none">
                Score
              </div>
              <div className="font-score text-2xl sm:text-3xl font-black text-[#facc15] leading-none mt-0.5">
                {hud.score.toLocaleString()}
              </div>
            </div>
            <div className="w-px h-8 bg-[#2a3b6e]" aria-hidden="true" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300 leading-none">
                Distance
              </div>
              <div className="font-score text-xl sm:text-2xl font-black text-[#22d3ee] leading-none mt-0.5">
                {hud.distance}m
              </div>
            </div>
          </div>

          {hud.combo >= 2 && (
            <div className="bg-[#7c3aed] border-2 border-[#0b1122] rounded-xl px-3 py-1 shadow-[0_3px_0_#0b1122] w-fit">
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-black text-[#facc15]">
                  COMBO x{hud.combo}
                </span>
                <div className="w-16 h-2 rounded-full bg-[#0b1122] overflow-hidden">
                  <div
                    className="h-full bg-[#22d3ee]"
                    style={{ width: `${hud.comboTimerPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top-center: Level label + thin course progress bar */}
        <div className="hidden sm:flex flex-col items-center gap-1 min-w-[200px] max-w-[320px] flex-1 bg-[#0b1122]/85 border-2 border-[#2a3b6e] rounded-2xl px-4 py-2 shadow-[0_4px_0_#070b18]">
          <div className="w-full flex items-center justify-between text-[11px] font-bold text-slate-200 gap-2">
            <span className="truncate">
              Lv {hud.levelId} · {hud.levelName}
            </span>
            <span className="tabular-nums text-[#34d399] shrink-0">{hud.progressPct}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#162040] border border-[#0b1122] overflow-hidden">
            <div
              className="h-full bg-[#34d399] transition-[width] duration-100"
              style={{ width: `${hud.progressPct}%` }}
            />
          </div>
        </div>

        {/* Top-right: Utility buttons */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleSfx();
            }}
            aria-label={hud.muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="btn-arcade w-11 h-11 rounded-xl bg-[#0b1122]/85 border-2 border-[#2a3b6e] shadow-[0_4px_0_#070b18] flex items-center justify-center text-white"
          >
            {hud.muted ? <VolumeX className="w-5 h-5 text-slate-400" /> : <Volume2 className="w-5 h-5 text-[#22d3ee]" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            aria-label="Restart level"
            className="btn-arcade w-11 h-11 rounded-xl bg-[#0b1122]/85 border-2 border-[#2a3b6e] shadow-[0_4px_0_#070b18] flex items-center justify-center text-[#fb923c]"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Pause game"
            className="btn-arcade w-11 h-11 rounded-xl bg-[#facc15] border-2 border-[#0b1122] shadow-[0_4px_0_#0b1122] flex items-center justify-center text-[#0b1122]"
          >
            <Pause className="w-5 h-5 fill-[#0b1122]" />
          </button>
        </div>
      </div>

      {/* Mobile compact progress strip */}
      <div className="sm:hidden flex items-center justify-between gap-3 bg-[#0b1122]/85 border-2 border-[#2a3b6e] rounded-xl px-3 py-1.5 mt-2">
        <span className="text-[11px] font-bold text-slate-200 truncate">
          Lv {hud.levelId} · {hud.levelName}
        </span>
        <div className="w-24 h-2.5 rounded-full bg-[#162040] overflow-hidden shrink-0">
          <div className="h-full bg-[#34d399]" style={{ width: `${hud.progressPct}%` }} />
        </div>
        <span className="text-[11px] font-bold text-[#34d399] tabular-nums shrink-0">
          {hud.progressPct}%
        </span>
      </div>

      {/* Aiming instruction & live power bar */}
      <div className="mt-auto flex flex-col items-center gap-2 pb-2">
        {hud.phase === 'aim' && (
          <div className="bg-[#0b1122]/85 border-2 border-[#facc15] rounded-2xl px-5 py-2.5 shadow-[0_4px_0_#070b18] text-center">
            <div className="font-display text-sm sm:text-base font-black text-[#facc15]">
              {hud.launchPowerPct > 0
                ? `LAUNCH POWER ${hud.launchPowerPct}%`
                : 'PULL BACK & RELEASE TO LAUNCH'}
            </div>
            {hud.launchPowerPct > 0 ? (
              <div className="w-48 h-3 rounded-full bg-[#162040] overflow-hidden mt-1.5 border border-[#0b1122] mx-auto">
                <div
                  className={`h-full transition-[width] duration-75 ${
                    hud.launchPowerPct > 78
                      ? 'bg-[#fb7185]'
                      : hud.launchPowerPct > 48
                        ? 'bg-[#facc15]'
                        : 'bg-[#22d3ee]'
                  }`}
                  style={{ width: `${hud.launchPowerPct}%` }}
                />
              </div>
            ) : (
              <div className="text-[11px] font-bold text-slate-300 mt-0.5">
                Drag anywhere on screen or press Space
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
