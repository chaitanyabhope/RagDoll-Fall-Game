import { Play, RotateCcw, Settings, Home } from 'lucide-react';

interface PauseMenuProps {
  levelId: number;
  levelName: string;
  onResume: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onMainMenu: () => void;
}

export function PauseMenu({
  levelId,
  levelName,
  onResume,
  onRestart,
  onSettings,
  onMainMenu,
}: PauseMenuProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/75"
      role="dialog"
      aria-modal="true"
      aria-label="Game paused"
    >
      <div className="w-full max-w-sm bg-[#162040] border-4 border-[#0b1122] rounded-3xl p-6 shadow-[0_10px_0_#070b18] animate-screen-in text-center">
        <div className="text-xs font-extrabold uppercase tracking-widest text-[#22d3ee]">
          Level {levelId} · {levelName}
        </div>
        <h2 className="font-display text-4xl font-black text-white text-outline-dark mt-1 mb-6">
          PAUSED
        </h2>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onResume}
            className="btn-arcade h-14 rounded-2xl bg-[#34d399] text-[#0b1122] font-display text-xl font-black border-3 border-[#0b1122] shadow-[0_5px_0_#0b1122] flex items-center justify-center gap-2"
          >
            <Play className="w-6 h-6 fill-[#0b1122]" aria-hidden="true" />
            <span>RESUME</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="btn-arcade h-12 rounded-2xl bg-[#fb923c] text-[#0b1122] font-display text-lg font-black border-3 border-[#0b1122] shadow-[0_4px_0_#0b1122] flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" aria-hidden="true" />
            <span>RESTART LEVEL</span>
          </button>
          <button
            type="button"
            onClick={onSettings}
            className="btn-arcade h-12 rounded-2xl bg-[#1e2d5a] text-white font-display text-lg font-bold border-2 border-[#3b5294] shadow-[0_4px_0_#070b18] flex items-center justify-center gap-2"
          >
            <Settings className="w-5 h-5 text-[#a855f7]" aria-hidden="true" />
            <span>SETTINGS</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="btn-arcade h-12 rounded-2xl bg-[#0e1528] text-slate-200 font-display text-base font-bold border-2 border-[#2a3b6e] shadow-[0_4px_0_#070b18] flex items-center justify-center gap-2"
          >
            <Home className="w-5 h-5 text-[#22d3ee]" aria-hidden="true" />
            <span>MAIN MENU</span>
          </button>
        </div>
      </div>
    </div>
  );
}
