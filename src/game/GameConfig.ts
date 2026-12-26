export type GameScreen =
  | 'loading'
  | 'title'
  | 'playing'
  | 'paused'
  | 'gameover'
  | 'levelcomplete'
  | 'levels'
  | 'characters'
  | 'shop'
  | 'settings'
  | 'howto';

export type FacialExpression = 'normal' | 'shocked' | 'dizzy' | 'happy' | 'ko';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type TrailId = 'none' | 'spark' | 'cyan_ribbon' | 'rainbow' | 'flame' | 'stars';
export type ImpactEffectId = 'classic' | 'confetti' | 'plasma' | 'comic_pop' | 'golden';

export type SkinId = 'classic' | 'ninja' | 'robot' | 'alien' | 'banana';

export interface RagdollSkin {
  id: SkinId;
  name: string;
  tagline: string;
  headColor: string;
  torsoColor: string;
  armColor: string;
  legColor: string;
  accentColor: string;
  outlineColor: string;
  jointColor: string;
  unlockType: 'free' | 'coins' | 'score' | 'level';
  unlockCost: number;
  unlockRequirementText: string;
  unlockScore?: number;
  unlockLevel?: number;
}

export interface CosmeticItem {
  id: TrailId | ImpactEffectId;
  category: 'trail' | 'impact';
  name: string;
  description: string;
  price: number;
  color: string;
  secondaryColor: string;
}

export interface GameSettings {
  musicVolume: number;
  sfxVolume: number;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  particlesEnabled: boolean;
  screenShakeEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  controlSensitivity: number;
}

export interface LevelProgress {
  completed: boolean;
  bestScore: number;
  bestDistance: number;
  stars: number;
}

export interface SaveData {
  version: number;
  bestScore: number;
  coins: number;
  unlockedLevels: number[];
  levelProgress: Record<number, LevelProgress>;
  unlockedSkins: SkinId[];
  selectedSkin: SkinId;
  ownedTrails: TrailId[];
  selectedTrail: TrailId;
  ownedImpacts: ImpactEffectId[];
  selectedImpact: ImpactEffectId;
  settings: GameSettings;
}

export interface ScoreEvent {
  id: number;
  text: string;
  points: number;
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
  vy: number;
  scale: number;
}

export interface RunStats {
  levelId: number;
  levelName: string;
  score: number;
  bestScoreBefore: number;
  isNewRecord: boolean;
  distance: number;
  totalCourseDistance: number;
  progressPct: number;
  collisions: number;
  bounces: number;
  rotations: number;
  nearMisses: number;
  bestCombo: number;
  coinsEarned: number;
  rating: string;
  completed: boolean;
  finishReason: 'finish' | 'spikes' | 'stopped' | 'oob';
  stars: number;
  elapsedSeconds: number;
}

export interface HudSnapshot {
  screen: GameScreen;
  levelId: number;
  levelName: string;
  score: number;
  bestScore: number;
  distance: number;
  totalDistance: number;
  progressPct: number;
  combo: number;
  comboTimerPct: number;
  coins: number;
  phase: 'aim' | 'falling' | 'finished';
  launchPowerPct: number;
  muted: boolean;
  musicMuted: boolean;
}

export type ObstacleType =
  | 'platform'
  | 'wall'
  | 'ramp'
  | 'pillar'
  | 'bumper'
  | 'spikes'
  | 'rotating_bar'
  | 'moving_platform'
  | 'springboard'
  | 'trampoline'
  | 'bouncy_ball'
  | 'barrel'
  | 'wheel'
  | 'pendulum'
  | 'hammer'
  | 'falling_platform'
  | 'push_block'
  | 'rubber_duck'
  | 'boxing_glove'
  | 'banana_peel'
  | 'fan'
  | 'bowling_ball'
  | 'inflatable';

export interface ObstacleDef {
  id?: string;
  type: ObstacleType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number;
  angle?: number;
  color?: string;
  // Motion / behavior config
  speed?: number;
  moveX?: number;
  moveY?: number;
  phase?: number;
  power?: number;
  swingArc?: number;
  armLength?: number;
  direction?: 1 | -1;
  range?: number;
  forceX?: number;
  forceY?: number;
  hitSide?: 'left' | 'right';
}

export interface CoinPickupDef {
  x: number;
  y: number;
  value?: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme';
  worldWidth: number;
  worldHeight: number;
  spawnX: number;
  spawnY: number;
  finishY: number;
  finishX?: number;
  finishWidth?: number;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  accentColor: string;
  targetScores: [number, number, number];
  coinReward: number;
  obstacles: ObstacleDef[];
  coins: CoinPickupDef[];
}

export interface LaunchVector {
  vx: number;
  vy: number;
  power: number;
  angle: number;
}

export const STORAGE_KEY = 'ragdoll_fall_challenge_save_v1';
export const SAVE_VERSION = 1;
export const WORLD_WIDTH = 900;
export const PIXELS_PER_METER = 22;

export const SKINS: RagdollSkin[] = [
  {
    id: 'classic',
    name: 'Classic Dummy',
    tagline: 'Test-facility legend with maximum flop.',
    headColor: '#fb923c',
    torsoColor: '#22d3ee',
    armColor: '#fb923c',
    legColor: '#facc15',
    accentColor: '#f43f5e',
    outlineColor: '#0f172a',
    jointColor: '#ffffff',
    unlockType: 'free',
    unlockCost: 0,
    unlockRequirementText: 'Unlocked by default',
  },
  {
    id: 'ninja',
    name: 'Ninja Dummy',
    tagline: 'Silent fall. Very loud bounces.',
    headColor: '#1e293b',
    torsoColor: '#312e81',
    armColor: '#334155',
    legColor: '#0f172a',
    accentColor: '#fb7185',
    outlineColor: '#020617',
    jointColor: '#f43f5e',
    unlockType: 'score',
    unlockCost: 220,
    unlockScore: 1000,
    unlockRequirementText: 'Score 1,000 pts or 220 coins',
  },
  {
    id: 'robot',
    name: 'Robot Dummy',
    tagline: 'Precision-engineered to clang into everything.',
    headColor: '#cbd5e1',
    torsoColor: '#0284c7',
    armColor: '#94a3b8',
    legColor: '#64748b',
    accentColor: '#facc15',
    outlineColor: '#0b1122',
    jointColor: '#22d3ee',
    unlockType: 'level',
    unlockCost: 360,
    unlockLevel: 3,
    unlockRequirementText: 'Clear Level 3 or 360 coins',
  },
  {
    id: 'alien',
    name: 'Alien Dummy',
    tagline: 'Came from orbit strictly to belly-flop.',
    headColor: '#4ade80',
    torsoColor: '#7c3aed',
    armColor: '#22c55e',
    legColor: '#a855f7',
    accentColor: '#22d3ee',
    outlineColor: '#0b1122',
    jointColor: '#e879f9',
    unlockType: 'level',
    unlockCost: 520,
    unlockLevel: 6,
    unlockRequirementText: 'Clear Level 6 or 520 coins',
  },
  {
    id: 'banana',
    name: 'Banana Dummy',
    tagline: 'High potassium. Zero stability.',
    headColor: '#facc15',
    torsoColor: '#eab308',
    armColor: '#fde047',
    legColor: '#ca8a04',
    accentColor: '#78350f',
    outlineColor: '#451a03',
    jointColor: '#fef08a',
    unlockType: 'coins',
    unlockCost: 700,
    unlockRequirementText: '700 coins in Shop',
  },
];

export const TRAIL_ITEMS: CosmeticItem[] = [
  {
    id: 'none',
    category: 'trail',
    name: 'Clean Air',
    description: 'Pure ragdoll motion with no extra trail.',
    price: 0,
    color: '#94a3b8',
    secondaryColor: '#475569',
  },
  {
    id: 'spark',
    category: 'trail',
    name: 'Arcade Sparks',
    description: 'Crisp orange streaks when tumbling fast.',
    price: 120,
    color: '#fb923c',
    secondaryColor: '#facc15',
  },
  {
    id: 'cyan_ribbon',
    category: 'trail',
    name: 'Turbo Ribbon',
    description: 'Smooth cyan speed ribbon tracking your arc.',
    price: 220,
    color: '#22d3ee',
    secondaryColor: '#38bdf8',
  },
  {
    id: 'stars',
    category: 'trail',
    name: 'Starlight Trail',
    description: 'Twinkling cartoon stars follow every spin.',
    price: 340,
    color: '#facc15',
    secondaryColor: '#fde047',
  },
  {
    id: 'flame',
    category: 'trail',
    name: 'Comet Flame',
    description: 'Hot ember stream for high-velocity drops.',
    price: 460,
    color: '#f43f5e',
    secondaryColor: '#fb923c',
  },
  {
    id: 'rainbow',
    category: 'trail',
    name: 'Spectrum Drift',
    description: 'Multi-hue arcade ribbon on every bounce.',
    price: 600,
    color: '#a855f7',
    secondaryColor: '#22d3ee',
  },
];

export const IMPACT_ITEMS: CosmeticItem[] = [
  {
    id: 'classic',
    category: 'impact',
    name: 'Classic Burst',
    description: 'Standard cartoon sparks and dust puffs.',
    price: 0,
    color: '#facc15',
    secondaryColor: '#ffffff',
  },
  {
    id: 'confetti',
    category: 'impact',
    name: 'Confetti Pop',
    description: 'Party strips explode on heavy collisions.',
    price: 180,
    color: '#fb7185',
    secondaryColor: '#22d3ee',
  },
  {
    id: 'plasma',
    category: 'impact',
    name: 'Electric Ring',
    description: 'Expanding cyan shockwaves on bumper hits.',
    price: 300,
    color: '#22d3ee',
    secondaryColor: '#7c3aed',
  },
  {
    id: 'comic_pop',
    category: 'impact',
    name: 'Comic Pow',
    description: 'Bold starburst flashes and comic rings.',
    price: 420,
    color: '#f97316',
    secondaryColor: '#facc15',
  },
  {
    id: 'golden',
    category: 'impact',
    name: 'Gold Rush',
    description: 'Shimmering golden shards on every trick.',
    price: 550,
    color: '#facc15',
    secondaryColor: '#f59e0b',
  },
];

export const DEFAULT_SETTINGS: GameSettings = {
  musicVolume: 0.4,
  sfxVolume: 0.72,
  musicEnabled: true,
  sfxEnabled: true,
  particlesEnabled: true,
  screenShakeEnabled: true,
  graphicsQuality: 'high',
  controlSensitivity: 1.0,
};

export const SCORE_VALUES = {
  perMeter: 1,
  lightBounce: 25,
  strongImpact: 50,
  fullRotation: 100,
  nearMiss: 75,
  levelComplete: 500,
  springBounce: 40,
  barrelBlast: 90,
  funnyHit: 60,
  coinValue: 10,
} as const;

export const PHYSICS_CONFIG = {
  gravityY: 1.28,
  fixedDeltaMs: 1000 / 60,
  maxFrameDtSec: 0.05,
  positionIterations: 8,
  velocityIterations: 6,
  constraintIterations: 4,
  ragdollDensity: 0.0022,
  ragdollFriction: 0.45,
  ragdollFrictionAir: 0.009,
  ragdollRestitution: 0.36,
  maxSpeed: 32,
  maxAngularVelocity: 0.38,
  minLaunchPower: 0.25,
  maxLaunchPower: 1.0,
  maxLaunchSpeed: 23.5,
  maxDragDistance: 175,
  comboWindowSec: 2.8,
  collisionCooldownMs: 260,
  stillStopTimeSec: 2.8,
  stillSpeedThreshold: 0.65,
  hitstopStrongMs: 42,
  hitstopExplosionMs: 62,
  cameraSmooth: 7.5,
  shakeMaxPx: 14,
} as const;

export const COLLISION_CATEGORIES = {
  WORLD: 0x0001,
  RAGDOLL: 0x0002,
  PROP: 0x0004,
  HAZARD: 0x0008,
  SENSOR: 0x0010,
} as const;

export function getSkinById(id: SkinId): RagdollSkin {
  return SKINS.find((s) => s.id === id) ?? SKINS[0];
}
