import { ArrowLeft, Check, Coins, Lock } from 'lucide-react';
import { SKINS, type SaveData, type SkinId } from '../game/GameConfig';
import { SkinPreviewCanvas } from './SkinPreviewCanvas';

interface CharacterSelectProps {
  save: SaveData;
  onSelect: (skinId: SkinId) => void;
  onBuy: (skinId: SkinId, price: number) => void;
  onBack: () => void;
}

export function CharacterSelect({ save, onSelect, onBuy, onBack }: CharacterSelectProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/80">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#162040] border-4 border-[#0b1122] rounded-3xl p-5 sm:p-7 shadow-[0_10px_0_#070b18] animate-screen-in">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-3xl font-black text-[#fb923c] text-outline-dark">
              CHARACTERS
            </h2>
            <p className="text-sm text-slate-300 font-semibold">
              Pick your ragdoll dummy or unlock new legends.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-[#0e1528] border-2 border-[#2a3b6e] rounded-xl px-3.5 py-2 flex items-center gap-2">
              <Coins className="w-4 h-4 text-[#facc15]" />
              <span className="font-score font-black text-[#fde047]">{save.coins.toLocaleString()}</span>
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
        </div>

        <div className="arcade-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pr-1">
          {SKINS.map((skin) => {
            const owned = save.unlockedSkins.includes(skin.id);
            const selected = save.selectedSkin === skin.id;
            const affordable = save.coins >= skin.unlockCost;

            return (
              <div
                key={skin.id}
                className={`rounded-2xl p-4 border-3 flex flex-col justify-between gap-3 ${
                  selected
                    ? 'bg-[#1c2c58] border-[#facc15]'
                    : 'bg-[#0e1528] border-[#2a3b6e]'
                }`}
              >
                <div>
                  <div className="bg-[#0b1122] rounded-2xl py-2 mb-3 border border-[#243563]">
                    <SkinPreviewCanvas
                      skin={skin}
                      size={108}
                      expression={selected ? 'happy' : owned ? 'normal' : 'shocked'}
                    />
                  </div>
                  <h3 className="font-display text-xl font-black text-white">{skin.name}</h3>
                  <p className="text-xs text-slate-300 font-semibold mt-0.5 leading-snug">
                    {skin.tagline}
                  </p>
                </div>

                <div className="space-y-2">
                  {!owned && (
                    <div className="text-[11px] font-bold text-[#22d3ee]">
                      {skin.unlockRequirementText}
                    </div>
                  )}
                  {owned ? (
                    <button
                      type="button"
                      onClick={() => onSelect(skin.id)}
                      className={`btn-arcade w-full h-11 rounded-xl font-display font-black text-sm border-2 border-[#0b1122] flex items-center justify-center gap-2 ${
                        selected
                          ? 'bg-[#34d399] text-[#0b1122]'
                          : 'bg-[#22d3ee] text-[#0b1122]'
                      }`}
                    >
                      {selected ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>SELECTED</span>
                        </>
                      ) : (
                        <span>EQUIP</span>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!affordable}
                      onClick={() => onBuy(skin.id, skin.unlockCost)}
                      className={`btn-arcade w-full h-11 rounded-xl font-display font-black text-sm border-2 border-[#0b1122] flex items-center justify-center gap-2 ${
                        affordable
                          ? 'bg-[#facc15] text-[#0b1122]'
                          : 'bg-[#243154] text-slate-400'
                      }`}
                    >
                      {affordable ? <Coins className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                      <span>{skin.unlockCost} COINS</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
