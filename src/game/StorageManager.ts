import {
  STORAGE_KEY,
  type ImpactEffectId,
  type SaveData,
  type SkinId,
  type TrailId,
} from './GameConfig';
import {
  canAfford,
  createDefaultSaveData,
  sanitizeSaveData,
  unlockEligibleSkins,
} from './rules';

export class StorageManager {
  private data: SaveData;

  constructor() {
    this.data = this.load();
  }

  public getData(): SaveData {
    return this.data;
  }

  public load(): SaveData {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultSaveData();
      const parsed = JSON.parse(raw);
      const sanitized = sanitizeSaveData(parsed);
      unlockEligibleSkins(sanitized);
      return sanitized;
    } catch {
      return createDefaultSaveData();
    }
  }

  public save(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore quota or private mode storage restrictions
    }
  }

  public updateSettings(patch: Partial<SaveData['settings']>): SaveData['settings'] {
    this.data.settings = { ...this.data.settings, ...patch };
    this.data = sanitizeSaveData(this.data);
    this.save();
    return this.data.settings;
  }

  public recordRun(result: {
    levelId: number;
    score: number;
    distance: number;
    completed: boolean;
    stars: number;
    coinsEarned: number;
  }): { isNewRecord: boolean; newlyUnlockedSkins: SkinId[]; nextLevelUnlocked: number | null } {
    const isNewRecord = result.score > this.data.bestScore;
    if (isNewRecord) {
      this.data.bestScore = Math.floor(result.score);
    }

    this.data.coins += Math.max(0, Math.floor(result.coinsEarned));

    const prev = this.data.levelProgress[result.levelId];
    this.data.levelProgress[result.levelId] = {
      completed: Boolean(prev?.completed || result.completed),
      bestScore: Math.max(prev?.bestScore ?? 0, Math.floor(result.score)),
      bestDistance: Math.max(prev?.bestDistance ?? 0, Math.floor(result.distance)),
      stars: Math.max(prev?.stars ?? 0, result.stars),
    };

    let nextLevelUnlocked: number | null = null;
    if (result.completed && result.levelId < 10) {
      const nextLv = result.levelId + 1;
      if (!this.data.unlockedLevels.includes(nextLv)) {
        this.data.unlockedLevels.push(nextLv);
        this.data.unlockedLevels.sort((a, b) => a - b);
        nextLevelUnlocked = nextLv;
      }
    }

    const newlyUnlockedSkins = unlockEligibleSkins(this.data);
    this.save();
    return { isNewRecord, newlyUnlockedSkins, nextLevelUnlocked };
  }

  public selectSkin(skinId: SkinId): boolean {
    if (!this.data.unlockedSkins.includes(skinId)) return false;
    this.data.selectedSkin = skinId;
    this.save();
    return true;
  }

  public buySkin(skinId: SkinId, price: number): boolean {
    if (this.data.unlockedSkins.includes(skinId)) {
      this.data.selectedSkin = skinId;
      this.save();
      return true;
    }
    if (!canAfford(this.data.coins, price)) return false;
    this.data.coins -= price;
    this.data.unlockedSkins.push(skinId);
    this.data.selectedSkin = skinId;
    this.save();
    return true;
  }

  public buyOrEquipTrail(id: TrailId, price: number): boolean {
    if (this.data.ownedTrails.includes(id)) {
      this.data.selectedTrail = id;
      this.save();
      return true;
    }
    if (!canAfford(this.data.coins, price)) return false;
    this.data.coins -= price;
    this.data.ownedTrails.push(id);
    this.data.selectedTrail = id;
    this.save();
    return true;
  }

  public buyOrEquipImpact(id: ImpactEffectId, price: number): boolean {
    if (this.data.ownedImpacts.includes(id)) {
      this.data.selectedImpact = id;
      this.save();
      return true;
    }
    if (!canAfford(this.data.coins, price)) return false;
    this.data.coins -= price;
    this.data.ownedImpacts.push(id);
    this.data.selectedImpact = id;
    this.save();
    return true;
  }

  public isLevelUnlocked(levelId: number): boolean {
    return this.data.unlockedLevels.includes(levelId);
  }

  public resetProgress(): void {
    this.data = createDefaultSaveData();
    this.save();
  }
}
