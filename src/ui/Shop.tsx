import { useState } from 'react';
import { ArrowLeft, Check, Coins, Sparkles, UserRound, Flame } from 'lucide-react';
import {
  IMPACT_ITEMS,
  SKINS,
  TRAIL_ITEMS,
  type ImpactEffectId,
  type SaveData,
  type SkinId,
  type TrailId,
} from '../game/GameConfig';
import { SkinPreviewCanvas } from './SkinPreviewCanvas';

interface ShopProps {
  save: SaveData;
  onBuySkin: (id: SkinId, price: number) => void;
  onBuyTrail: (id: TrailId, price: number) => void;
  onBuyImpact: (id: ImpactEffectId, price: number) => void;
  onBack: () => void;
}

export function Shop({ save, onBuySkin, onBuyTrail, onBuyImpact, onBack }: ShopProps) {
  const [tab, setTab] = useState<'skins' | 'trails' | 'impacts'>('trails');

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/80">
      <div className="w-full max-w-4xl max-h-[92vh] flex flex-col bg-[#162040] border-4 border-[#0b1122] rounded-3xl p-5 sm:p-7 shadow-[0_10px_0_#070b18] animate-screen-in">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-3xl font-black text-[#facc15] text-outline-dark">
              SHOP
            </h2>
            <p className="text-sm text-slate-300 font-semibold">
              Spend earned coins on skins, trails, and impact bursts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#0e1528] border-2 border-[#facc15] rounded-xl px-4 py-2 flex items-center gap-2">
              <Coins className="w-5 h-5 text-[#facc15]" />
              <span className="font-score text-lg font-black text-[#fde047]">
                {save.coins.toLocaleString()}
              </span>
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

        {/* Category segmented control */}
        <div className="flex items-center gap-2 bg-[#0e1528] p-1.5 rounded-2xl border-2 border-[#2a3b6e] mb-4 w-fit">
          <button
            type="button"
            onClick={() => setTab('skins')}
            className={`px-4 py-2 rounded-xl font-display font-bold text-sm flex items-center gap-1.5 transition-colors ${
              tab === 'skins' ? 'bg-[#fb923c] text-[#0b1122]' : 'text-slate-300 hover:text-white'
            }`}
          >
            <UserRound className="w-4 h-4" />
            <span>Skins</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('trails')}
            className={`px-4 py-2 rounded-xl font-display font-bold text-sm flex items-center gap-1.5 transition-colors ${
              tab === 'trails' ? 'bg-[#22d3ee] text-[#0b1122]' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>Trails</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('impacts')}
            className={`px-4 py-2 rounded-xl font-display font-bold text-sm flex items-center gap-1.5 transition-colors ${
              tab === 'impacts' ? 'bg-[#a855f7] text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Impacts</span>
          </button>
        </div>

        <div className="arcade-scroll grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pr-1">
          {tab === 'skins' &&
            SKINS.map((skin) => {
              const owned = save.unlockedSkins.includes(skin.id);
              const equipped = save.selectedSkin === skin.id;
              const canBuy = save.coins >= skin.unlockCost;
              return (
                <div
                  key={skin.id}
                  className={`rounded-2xl p-4 border-3 flex flex-col justify-between gap-3 ${
                    equipped ? 'bg-[#1c2c58] border-[#facc15]' : 'bg-[#0e1528] border-[#2a3b6e]'
                  }`}
                >
                  <div>
                    <div className="bg-[#0b1122] rounded-xl py-1 mb-2.5">
                      <SkinPreviewCanvas skin={skin} size={88} active={false} />
                    </div>
                    <h3 className="font-display text-lg font-black text-white">{skin.name}</h3>
                    <p className="text-xs text-slate-300 font-semibold">{skin.tagline}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!owned && !canBuy}
                    onClick={() => onBuySkin(skin.id, skin.unlockCost)}
                    className={`btn-arcade h-11 rounded-xl font-display font-black text-sm border-2 border-[#0b1122] flex items-center justify-center gap-1.5 ${
                      equipped
                        ? 'bg-[#34d399] text-[#0b1122]'
                        : owned
                          ? 'bg-[#22d3ee] text-[#0b1122]'
                          : canBuy
                            ? 'bg-[#facc15] text-[#0b1122]'
                            : 'bg-[#243154] text-slate-400'
                    }`}
                  >
                    {equipped ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>EQUIPPED</span>
                      </>
                    ) : owned ? (
                      <span>EQUIP</span>
                    ) : (
                      <>
                        <Coins className="w-4 h-4" />
                        <span>{skin.unlockCost}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}

          {tab === 'trails' &&
            TRAIL_ITEMS.map((item) => {
              const id = item.id as TrailId;
              const owned = save.ownedTrails.includes(id);
              const equipped = save.selectedTrail === id;
              const canBuy = save.coins >= item.price;
              return (
                <div
                  key={id}
                  className={`rounded-2xl p-4 border-3 flex flex-col justify-between gap-3 ${
                    equipped ? 'bg-[#1c2c58] border-[#22d3ee]' : 'bg-[#0e1528] border-[#2a3b6e]'
                  }`}
                >
                  <div>
                    <div
                      className="h-16 rounded-xl border-2 border-[#0b1122] mb-3 flex items-center justify-center"
                      style={{
                        background: `linear-gradient(90deg, ${item.secondaryColor}, ${item.color})`,
                      }}
                    >
                      <Flame className="w-8 h-8 text-white drop-shadow-[0_2px_0_#0b1122]" />
                    </div>
                    <h3 className="font-display text-lg font-black text-white">{item.name}</h3>
                    <p className="text-xs text-slate-300 font-semibold mt-0.5">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!owned && !canBuy}
                    onClick={() => onBuyTrail(id, item.price)}
                    className={`btn-arcade h-11 rounded-xl font-display font-black text-sm border-2 border-[#0b1122] flex items-center justify-center gap-1.5 ${
                      equipped
                        ? 'bg-[#34d399] text-[#0b1122]'
                        : owned
                          ? 'bg-[#22d3ee] text-[#0b1122]'
                          : canBuy
                            ? 'bg-[#facc15] text-[#0b1122]'
                            : 'bg-[#243154] text-slate-400'
                    }`}
                  >
                    {equipped ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>EQUIPPED</span>
                      </>
                    ) : owned ? (
                      <span>EQUIP</span>
                    ) : (
                      <>
                        <Coins className="w-4 h-4" />
                        <span>{item.price}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}

          {tab === 'impacts' &&
            IMPACT_ITEMS.map((item) => {
              const id = item.id as ImpactEffectId;
              const owned = save.ownedImpacts.includes(id);
              const equipped = save.selectedImpact === id;
              const canBuy = save.coins >= item.price;
              return (
                <div
                  key={id}
                  className={`rounded-2xl p-4 border-3 flex flex-col justify-between gap-3 ${
                    equipped ? 'bg-[#1c2c58] border-[#a855f7]' : 'bg-[#0e1528] border-[#2a3b6e]'
                  }`}
                >
                  <div>
                    <div
                      className="h-16 rounded-xl border-2 border-[#0b1122] mb-3 flex items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${item.color}, ${item.secondaryColor})`,
                      }}
                    >
                      <Sparkles className="w-8 h-8 text-[#0b1122]" />
                    </div>
                    <h3 className="font-display text-lg font-black text-white">{item.name}</h3>
                    <p className="text-xs text-slate-300 font-semibold mt-0.5">{item.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!owned && !canBuy}
                    onClick={() => onBuyImpact(id, item.price)}
                    className={`btn-arcade h-11 rounded-xl font-display font-black text-sm border-2 border-[#0b1122] flex items-center justify-center gap-1.5 ${
                      equipped
                        ? 'bg-[#34d399] text-[#0b1122]'
                        : owned
                          ? 'bg-[#22d3ee] text-[#0b1122]'
                          : canBuy
                            ? 'bg-[#facc15] text-[#0b1122]'
                            : 'bg-[#243154] text-slate-400'
                    }`}
                  >
                    {equipped ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>EQUIPPED</span>
                      </>
                    ) : owned ? (
                      <span>EQUIP</span>
                    ) : (
                      <>
                        <Coins className="w-4 h-4" />
                        <span>{item.price}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
