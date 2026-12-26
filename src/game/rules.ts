import {
  DEFAULT_SETTINGS,
  IMPACT_ITEMS,
  PHYSICS_CONFIG,
  PIXELS_PER_METER,
  SAVE_VERSION,
  SCORE_VALUES,
  SKINS,
  TRAIL_ITEMS,
  type ImpactEffectId,
  type LaunchVector,
  type SaveData,
  type SkinId,
  type TrailId,
} from './GameConfig';

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

export function getComboMultiplier(consecutiveEvents: number): number {
  if (consecutiveEvents >= 4) return 4;
  if (consecutiveEvents === 3) return 3;
  if (consecutiveEvents === 2) return 2;
  return 1;
}

export function calculateEventScore(basePoints: number, consecutiveEvents: number): number {
  const safeBase = Math.max(0, Math.round(basePoints));
  return safeBase * getComboMultiplier(consecutiveEvents);
}

export function getPerformanceRating(score: number): string {
  const s = Math.max(0, score);
  if (s >= 4000) return 'LEGENDARY RAGDOLL';
  if (s >= 2000) return 'PROFESSIONAL CRASHER';
  if (s >= 1000) return 'CHAOS MASTER';
  if (s >= 500) return 'BOUNCE BEGINNER';
  return 'ROOKIE FALLER';
}

export function pixelsToMeters(pixels: number): number {
  return Math.max(0, Math.floor(pixels / PIXELS_PER_METER));
}

export function computeStarRating(
  score: number,
  completed: boolean,
  targetScores: [number, number, number],
): number {
  if (!completed) return 0;
  let stars = 1;
  if (score >= targetScores[1]) stars = 2;
  if (score >= targetScores[2]) stars = 3;
  return stars;
}

export function computeLaunchVector(
  dragDx: number,
  dragDy: number,
  sensitivity = 1.0,
  maxDrag = PHYSICS_CONFIG.maxDragDistance,
  maxSpeed = PHYSICS_CONFIG.maxLaunchSpeed,
): LaunchVector {
  // Slingshot: dragging back/up aims opposite direction
  const sens = clamp(sensitivity, 0.5, 1.8);
  const rawX = -dragDx * sens;
  const rawY = -dragDy * sens;
  const rawLen = Math.hypot(rawX, rawY);

  if (rawLen < 2) {
    // Default gentle forward-right arc if player taps/uses Space without dragging
    const defaultAngle = 0.65;
    const defaultPower = 0.62;
    return {
      vx: Math.cos(defaultAngle) * maxSpeed * defaultPower,
      vy: Math.sin(defaultAngle) * maxSpeed * defaultPower * 0.45,
      power: defaultPower,
      angle: defaultAngle,
    };
  }

  const normalized = clamp(rawLen / maxDrag, PHYSICS_CONFIG.minLaunchPower, PHYSICS_CONFIG.maxLaunchPower);
  const ux = rawX / rawLen;
  const uy = rawY / rawLen;

  // Keep launch usable so players can't accidentally shoot straight into the ceiling endlessly
  const clampedUy = clamp(uy, -0.58, 0.96);
  const len2 = Math.hypot(ux, clampedUy) || 1;
  const fx = ux / len2;
  const fy = clampedUy / len2;

  const speed = normalized * maxSpeed;
  return {
    vx: fx * speed,
    vy: fy * speed,
    power: normalized,
    angle: Math.atan2(fy, fx),
  };
}

export function computeCoinsEarned(
  distanceMeters: number,
  score: number,
  completed: boolean,
  levelCoinReward: number,
  collectedCoins: number,
  firstCompletion: boolean,
): number {
  const distanceBonus = Math.floor(distanceMeters / 12);
  const scoreBonus = Math.floor(score / 180);
  const completionBonus = completed
    ? firstCompletion
      ? levelCoinReward
      : Math.round(levelCoinReward * 0.45)
    : 0;
  return Math.max(0, collectedCoins + distanceBonus + scoreBonus + completionBonus);
}

export function createDefaultSaveData(): SaveData {
  return {
    version: SAVE_VERSION,
    bestScore: 0,
    coins: 120,
    unlockedLevels: [1],
    levelProgress: {},
    unlockedSkins: ['classic'],
    selectedSkin: 'classic',
    ownedTrails: ['none'],
    selectedTrail: 'none',
    ownedImpacts: ['classic'],
    selectedImpact: 'classic',
    settings: { ...DEFAULT_SETTINGS },
  };
}

const VALID_SKIN_IDS = new Set<SkinId>(SKINS.map((s) => s.id));
const VALID_TRAIL_IDS = new Set<TrailId>(TRAIL_ITEMS.map((t) => t.id as TrailId));
const VALID_IMPACT_IDS = new Set<ImpactEffectId>(IMPACT_ITEMS.map((i) => i.id as ImpactEffectId));

export function sanitizeSaveData(raw: unknown): SaveData {
  const base = createDefaultSaveData();
  if (!raw || typeof raw !== 'object') return base;

  const obj = raw as Partial<SaveData>;

  const bestScore =
    typeof obj.bestScore === 'number' && Number.isFinite(obj.bestScore) && obj.bestScore >= 0
      ? Math.floor(obj.bestScore)
      : 0;

  const coins =
    typeof obj.coins === 'number' && Number.isFinite(obj.coins) && obj.coins >= 0
      ? Math.floor(obj.coins)
      : base.coins;

  const unlockedLevelsSet = new Set<number>([1]);
  if (Array.isArray(obj.unlockedLevels)) {
    for (const lv of obj.unlockedLevels) {
      if (typeof lv === 'number' && Number.isInteger(lv) && lv >= 1 && lv <= 10) {
        unlockedLevelsSet.add(lv);
      }
    }
  }

  const levelProgress: SaveData['levelProgress'] = {};
  if (obj.levelProgress && typeof obj.levelProgress === 'object') {
    for (const [k, v] of Object.entries(obj.levelProgress)) {
      const id = Number(k);
      if (Number.isInteger(id) && id >= 1 && id <= 10 && v && typeof v === 'object') {
        const entry = v as unknown as Record<string, unknown>;
        levelProgress[id] = {
          completed: Boolean(entry.completed),
          bestScore:
            typeof entry.bestScore === 'number' && Number.isFinite(entry.bestScore)
              ? Math.max(0, Math.floor(entry.bestScore))
              : 0,
          bestDistance:
            typeof entry.bestDistance === 'number' && Number.isFinite(entry.bestDistance)
              ? Math.max(0, Math.floor(entry.bestDistance))
              : 0,
          stars:
            typeof entry.stars === 'number' && Number.isFinite(entry.stars)
              ? clamp(Math.floor(entry.stars), 0, 3)
              : 0,
        };
      }
    }
  }

  const unlockedSkinsSet = new Set<SkinId>(['classic']);
  if (Array.isArray(obj.unlockedSkins)) {
    for (const s of obj.unlockedSkins) {
      if (typeof s === 'string' && VALID_SKIN_IDS.has(s as SkinId)) {
        unlockedSkinsSet.add(s as SkinId);
      }
    }
  }

  const selectedSkin: SkinId =
    typeof obj.selectedSkin === 'string' &&
    VALID_SKIN_IDS.has(obj.selectedSkin as SkinId) &&
    unlockedSkinsSet.has(obj.selectedSkin as SkinId)
      ? (obj.selectedSkin as SkinId)
      : 'classic';

  const ownedTrailsSet = new Set<TrailId>(['none']);
  if (Array.isArray(obj.ownedTrails)) {
    for (const t of obj.ownedTrails) {
      if (typeof t === 'string' && VALID_TRAIL_IDS.has(t as TrailId)) {
        ownedTrailsSet.add(t as TrailId);
      }
    }
  }

  const selectedTrail: TrailId =
    typeof obj.selectedTrail === 'string' &&
    VALID_TRAIL_IDS.has(obj.selectedTrail as TrailId) &&
    ownedTrailsSet.has(obj.selectedTrail as TrailId)
      ? (obj.selectedTrail as TrailId)
      : 'none';

  const ownedImpactsSet = new Set<ImpactEffectId>(['classic']);
  if (Array.isArray(obj.ownedImpacts)) {
    for (const i of obj.ownedImpacts) {
      if (typeof i === 'string' && VALID_IMPACT_IDS.has(i as ImpactEffectId)) {
        ownedImpactsSet.add(i as ImpactEffectId);
      }
    }
  }

  const selectedImpact: ImpactEffectId =
    typeof obj.selectedImpact === 'string' &&
    VALID_IMPACT_IDS.has(obj.selectedImpact as ImpactEffectId) &&
    ownedImpactsSet.has(obj.selectedImpact as ImpactEffectId)
      ? (obj.selectedImpact as ImpactEffectId)
      : 'classic';

  const s = (obj.settings ?? {}) as Partial<SaveData['settings']>;
  const quality =
    s.graphicsQuality === 'low' || s.graphicsQuality === 'medium' || s.graphicsQuality === 'high'
      ? s.graphicsQuality
      : DEFAULT_SETTINGS.graphicsQuality;

  return {
    version: SAVE_VERSION,
    bestScore,
    coins,
    unlockedLevels: Array.from(unlockedLevelsSet).sort((a, b) => a - b),
    levelProgress,
    unlockedSkins: Array.from(unlockedSkinsSet),
    selectedSkin,
    ownedTrails: Array.from(ownedTrailsSet),
    selectedTrail,
    ownedImpacts: Array.from(ownedImpactsSet),
    selectedImpact,
    settings: {
      musicVolume: clamp(typeof s.musicVolume === 'number' ? s.musicVolume : DEFAULT_SETTINGS.musicVolume, 0, 1),
      sfxVolume: clamp(typeof s.sfxVolume === 'number' ? s.sfxVolume : DEFAULT_SETTINGS.sfxVolume, 0, 1),
      musicEnabled: typeof s.musicEnabled === 'boolean' ? s.musicEnabled : DEFAULT_SETTINGS.musicEnabled,
      sfxEnabled: typeof s.sfxEnabled === 'boolean' ? s.sfxEnabled : DEFAULT_SETTINGS.sfxEnabled,
      particlesEnabled:
        typeof s.particlesEnabled === 'boolean' ? s.particlesEnabled : DEFAULT_SETTINGS.particlesEnabled,
      screenShakeEnabled:
        typeof s.screenShakeEnabled === 'boolean' ? s.screenShakeEnabled : DEFAULT_SETTINGS.screenShakeEnabled,
      graphicsQuality: quality,
      controlSensitivity: clamp(
        typeof s.controlSensitivity === 'number' ? s.controlSensitivity : DEFAULT_SETTINGS.controlSensitivity,
        0.5,
        1.8,
      ),
    },
  };
}

export function canUnlockSkinByMilestone(save: SaveData, skinId: SkinId): boolean {
  const skin = SKINS.find((s) => s.id === skinId);
  if (!skin) return false;
  if (skin.unlockType === 'free') return true;
  if (skin.unlockType === 'score' && skin.unlockScore !== undefined) {
    return save.bestScore >= skin.unlockScore;
  }
  if (skin.unlockType === 'level' && skin.unlockLevel !== undefined) {
    return Boolean(save.levelProgress[skin.unlockLevel]?.completed);
  }
  return false;
}

export function unlockEligibleSkins(save: SaveData): SkinId[] {
  const newlyUnlocked: SkinId[] = [];
  for (const skin of SKINS) {
    if (!save.unlockedSkins.includes(skin.id) && canUnlockSkinByMilestone(save, skin.id)) {
      save.unlockedSkins.push(skin.id);
      newlyUnlocked.push(skin.id);
    }
  }
  return newlyUnlocked;
}

export function canAfford(coins: number, price: number): boolean {
  return Number.isFinite(coins) && Number.isFinite(price) && price >= 0 && coins >= price;
}

export function isCollisionCoolingDown(
  lastTimeMs: number | undefined,
  nowMs: number,
  cooldownMs = PHYSICS_CONFIG.collisionCooldownMs,
): boolean {
  if (lastTimeMs === undefined) return false;
  return nowMs - lastTimeMs < cooldownMs;
}

export function getLevelUnlockSummary(levelId: number, totalLevels = 10): string {
  if (levelId <= 1) return 'Unlocked';
  return `Clear Level ${Math.min(totalLevels, levelId - 1)}`;
}

export function calculateFinishScoreBonus(completed: boolean): number {
  return completed ? SCORE_VALUES.levelComplete : 0;
}
