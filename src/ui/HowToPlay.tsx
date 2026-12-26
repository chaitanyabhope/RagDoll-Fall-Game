import { ArrowLeft, MousePointerClick, Sparkles, Bomb, Flame, Keyboard } from 'lucide-react';

interface HowToPlayProps {
  onBack: () => void;
}

export function HowToPlay({ onBack }: HowToPlayProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/80">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#162040] border-4 border-[#0b1122] rounded-3xl p-5 sm:p-7 shadow-[0_10px_0_#070b18] animate-screen-in">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-3xl font-black text-[#facc15] text-outline-dark">
              HOW TO PLAY
            </h2>
            <p className="text-sm text-slate-300 font-semibold">
              Launch hard, rack up wild combos, and hit the finish pad.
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

        <div className="arcade-scroll space-y-3 pr-1">
          <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-2xl p-4 flex gap-3.5 items-start">
            <div className="w-11 h-11 rounded-xl bg-[#22d3ee]/20 text-[#22d3ee] flex items-center justify-center shrink-0">
              <MousePointerClick className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-black text-white">1. Pull Back &amp; Launch</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Click or touch anywhere on screen, drag back like a slingshot to aim direction and strength, then release to hurl your ragdoll into the course.
              </p>
            </div>
          </div>

          <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-2xl p-4 flex gap-3.5 items-start">
            <div className="w-11 h-11 rounded-xl bg-[#facc15]/20 text-[#facc15] flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-black text-white">2. Chain Combos for Big Scores</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Earn points for distance (+1/m), bounces (+25), hard impacts (+50), close calls near spikes (+75), and full 360° spins (+100). Chain events fast to reach a x4 combo multiplier!
              </p>
            </div>
          </div>

          <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-2xl p-4 flex gap-3.5 items-start">
            <div className="w-11 h-11 rounded-xl bg-[#f43f5e]/20 text-[#fb7185] flex items-center justify-center shrink-0">
              <Bomb className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-black text-white">3. Interactive Obstacles &amp; Chaos</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Springboards and trampolines rocket you skyward, fans push you sideways, TNT barrels trigger chain explosions, rubber ducks squeak, banana peels spin you out, and red spikes end your run immediately.
              </p>
            </div>
          </div>

          <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-2xl p-4 flex gap-3.5 items-start">
            <div className="w-11 h-11 rounded-xl bg-[#a855f7]/20 text-[#e879f9] flex items-center justify-center shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-black text-white">4. Collect Coins &amp; Unlock Gear</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Complete levels to unlock all 10 courses and earn coins. Spend coins in the Shop to unlock new ragdoll skins, speed trails, and cartoon impact bursts.
              </p>
            </div>
          </div>

          <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-2xl p-4 flex gap-3.5 items-start">
            <div className="w-11 h-11 rounded-xl bg-[#34d399]/20 text-[#34d399] flex items-center justify-center shrink-0">
              <Keyboard className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-black text-white">5. Keyboard Shortcuts</h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Space launches right away · Esc or P pauses · R restarts the level · M toggles sound effects.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
