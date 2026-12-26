import {
  Play,
  Trophy,
  Coins,
  UserRound,
  Map,
  ShoppingBag,
  Settings,
  HelpCircle,
  Volume2,
  VolumeX,
  Music,
  Music2,
} from 'lucide-react';
import type { GameScreen, SaveData } from '../game/GameConfig';

interface MainMenuProps {
  save: SaveData;
  onPlay: () => void;
  onOpen: (screen: Exclude<GameScreen, 'playing' | 'loading'>) => void;
  onToggleSfx: () => void;
  onToggleMusic: () => void;
}

export function MainMenu({
  save,
  onPlay,
  onOpen,
  onToggleSfx,
  onToggleMusic,
}: MainMenuProps) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between pointer-events-none p-4 sm:p-8 lg:p-10">
      {/* Top utility row: Best Score + Coins + Audio toggles */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 pointer-events-auto bg-[#0b1122]/85 border-2 border-[#2a3b6e] rounded-2xl px-4 py-2.5 shadow-[0_4px_0_#070b18]">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#facc15]" aria-hidden="true" />
            <div>
              <div className="text-[10px] font-bold tracking-wider uppercase text-slate-300 leading-none">
                Best Score
              </div>
              <div className="font-score text-xl font-black text-[#facc15] leading-tight">
                {save.bestScore.toLocaleString()}
              </div>
            </div>
          </div>
          <div className="w-px h-7 bg-[#2a3b6e]" aria-hidden="true" />
          <div className="flex items-center gap-2">
            <Coins className="w-5 h-5 text-[#fb923c]" aria-hidden="true" />
            <div>
              <div className="text-[10px] font-bold tracking-wider uppercase text-slate-300 leading-none">
                Coins
              </div>
              <div className="font-score text-xl font-black text-[#fde047] leading-tight">
                {save.coins.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={onToggleSfx}
            aria-label={save.settings.sfxEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
            className={`btn-arcade w-11 h-11 rounded-xl border-2 border-[#0b1122] shadow-[0_4px_0_#070b18] flex items-center justify-center ${
              save.settings.sfxEnabled
                ? 'bg-[#22d3ee] text-[#0b1122]'
                : 'bg-[#1e2b54] text-slate-300'
            }`}
          >
            {save.settings.sfxEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={save.settings.musicEnabled ? 'Mute background music' : 'Unmute background music'}
            className={`btn-arcade w-11 h-11 rounded-xl border-2 border-[#0b1122] shadow-[0_4px_0_#070b18] flex items-center justify-center ${
              save.settings.musicEnabled
                ? 'bg-[#a855f7] text-white'
                : 'bg-[#1e2b54] text-slate-300'
            }`}
          >
            {save.settings.musicEnabled ? <Music2 className="w-5 h-5" /> : <Music className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Left-anchored title & menu stack (gives live tumbling ragdoll showcase space on right) */}
      <div className="w-full max-w-[540px] my-auto py-4 pointer-events-auto animate-screen-in">
        {/* Custom SVG Title Emblem */}
        <div className="mb-3 select-none">
          <svg
            viewBox="0 0 540 164"
            className="w-full max-w-[490px] h-auto drop-shadow-[0_8px_0_rgba(7,11,24,0.85)]"
            role="img"
            aria-label="Ragdoll Fall Challenge"
          >
            {/* Tilted energetic backing banner */}
            <polygon
              points="18,18 526,8 514,96 8,108"
              fill="#7c3aed"
              stroke="#0b1122"
              strokeWidth="8"
              strokeLinejoin="round"
            />
            <polygon
              points="28,28 514,20 506,82 22,92"
              fill="#9333ea"
              opacity="0.55"
            />
            <text
              x="268"
              y="74"
              textAnchor="middle"
              fill="#facc15"
              stroke="#0b1122"
              strokeWidth="12"
              paintOrder="stroke fill"
              fontFamily="Arial Rounded MT Bold, Trebuchet MS, system-ui, sans-serif"
              fontWeight="900"
              fontSize="60"
              letterSpacing="2"
              transform="rotate(-1.2 268 62)"
            >
              RAGDOLL FALL
            </text>

            {/* Lower ribbon plaque */}
            <polygon
              points="96,92 454,84 446,148 88,154"
              fill="#fb923c"
              stroke="#0b1122"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <text
              x="270"
              y="132"
              textAnchor="middle"
              fill="#ffffff"
              stroke="#0b1122"
              strokeWidth="9"
              paintOrder="stroke fill"
              fontFamily="Arial Rounded MT Bold, Trebuchet MS, system-ui, sans-serif"
              fontWeight="900"
              fontSize="38"
              letterSpacing="4"
              transform="rotate(-1.2 270 124)"
            >
              CHALLENGE
            </text>
          </svg>
        </div>

        <p className="font-display text-sm sm:text-base font-extrabold tracking-widest uppercase text-[#22d3ee] text-outline-dark mb-6">
          FALL HARD. SCORE BIG. LAUGH LOUD!
        </p>

        {/* Primary Play CTA */}
        <div className="mb-4">
          <button
            type="button"
            data-start="true"
            onClick={onPlay}
            className="btn-arcade animate-pulse-cta w-full sm:w-auto min-w-[260px] h-16 px-10 rounded-2xl bg-[#facc15] text-[#0b1122] font-display text-2xl font-black tracking-wide border-4 border-[#0b1122] shadow-[0_6px_0_#0b1122] flex items-center justify-center gap-3 whitespace-nowrap"
          >
            <Play className="w-7 h-7 fill-[#0b1122]" aria-hidden="true" />
            <span>PLAY</span>
          </button>
        </div>

        {/* Secondary navigation grid (every button fully wired) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-w-[460px]">
          <button
            type="button"
            onClick={() => onOpen('levels')}
            className="btn-arcade h-12 px-3 rounded-xl bg-[#162040] hover:bg-[#1e2d5a] text-white font-display font-bold text-sm border-2 border-[#344985] shadow-[0_4px_0_#070b18] flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Map className="w-4 h-4 text-[#22d3ee]" aria-hidden="true" />
            <span>LEVELS</span>
          </button>
          <button
            type="button"
            onClick={() => onOpen('characters')}
            className="btn-arcade h-12 px-3 rounded-xl bg-[#162040] hover:bg-[#1e2d5a] text-white font-display font-bold text-sm border-2 border-[#344985] shadow-[0_4px_0_#070b18] flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <UserRound className="w-4 h-4 text-[#fb923c]" aria-hidden="true" />
            <span>CHARACTER</span>
          </button>
          <button
            type="button"
            onClick={() => onOpen('shop')}
            className="btn-arcade h-12 px-3 rounded-xl bg-[#162040] hover:bg-[#1e2d5a] text-white font-display font-bold text-sm border-2 border-[#344985] shadow-[0_4px_0_#070b18] flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <ShoppingBag className="w-4 h-4 text-[#facc15]" aria-hidden="true" />
            <span>SHOP</span>
          </button>
          <button
            type="button"
            onClick={() => onOpen('settings')}
            className="btn-arcade h-12 px-3 rounded-xl bg-[#162040] hover:bg-[#1e2d5a] text-white font-display font-bold text-sm border-2 border-[#344985] shadow-[0_4px_0_#070b18] flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-[#a855f7]" aria-hidden="true" />
            <span>SETTINGS</span>
          </button>
          <button
            type="button"
            onClick={() => onOpen('howto')}
            className="btn-arcade col-span-2 h-12 px-3 rounded-xl bg-[#162040] hover:bg-[#1e2d5a] text-white font-display font-bold text-sm border-2 border-[#344985] shadow-[0_4px_0_#070b18] flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4 text-[#fb7185]" aria-hidden="true" />
            <span>HOW TO PLAY</span>
          </button>
        </div>
      </div>

      {/* Flat inline control hint in bottom safe margin */}
      <div className="flex items-center justify-between gap-4 text-xs sm:text-sm font-bold text-slate-200 text-outline-dark">
        <span>Drag to aim &amp; launch · Space Quick Launch · Esc Pause · R Restart</span>
        <span className="hidden sm:inline text-slate-300">
          {save.unlockedLevels.length}/10 Levels Unlocked
        </span>
      </div>
    </div>
  );
}
