import { ArrowLeft, Lock, Star, Play } from 'lucide-react';
import { LEVELS } from '../levels';
import type { SaveData } from '../game/GameConfig';

interface LevelSelectProps {
  save: SaveData;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export function LevelSelect({ save, onSelectLevel, onBack }: LevelSelectProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/80">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#162040] border-4 border-[#0b1122] rounded-3xl p-5 sm:p-7 shadow-[0_10px_0_#070b18] animate-screen-in">
        <div className="flex items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-3xl font-black text-[#22d3ee] text-outline-dark">
              SELECT LEVEL
            </h2>
            <p className="text-sm text-slate-300 font-semibold">
              {save.unlockedLevels.length} of {LEVELS.length} courses unlocked
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to main menu"
            className="btn-arcade h-11 px-4 rounded-xl bg-[#0e1528] border-2 border-[#2a3b6e] font-display font-bold text-sm text-white flex items-center gap-2 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>BACK</span>
          </button>
        </div>

        <div className="arcade-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3 pr-1">
          {LEVELS.map((lv) => {
            const unlocked = save.unlockedLevels.includes(lv.id);
            const prog = save.levelProgress[lv.id];
            const stars = prog?.stars ?? 0;

            return (
              <button
                key={lv.id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectLevel(lv.id)}
                className={`text-left rounded-2xl p-4 border-3 transition-transform duration-150 flex items-center justify-between gap-3 ${
                  unlocked
                    ? 'btn-arcade bg-[#0e1528] hover:bg-[#141f3a] border-[#2a3b6e] shadow-[0_4px_0_#070b18]'
                    : 'bg-[#0b1122]/75 border-[#1e294d] opacity-65'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-12 h-12 rounded-xl border-2 border-[#0b1122] flex items-center justify-center font-display text-2xl font-black shrink-0"
                    style={{
                      backgroundColor: unlocked ? lv.accentColor : '#334155',
                      color: unlocked ? '#0b1122' : '#94a3b8',
                    }}
                  >
                    {unlocked ? lv.id : <Lock className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display text-lg font-black text-white truncate">
                      {lv.name}
                    </div>
                    <div className="text-xs text-slate-300 font-semibold truncate">
                      {lv.difficulty} · {prog?.bestScore ? `Best ${prog.bestScore.toLocaleString()}` : unlocked ? `Reward ${lv.coinReward} coins` : `Clear Level ${lv.id - 1}`}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {[1, 2, 3].map((idx) => (
                        <Star
                          key={idx}
                          className={`w-4 h-4 ${
                            idx <= stars
                              ? 'text-[#facc15] fill-[#facc15]'
                              : 'text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {unlocked && (
                  <div className="w-10 h-10 rounded-xl bg-[#facc15] text-[#0b1122] flex items-center justify-center shrink-0 border-2 border-[#0b1122]">
                    <Play className="w-5 h-5 fill-[#0b1122]" aria-hidden="true" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
