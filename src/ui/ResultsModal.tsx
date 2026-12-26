import { useState } from 'react';
import {
  RotateCcw,
  ArrowRight,
  Home,
  Share2,
  Star,
  Coins,
  Check,
  Trophy,
} from 'lucide-react';
import type { RunStats } from '../game/GameConfig';

interface ResultsModalProps {
  stats: RunStats;
  bestScore: number;
  canGoNext: boolean;
  onPlayAgain: () => void;
  onNextLevel: () => void;
  onMainMenu: () => void;
}

export function ResultsModal({
  stats,
  bestScore,
  canGoNext,
  onPlayAgain,
  onNextLevel,
  onMainMenu,
}: ResultsModalProps) {
  const [sharedStatus, setSharedStatus] = useState<'idle' | 'copied'>('idle');

  const handleShare = async () => {
    const shareText = `I scored ${stats.score.toLocaleString()} pts (${stats.rating}) on Level ${stats.levelId}: ${stats.levelName} in Ragdoll Fall Challenge!`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Ragdoll Fall Challenge',
          text: shareText,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setSharedStatus('copied');
      window.setTimeout(() => setSharedStatus('idle'), 2000);
    } catch {
      setSharedStatus('idle');
    }
  };

  const tricks = stats.bounces + stats.rotations + stats.nearMisses;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/80"
      role="dialog"
      aria-modal="true"
      aria-label={stats.completed ? 'Level complete' : 'Game over'}
    >
      <div className="w-full max-w-md bg-[#162040] border-4 border-[#0b1122] rounded-3xl p-6 shadow-[0_10px_0_#070b18] animate-screen-in text-center">
        <div className="text-xs font-extrabold uppercase tracking-widest text-[#22d3ee]">
          Level {stats.levelId} · {stats.levelName}
        </div>
        <h2
          className={`font-display text-4xl font-black text-outline-heavy mt-1 ${
            stats.completed ? 'text-[#34d399]' : 'text-[#fb7185]'
          }`}
        >
          {stats.completed ? 'LEVEL CLEAR!' : 'GAME OVER'}
        </h2>

        {/* Stars for completed levels */}
        {stats.completed && (
          <div className="flex items-center justify-center gap-2 mt-2">
            {[1, 2, 3].map((i) => (
              <Star
                key={i}
                className={`w-8 h-8 ${
                  i <= stats.stars
                    ? 'text-[#facc15] fill-[#facc15]'
                    : 'text-slate-600'
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
        )}

        {/* Funny Rating */}
        <div className="mt-3 mb-4 inline-flex items-center gap-2 bg-[#7c3aed] border-2 border-[#0b1122] rounded-xl px-4 py-1.5 shadow-[0_3px_0_#0b1122]">
          <Trophy className="w-4 h-4 text-[#facc15]" />
          <span className="font-display text-sm font-black text-[#facc15] tracking-wide">
            {stats.rating}
          </span>
        </div>

        {/* Big Score + New Record */}
        <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-2xl p-4 mb-4">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Final Score {stats.isNewRecord && '· NEW RECORD!'}
          </div>
          <div className="font-score text-5xl font-black text-[#facc15] leading-tight mt-0.5">
            {stats.score.toLocaleString()}
          </div>
          <div className="text-xs font-bold text-slate-300 mt-1">
            Best: {bestScore.toLocaleString()} · Coins Earned:{' '}
            <span className="text-[#fde047] inline-flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 inline" />+{stats.coinsEarned}
            </span>
          </div>
        </div>

        {/* Run breakdown stats */}
        <div className="grid grid-cols-3 gap-2 mb-5 text-center">
          <div className="bg-[#0e1528] border border-[#2a3b6e] rounded-xl p-2.5">
            <div className="text-[10px] font-bold uppercase text-slate-300">Distance</div>
            <div className="font-score text-lg font-black text-[#22d3ee]">{stats.distance}m</div>
          </div>
          <div className="bg-[#0e1528] border border-[#2a3b6e] rounded-xl p-2.5">
            <div className="text-[10px] font-bold uppercase text-slate-300">Hits</div>
            <div className="font-score text-lg font-black text-[#fb923c]">{stats.collisions}</div>
          </div>
          <div className="bg-[#0e1528] border border-[#2a3b6e] rounded-xl p-2.5">
            <div className="text-[10px] font-bold uppercase text-slate-300">Tricks</div>
            <div className="font-score text-lg font-black text-[#e879f9]">{tricks}</div>
          </div>
        </div>

        {/* Primary actions */}
        <div className="flex flex-col gap-2.5">
          {stats.completed && canGoNext && (
            <button
              type="button"
              data-start="true"
              onClick={onNextLevel}
              className="btn-arcade h-14 rounded-2xl bg-[#34d399] text-[#0b1122] font-display text-xl font-black border-3 border-[#0b1122] shadow-[0_5px_0_#0b1122] flex items-center justify-center gap-2"
            >
              <span>NEXT LEVEL</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          )}

          <button
            type="button"
            data-start={stats.completed && canGoNext ? undefined : 'true'}
            onClick={onPlayAgain}
            className="btn-arcade h-13 rounded-2xl bg-[#facc15] text-[#0b1122] font-display text-lg font-black border-3 border-[#0b1122] shadow-[0_4px_0_#0b1122] flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" />
            <span>PLAY AGAIN</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onMainMenu}
              className="btn-arcade h-11 rounded-xl bg-[#0e1528] text-white font-display font-bold text-sm border-2 border-[#2a3b6e] flex items-center justify-center gap-1.5"
            >
              <Home className="w-4 h-4 text-[#22d3ee]" />
              <span>MAIN MENU</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="btn-arcade h-11 rounded-xl bg-[#1e2d5a] text-white font-display font-bold text-sm border-2 border-[#3b5294] flex items-center justify-center gap-1.5"
            >
              {sharedStatus === 'copied' ? (
                <>
                  <Check className="w-4 h-4 text-[#34d399]" />
                  <span>COPIED!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#facc15]" />
                  <span>SHARE SCORE</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
