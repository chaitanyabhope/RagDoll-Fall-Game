import Matter from 'matter-js';
import {
  COLLISION_CATEGORIES,
  PHYSICS_CONFIG,
  WORLD_WIDTH,
  getSkinById,
  type GameScreen,
  type HudSnapshot,
  type LaunchVector,
  type LevelDef,
  type ObstacleDef,
  type RunStats,
  type SaveData,
} from './GameConfig';
import { getLevelById } from '../levels';
import { Ragdoll } from './Ragdoll';
import { Camera } from './Camera';
import { ParticleManager } from './ParticleManager';
import { AudioManager } from './AudioManager';
import { Renderer, type RenderableCoin, type RenderableObstacle } from './Renderer';
import { StorageManager } from './StorageManager';
import {
  calculateEventScore,
  calculateFinishScoreBonus,
  clamp,
  computeCoinsEarned,
  computeLaunchVector,
  computeStarRating,
  getPerformanceRating,
  isCollisionCoolingDown,
  pixelsToMeters,
} from './rules';

export interface GameCallbacks {
  onScreenChange: (screen: GameScreen) => void;
  onHudUpdate: (hud: HudSnapshot) => void;
  onRunEnded: (stats: RunStats) => void;
  onSaveChanged: (save: SaveData) => void;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: GameCallbacks;

  public readonly storage = new StorageManager();
  public readonly audio = new AudioManager();
  private readonly particles = new ParticleManager();
  private readonly camera = new Camera();
  private readonly renderer = new Renderer();

  private engine!: Matter.Engine;
  private world!: Matter.World;
  private ragdoll!: Ragdoll;
  private obstacles: RenderableObstacle[] = [];
  private coins: RenderableCoin[] = [];
  private bodyToObstacle = new Map<number, RenderableObstacle>();

  private screen: GameScreen = 'title';
  private activeLevel: LevelDef = getLevelById(1);
  private phase: 'aim' | 'falling' | 'finished' = 'aim';
  private rafId: number | null = null;
  private lastFrameMs = 0;
  private accumulatorMs = 0;
  private timeSec = 0;
  private hitstopSec = 0;
  private resizeObserver: ResizeObserver | null = null;
  private viewportW = 1280;
  private viewportH = 720;

  // Input / launch state
  private isAiming = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private launchPreview: LaunchVector | null = null;
  private pointerId: number | null = null;

  // Run scoring & stats
  private score = 0;
  private distanceMeters = 0;
  private maxDistanceY = 0;
  private collisions = 0;
  private bounces = 0;
  private nearMisses = 0;
  private collectedCoins = 0;
  private combo = 0;
  private bestCombo = 0;
  private comboTimer = 0;
  private elapsedSeconds = 0;
  private stillTimer = 0;
  private finishDelayTimer = 0;
  private pendingFinish: { completed: boolean; reason: RunStats['finishReason'] } | null = null;
  private lastCollisionTimes = new Map<string, number>();
  private nearMissAwarded = new Set<number>();
  private lastHudEmitMs = 0;
  private demoResetTimer = 0;
  private endKeyUnlockTimer = 0;

  constructor(canvas: HTMLCanvasElement, callbacks: GameCallbacks) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context unavailable');
    this.ctx = context;
    this.callbacks = callbacks;

    this.applySettingsToSystems();
    this.setupResizeHandling();
    this.attachEvents();
    this.loadTitleShowcase();

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      this.startLevel(1);
    } else {
      this.setScreen('title');
    }

    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  private applySettingsToSystems(): void {
    const s = this.storage.getData().settings;
    this.audio.configure(s);
    this.particles.configure(s.particlesEnabled, s.graphicsQuality);
  }

  public syncSettings(): void {
    this.applySettingsToSystems();
    this.callbacks.onSaveChanged({ ...this.storage.getData() });
    this.emitHud(true);
  }

  private setupResizeHandling(): void {
    const updateSize = () => {
      const rect = this.canvas.getBoundingClientRect();
      this.viewportW = Math.max(320, Math.round(rect.width || window.innerWidth));
      this.viewportH = Math.max(240, Math.round(rect.height || window.innerHeight));
      const dpr = Math.min(window.devicePixelRatio || 1, this.storage.getData().settings.graphicsQuality === 'low' ? 1 : 2);
      this.canvas.width = Math.round(this.viewportW * dpr);
      this.canvas.height = Math.round(this.viewportH * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    updateSize();
    this.resizeObserver = new ResizeObserver(updateSize);
    this.resizeObserver.observe(this.canvas);
    window.addEventListener('resize', updateSize);
  }

  private attachEvents(): void {
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('blur', this.clearInputState);
    document.addEventListener('visibilitychange', this.clearInputState);
  }

  private clearInputState = (): void => {
    this.isAiming = false;
    this.pointerId = null;
    this.launchPreview = null;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    this.audio.unlock();
    if (this.screen !== 'playing' || this.phase !== 'aim') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    this.pointerId = e.pointerId;
    this.isAiming = true;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.launchPreview = computeLaunchVector(
      0,
      0,
      this.storage.getData().settings.controlSensitivity,
    );
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!this.isAiming || this.pointerId !== e.pointerId) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    this.launchPreview = computeLaunchVector(
      dx,
      dy,
      this.storage.getData().settings.controlSensitivity,
    );
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!this.isAiming || this.pointerId !== e.pointerId) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    this.isAiming = false;
    this.pointerId = null;

    if (this.screen === 'playing' && this.phase === 'aim') {
      const vec = computeLaunchVector(
        dx,
        dy,
        this.storage.getData().settings.controlSensitivity,
      );
      this.executeLaunch(vec);
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    this.audio.unlock();
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
    }

    if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      this.audio.playClick();
      this.startLevel(this.activeLevel.id || 1);
      return;
    }

    if ((e.key === 'Escape' || e.key.toLowerCase() === 'p') && (this.screen === 'playing' || this.screen === 'paused')) {
      this.togglePause();
      return;
    }

    if (e.key.toLowerCase() === 'm') {
      this.toggleSfx();
      return;
    }

    if (this.screen === 'playing') {
      if (e.key === ' ' && this.phase === 'aim') {
        const vec = this.launchPreview ?? computeLaunchVector(-115, -40, this.storage.getData().settings.controlSensitivity);
        this.executeLaunch(vec);
      } else if (e.key.toLowerCase() === 'r') {
        this.restartLevel();
      }
    } else if (this.screen === 'gameover' || this.screen === 'levelcomplete') {
      if (this.endKeyUnlockTimer <= 0 && (e.key === 'r' || e.key === 'R')) {
        this.restartLevel();
      }
    }
  };

  private executeLaunch(vec: LaunchVector): void {
    this.phase = 'falling';
    this.launchPreview = null;
    this.ragdoll.releaseAndLaunch(vec.vx, vec.vy);
    this.audio.playLaunch(vec.power);
    this.particles.emitDust(this.activeLevel.spawnX, this.activeLevel.spawnY + 34, 10);
    this.particles.emitPopup('LAUNCH!', 0, this.activeLevel.spawnX, this.activeLevel.spawnY - 40, '#22d3ee');
    this.camera.addTrauma(0.28 * vec.power, this.storage.getData().settings.screenShakeEnabled);
    this.emitHud(true);
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    const bodyState =
      screen === 'title'
        ? 'title'
        : screen === 'playing'
          ? 'playing'
          : screen === 'paused'
            ? 'paused'
            : screen === 'gameover' || screen === 'levelcomplete'
              ? 'gameover'
              : 'menu';
    document.body.dataset.state = bodyState;

    if (screen === 'playing') {
      this.audio.setMusicMode('play');
      (document.activeElement as HTMLElement | null)?.blur?.();
    } else if (screen === 'paused') {
      this.audio.setMusicMode('none');
    } else if (screen === 'title' || screen === 'levels' || screen === 'characters' || screen === 'shop' || screen === 'settings' || screen === 'howto') {
      this.audio.setMusicMode('menu');
    }

    this.callbacks.onScreenChange(screen);
    this.emitHud(true);
  }

  public returnToTitle(): void {
    this.audio.playClick();
    this.clearInputState();
    this.loadTitleShowcase();
    this.setScreen('title');
  }

  public openSubScreen(screen: Exclude<GameScreen, 'playing' | 'loading'>): void {
    this.audio.playClick();
    this.clearInputState();
    this.setScreen(screen);
  }

  public togglePause(): void {
    if (this.screen === 'playing') {
      this.audio.playClick();
      this.clearInputState();
      this.setScreen('paused');
    } else if (this.screen === 'paused') {
      this.audio.playClick();
      this.setScreen('playing');
    }
  }

  public toggleSfx(): void {
    const s = this.storage.getData().settings;
    this.storage.updateSettings({ sfxEnabled: !s.sfxEnabled });
    this.syncSettings();
  }

  public toggleMusic(): void {
    const s = this.storage.getData().settings;
    this.storage.updateSettings({ musicEnabled: !s.musicEnabled });
    this.syncSettings();
  }

  public startLevel(levelId: number): void {
    const clampedId = clamp(levelId, 1, 10);
    this.activeLevel = getLevelById(clampedId);
    this.clearInputState();
    this.buildWorld(this.activeLevel, false);
    this.resetRunMetrics();
    this.phase = 'aim';
    this.camera.reset(this.activeLevel.worldWidth * 0.5, this.activeLevel.spawnY + 140);
    this.setScreen('playing');
  }

  public restartLevel(): void {
    this.audio.playClick();
    this.startLevel(this.activeLevel.id);
  }

  public startNextLevel(): void {
    const nextId = Math.min(10, this.activeLevel.id + 1);
    this.startLevel(nextId);
  }

  private loadTitleShowcase(): void {
    this.activeLevel = {
      ...getLevelById(1),
      worldWidth: WORLD_WIDTH,
      worldHeight: 1150,
      spawnX: 600,
      spawnY: 165,
      finishY: 980,
      finishX: 540,
      finishWidth: 480,
      obstacles: [
        { type: 'platform', x: 600, y: 245, width: 170, height: 24, angle: 0.14, color: '#38bdf8' },
        { type: 'bumper', x: 740, y: 420, radius: 36, color: '#fb7185' },
        { type: 'bumper', x: 500, y: 490, radius: 38, color: '#facc15' },
        { type: 'rotating_bar', x: 630, y: 670, width: 250, height: 22, speed: 0.032, color: '#f97316' },
        { type: 'springboard', x: 470, y: 840, width: 160, height: 24, power: 18 },
        { type: 'rubber_duck', x: 740, y: 800, radius: 38 },
        { type: 'inflatable', x: 630, y: 920, radius: 44, color: '#a855f7' },
      ],
      coins: [],
    };
    this.buildWorld(this.activeLevel, true);
    this.ragdoll.releaseAndLaunch(2.6, -1.8);
    this.phase = 'falling';
    this.demoResetTimer = 0;
    this.camera.reset(WORLD_WIDTH * 0.44, 480);
  }

  private resetRunMetrics(): void {
    this.score = 0;
    this.distanceMeters = 0;
    this.maxDistanceY = this.activeLevel.spawnY;
    this.collisions = 0;
    this.bounces = 0;
    this.nearMisses = 0;
    this.collectedCoins = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.comboTimer = 0;
    this.elapsedSeconds = 0;
    this.stillTimer = 0;
    this.finishDelayTimer = 0;
    this.pendingFinish = null;
    this.lastCollisionTimes.clear();
    this.nearMissAwarded.clear();
    this.particles.clear();
    this.hitstopSec = 0;
  }

  private buildWorld(level: LevelDef, isDemo: boolean): void {
    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: PHYSICS_CONFIG.gravityY, scale: 0.001 },
      positionIterations: PHYSICS_CONFIG.positionIterations,
      velocityIterations: PHYSICS_CONFIG.velocityIterations,
      constraintIterations: PHYSICS_CONFIG.constraintIterations,
    });
    this.world = this.engine.world;
    this.obstacles = [];
    this.coins = [];
    this.bodyToObstacle.clear();

    const w = level.worldWidth;
    const h = level.worldHeight;

    // Boundary walls + ceiling + finish floor
    const leftWall = Matter.Bodies.rectangle(-40, h * 0.5, 80, h + 800, {
      isStatic: true,
      label: 'world_wall',
      restitution: 0.5,
      collisionFilter: { category: COLLISION_CATEGORIES.WORLD },
    });
    const rightWall = Matter.Bodies.rectangle(w + 40, h * 0.5, 80, h + 800, {
      isStatic: true,
      label: 'world_wall',
      restitution: 0.5,
      collisionFilter: { category: COLLISION_CATEGORIES.WORLD },
    });
    const ceiling = Matter.Bodies.rectangle(w * 0.5, -180, w + 400, 80, {
      isStatic: true,
      label: 'world_ceiling',
      collisionFilter: { category: COLLISION_CATEGORIES.WORLD },
    });
    const finishFloor = Matter.Bodies.rectangle(w * 0.5, level.finishY + 26, w + 240, 52, {
      isStatic: true,
      label: 'finish_floor',
      restitution: 0.25,
      friction: 0.9,
      collisionFilter: { category: COLLISION_CATEGORIES.WORLD },
    });
    Matter.Composite.add(this.world, [leftWall, rightWall, ceiling, finishFloor]);

    // Build all obstacles
    for (const def of level.obstacles) {
      const obs = this.createObstacle(def);
      this.obstacles.push(obs);
      this.bodyToObstacle.set(obs.body.id, obs);
      Matter.Composite.add(this.world, obs.body);
    }

    // Build coins
    this.coins = level.coins.map((c, idx) => ({
      x: c.x,
      y: c.y,
      value: c.value ?? 10,
      collected: false,
      bobPhase: idx * 0.65,
    }));

    // Create jointed ragdoll slightly above launch pad surface so feet never clip
    this.ragdoll = new Ragdoll(level.spawnX, level.spawnY - 14, !isDemo);
    Matter.Composite.add(this.world, this.ragdoll.composite);

    // Collision listener
    Matter.Events.on(this.engine, 'collisionStart', (event) => {
      if (isDemo || this.screen !== 'playing' || this.phase !== 'falling') return;
      this.handleCollisions(event.pairs);
    });
  }

  private createObstacle(def: ObstacleDef): RenderableObstacle {
    const commonStatic: Matter.IChamferableBodyDefinition = {
      isStatic: true,
      angle: def.angle ?? 0,
      friction: 0.5,
      restitution: 0.35,
      collisionFilter: { category: COLLISION_CATEGORIES.WORLD },
    };

    let body!: Matter.Body;
    let pivotX: number | undefined;
    let pivotY: number | undefined;

    switch (def.type) {
      case 'platform':
      case 'wall':
      case 'ramp':
      case 'pillar':
      case 'moving_platform':
      case 'falling_platform':
        body = Matter.Bodies.rectangle(def.x, def.y, def.width ?? 160, def.height ?? 26, {
          ...commonStatic,
          chamfer: { radius: 8 },
          label: `obs_${def.type}`,
          restitution: def.type === 'ramp' ? 0.32 : 0.42,
        });
        break;
      case 'push_block':
        body = Matter.Bodies.rectangle(def.x, def.y, def.width ?? 70, def.height ?? 70, {
          isStatic: false,
          density: 0.0018,
          friction: 0.65,
          restitution: 0.3,
          chamfer: { radius: 8 },
          label: 'obs_push_block',
          collisionFilter: { category: COLLISION_CATEGORIES.PROP },
        });
        break;
      case 'bumper':
        body = Matter.Bodies.circle(def.x, def.y, def.radius ?? 36, {
          ...commonStatic,
          label: 'obs_bumper',
          restitution: 1.12,
        });
        break;
      case 'inflatable':
        body = Matter.Bodies.circle(def.x, def.y, def.radius ?? 46, {
          ...commonStatic,
          label: 'obs_inflatable',
          restitution: 1.2,
        });
        break;
      case 'spikes':
        body = Matter.Bodies.rectangle(def.x, def.y, def.width ?? 120, def.height ?? 28, {
          ...commonStatic,
          label: 'obs_spikes',
          collisionFilter: { category: COLLISION_CATEGORIES.HAZARD },
        });
        break;
      case 'rotating_bar':
        body = Matter.Bodies.rectangle(def.x, def.y, def.width ?? 280, def.height ?? 24, {
          ...commonStatic,
          chamfer: { radius: 8 },
          label: 'obs_rotating_bar',
          restitution: 0.65,
        });
        break;
      case 'wheel': {
        const r = def.radius ?? 110;
        const bar1 = Matter.Bodies.rectangle(def.x, def.y, r * 2, 20, { chamfer: { radius: 6 } });
        const bar2 = Matter.Bodies.rectangle(def.x, def.y, 20, r * 2, { chamfer: { radius: 6 } });
        body = Matter.Body.create({
          parts: [bar1, bar2],
          isStatic: true,
          label: 'obs_wheel',
          restitution: 0.72,
          collisionFilter: { category: COLLISION_CATEGORIES.WORLD },
        });
        break;
      }
      case 'springboard':
      case 'trampoline':
        body = Matter.Bodies.rectangle(def.x, def.y, def.width ?? 160, def.height ?? 26, {
          ...commonStatic,
          chamfer: { radius: 8 },
          label: `obs_${def.type}`,
          restitution: 1.05,
        });
        break;
      case 'bouncy_ball':
        body = Matter.Bodies.circle(def.x, def.y, def.radius ?? 28, {
          isStatic: false,
          density: 0.001,
          restitution: 0.94,
          friction: 0.15,
          label: 'obs_bouncy_ball',
          collisionFilter: { category: COLLISION_CATEGORIES.PROP },
        });
        break;
      case 'barrel':
        body = Matter.Bodies.rectangle(def.x, def.y, 44, 60, {
          ...commonStatic,
          chamfer: { radius: 6 },
          label: 'obs_barrel',
        });
        break;
      case 'pendulum': {
        pivotX = def.x;
        pivotY = def.y;
        const len = def.armLength ?? 220;
        body = Matter.Bodies.circle(def.x, def.y + len, def.radius ?? 38, {
          ...commonStatic,
          label: 'obs_pendulum',
          restitution: 0.85,
        });
        break;
      }
      case 'hammer': {
        pivotX = def.x;
        pivotY = def.y;
        const len = def.armLength ?? 200;
        body = Matter.Bodies.rectangle(def.x, def.y + len, 92, 52, {
          ...commonStatic,
          chamfer: { radius: 8 },
          label: 'obs_hammer',
          restitution: 0.9,
        });
        break;
      }
      case 'rubber_duck':
        body = Matter.Bodies.circle(def.x, def.y, def.radius ?? 38, {
          ...commonStatic,
          label: 'obs_rubber_duck',
          restitution: 1.15,
        });
        break;
      case 'boxing_glove': {
        pivotX = def.x;
        pivotY = def.y;
        body = Matter.Bodies.circle(def.x, def.y, 32, {
          ...commonStatic,
          label: 'obs_boxing_glove',
          restitution: 1.0,
        });
        break;
      }
      case 'banana_peel':
        body = Matter.Bodies.rectangle(def.x, def.y, def.width ?? 64, def.height ?? 26, {
          ...commonStatic,
          isSensor: true,
          label: 'obs_banana_peel',
          collisionFilter: { category: COLLISION_CATEGORIES.SENSOR },
        });
        break;
      case 'fan':
        body = Matter.Bodies.rectangle(def.x, def.y, def.width ?? 64, def.height ?? 180, {
          ...commonStatic,
          label: 'obs_fan',
          collisionFilter: { category: COLLISION_CATEGORIES.WORLD },
        });
        break;
      case 'bowling_ball':
        body = Matter.Bodies.circle(def.x, def.y, def.radius ?? 26, {
          isStatic: false,
          density: 0.0055,
          restitution: 0.35,
          friction: 0.2,
          label: 'obs_bowling_ball',
          collisionFilter: { category: COLLISION_CATEGORIES.PROP },
        });
        break;
    }

    return {
      def,
      body,
      active: true,
      pulseTimer: 0,
      triggered: false,
      fallTimer: 0,
      pivotX,
      pivotY,
      exploded: false,
      duckSquish: 0,
    };
  }

  private isRagdollBody(body: Matter.Body): boolean {
    return body.label.startsWith('ragdoll_');
  }

  private awardTrick(label: string, basePoints: number, x: number, y: number, color: string): void {
    this.combo += 1;
    if (this.combo > this.bestCombo) this.bestCombo = this.combo;
    this.comboTimer = PHYSICS_CONFIG.comboWindowSec;
    const pts = calculateEventScore(basePoints, this.combo);
    this.score += pts;
    this.particles.emitPopup(label, pts, x, y - 24, color);
    if (this.combo >= 2 && this.combo % 1 === 0) {
      this.particles.emitPopup(`COMBO x${Math.min(4, this.combo)}!`, 0, x, y - 54, '#22d3ee');
    }
  }

  private handleCollisions(pairs: Matter.Pair[]): void {
    const nowMs = performance.now();
    const save = this.storage.getData();

    for (const pair of pairs) {
      const a = pair.bodyA;
      const b = pair.bodyB;
      const ragBody = this.isRagdollBody(a) ? a : this.isRagdollBody(b) ? b : null;
      if (!ragBody) continue;
      const other = ragBody === a ? b : a;
      const obs = this.bodyToObstacle.get(other.id);

      const relSpeed = Math.hypot(
        ragBody.velocity.x - other.velocity.x,
        ragBody.velocity.y - other.velocity.y,
      );

      // Finish floor landing
      if (other.label === 'finish_floor' && !this.pendingFinish) {
        const fx = this.activeLevel.finishX ?? this.activeLevel.worldWidth * 0.5;
        const fw = (this.activeLevel.finishWidth ?? 520) * 0.5 + 90;
        const inside = Math.abs(this.ragdoll.getPosition().x - fx) <= fw;
        this.particles.emitConfetti(this.ragdoll.getPosition().x, this.activeLevel.finishY - 12, 48);
        this.pendingFinish = { completed: true, reason: inside ? 'finish' : 'finish' };
        this.finishDelayTimer = 0.65;
        this.ragdoll.setExpression('happy', 3);
        this.score += calculateFinishScoreBonus(true);
        this.particles.emitPopup('FINISH BONUS!', 500, this.ragdoll.getPosition().x, this.ragdoll.getPosition().y - 45, '#34d399');
        this.audio.playLevelComplete();
        continue;
      }

      // Cooldown per obstacle to prevent spam scoring on one continuous touch
      const key = `${other.id}`;
      if (isCollisionCoolingDown(this.lastCollisionTimes.get(key), nowMs)) continue;
      this.lastCollisionTimes.set(key, nowMs);

      const cx = (ragBody.position.x + other.position.x) * 0.5;
      const cy = (ragBody.position.y + other.position.y) * 0.5;

      // Spikes hazard
      if (obs && obs.def.type === 'spikes') {
        this.ragdoll.setExpression('ko', 5);
        this.ragdoll.triggerHitFlash(0.08);
        this.audio.playStrongImpact(18);
        this.particles.emitImpact(cx, cy, 18, save.selectedImpact, '#f43f5e');
        this.camera.addTrauma(0.75, save.settings.screenShakeEnabled);
        this.hitstopSec = PHYSICS_CONFIG.hitstopExplosionMs / 1000;
        if (!this.pendingFinish) {
          this.pendingFinish = { completed: false, reason: 'spikes' };
          this.finishDelayTimer = 0.72;
        }
        continue;
      }

      // Explosive barrel
      if (obs && obs.def.type === 'barrel' && !obs.exploded) {
        this.explodeBarrel(obs);
        continue;
      }

      // Springboard / trampoline
      if (obs && (obs.def.type === 'springboard' || obs.def.type === 'trampoline')) {
        const power = obs.def.power ?? 19;
        const ang = (obs.def.angle ?? 0) - Math.PI * 0.5;
        this.ragdoll.applyImpulseToAll(Math.cos(ang) * power * 0.65, Math.sin(ang) * power, 0.14);
        obs.pulseTimer = 0.35;
        this.bounces += 1;
        this.audio.playSpring();
        this.particles.emitImpact(cx, cy, 14, save.selectedImpact, '#34d399');
        this.awardTrick('BOING!', 40, cx, cy, '#34d399');
        this.ragdoll.setExpression('happy', 1.1);
        this.camera.addTrauma(0.32, save.settings.screenShakeEnabled);
        continue;
      }

      // Rubber duck funny bounce
      if (obs && obs.def.type === 'rubber_duck') {
        const dx = this.ragdoll.getPosition().x - other.position.x;
        const dy = this.ragdoll.getPosition().y - other.position.y;
        const len = Math.hypot(dx, dy) || 1;
        this.ragdoll.applyImpulseToAll((dx / len) * 12, (dy / len) * 12 - 5, 0.18);
        obs.duckSquish = 1;
        obs.pulseTimer = 0.3;
        this.bounces += 1;
        this.audio.playDuckSqueak();
        this.particles.emitImpact(cx, cy, 12, save.selectedImpact, '#facc15');
        this.awardTrick('QUACK!', 60, cx, cy, '#facc15');
        this.ragdoll.setExpression('dizzy', 1.0);
        continue;
      }

      // Banana peel hilarious slip + spin
      if (obs && obs.def.type === 'banana_peel') {
        this.ragdoll.applyImpulseToAll(ragBody.velocity.x > 0 ? 7 : -7, -6, 0.32);
        this.audio.playSpin();
        this.particles.emitPopup('WHOA SLIP!', 60, cx, cy, '#facc15');
        this.awardTrick('SLIP!', 60, cx, cy, '#facc15');
        this.ragdoll.setExpression('shocked', 1.0);
        continue;
      }

      // Boxing glove knockout punch
      if (obs && obs.def.type === 'boxing_glove') {
        const dir = obs.def.hitSide === 'right' ? 1 : -1;
        this.ragdoll.applyImpulseToAll(dir * 16, -7, dir * 0.28);
        this.hitstopSec = PHYSICS_CONFIG.hitstopStrongMs / 1000;
        this.ragdoll.triggerHitFlash(0.06);
        this.ragdoll.setExpression('dizzy', 1.3);
        this.audio.playStrongImpact(18);
        this.camera.addTrauma(0.6, save.settings.screenShakeEnabled);
        this.particles.emitImpact(cx, cy, 18, save.selectedImpact, '#f43f5e');
        this.awardTrick('POW!', 60, cx, cy, '#fb7185');
        continue;
      }

      // Bumper / inflatable energetic bounce
      if (obs && (obs.def.type === 'bumper' || obs.def.type === 'inflatable')) {
        const dx = ragBody.position.x - other.position.x;
        const dy = ragBody.position.y - other.position.y;
        const len = Math.hypot(dx, dy) || 1;
        const push = obs.def.type === 'bumper' ? 12.5 : 10.5;
        this.ragdoll.applyImpulseToAll((dx / len) * push * 0.7, (dy / len) * push * 0.62 - 2.5, (dx >= 0 ? 1 : -1) * 0.14);
        obs.pulseTimer = 0.28;
        this.bounces += 1;
        this.collisions += 1;
        this.ragdoll.triggerHitFlash(0.04);
        this.ragdoll.setExpression(ragBody.label === 'ragdoll_head' ? 'dizzy' : 'shocked', 0.8);
        this.audio.playBounce(Math.max(4, relSpeed));
        this.particles.emitImpact(cx, cy, 12, save.selectedImpact, obs.def.color ?? '#f43f5e');
        this.camera.addTrauma(0.32, save.settings.screenShakeEnabled);
        this.awardTrick('BOUNCE!', 25, cx, cy, obs.def.color ?? '#facc15');
        continue;
      }

      // Falling platform triggers drop timer
      if (obs && obs.def.type === 'falling_platform' && !obs.triggered) {
        obs.triggered = true;
        obs.fallTimer = 0.35;
      }

      // Generic collision response (differentiate head/feet/torso)
      if (relSpeed > 3.2) {
        this.collisions += 1;
        if (relSpeed > 11.5) {
          this.hitstopSec = PHYSICS_CONFIG.hitstopStrongMs / 1000;
          this.ragdoll.triggerHitFlash(0.05);
          this.ragdoll.setExpression(ragBody.label === 'ragdoll_head' ? 'dizzy' : 'shocked', 0.9);
          this.audio.playStrongImpact(relSpeed);
          this.camera.addTrauma(Math.min(0.65, relSpeed * 0.032), save.settings.screenShakeEnabled);
          this.particles.emitImpact(cx, cy, relSpeed, save.selectedImpact, '#facc15');
          this.awardTrick('IMPACT!', 50, cx, cy, '#fb923c');
        } else {
          if (ragBody.label.includes('leg')) {
            this.bounces += 1;
            this.ragdoll.applyImpulseToAll(0, -1.8, 0);
          }
          this.audio.playBounce(relSpeed);
          this.particles.emitDust(cx, cy, 5);
          this.score += calculateEventScore(25, Math.max(1, this.combo));
        }
      }
    }
  }

  private explodeBarrel(barrel: RenderableObstacle): void {
    barrel.exploded = true;
    barrel.active = false;
    Matter.Composite.remove(this.world, barrel.body);
    const { x, y } = barrel.body.position;
    const save = this.storage.getData();

    this.particles.emitExplosion(x, y);
    this.audio.playExplosion();
    this.camera.addTrauma(0.95, save.settings.screenShakeEnabled);
    this.hitstopSec = PHYSICS_CONFIG.hitstopExplosionMs / 1000;
    this.ragdoll.triggerHitFlash(0.07);
    this.ragdoll.setExpression('dizzy', 1.4);

    // Impulse ragdoll away from blast
    const pos = this.ragdoll.getPosition();
    const dx = pos.x - x;
    const dy = pos.y - y;
    const dist = Math.hypot(dx, dy) || 1;
    const blastStrength = clamp(1 - dist / 460, 0.35, 1) * 19;
    this.ragdoll.applyImpulseToAll((dx / dist) * blastStrength, (dy / dist) * blastStrength - 6, 0.25);

    this.collisions += 1;
    this.awardTrick('BOOM!', 90, x, y, '#f43f5e');

    // Chain-reaction nearby barrels!
    for (const other of this.obstacles) {
      if (other !== barrel && other.def.type === 'barrel' && !other.exploded && other.active) {
        const odist = Math.hypot(other.body.position.x - x, other.body.position.y - y);
        if (odist < 220) {
          window.setTimeout(() => {
            if (other.active && !other.exploded && this.screen === 'playing') {
              this.explodeBarrel(other);
            }
          }, 120);
        }
      }
    }
  }

  private stepSimulation(dtSec: number): void {
    this.timeSec += dtSec;

    // Animate obstacles even while aiming so the level feels alive
    for (const obs of this.obstacles) {
      if (!obs.active) continue;
      if (obs.pulseTimer > 0) obs.pulseTimer = Math.max(0, obs.pulseTimer - dtSec);
      if (obs.duckSquish && obs.duckSquish > 0) obs.duckSquish = Math.max(0, obs.duckSquish - dtSec * 3.5);

      const d = obs.def;
      if (d.type === 'rotating_bar' || d.type === 'wheel') {
        Matter.Body.setAngle(obs.body, obs.body.angle + (d.speed ?? 0.03));
      } else if (d.type === 'moving_platform') {
        const spd = d.speed ?? 2;
        const phase = d.phase ?? 0;
        const mx = Math.sin(this.timeSec * spd + phase) * (d.moveX ?? 160);
        const my = Math.sin(this.timeSec * spd + phase) * (d.moveY ?? 0);
        Matter.Body.setPosition(obs.body, { x: d.x + mx, y: d.y + my });
      } else if (d.type === 'pendulum' || d.type === 'hammer') {
        const px = obs.pivotX ?? d.x;
        const py = obs.pivotY ?? d.y;
        const len = d.armLength ?? 200;
        const arc = d.swingArc ?? 1.0;
        const spd = d.speed ?? 2.0;
        const phase = d.phase ?? 0;
        const ang = Math.sin(this.timeSec * spd + phase) * arc;
        const bx = px + Math.sin(ang) * len;
        const by = py + Math.cos(ang) * len;
        Matter.Body.setPosition(obs.body, { x: bx, y: by });
        Matter.Body.setAngle(obs.body, -ang);
      } else if (d.type === 'boxing_glove') {
        const ax = obs.pivotX ?? d.x;
        const dir = d.hitSide === 'right' ? 1 : -1;
        const range = d.range ?? 170;
        const wave = Math.max(0, Math.sin(this.timeSec * (d.speed ?? 2.4)));
        const extend = Math.pow(wave, 3) * range;
        Matter.Body.setPosition(obs.body, { x: ax + dir * extend, y: d.y });
      } else if (d.type === 'falling_platform' && obs.triggered) {
        obs.fallTimer -= dtSec;
        if (obs.fallTimer <= 0) {
          Matter.Body.setStatic(obs.body, false);
        }
      } else if (d.type === 'fan' && this.phase === 'falling') {
        const fx = d.forceX ?? 0;
        const fy = d.forceY ?? 0;
        const range = d.range ?? 500;
        const pos = this.ragdoll.getPosition();
        const isUp = Math.abs(fy) > Math.abs(fx);
        const inZone = isUp
          ? Math.abs(pos.x - d.x) <= (d.width ?? 200) * 0.65 && pos.y < d.y && pos.y > d.y - range
          : Math.abs(pos.y - d.y) <= (d.height ?? 180) * 0.62 &&
            (fx > 0 ? pos.x >= d.x && pos.x <= d.x + range : pos.x <= d.x && pos.x >= d.x - range);
        if (inZone) {
          this.ragdoll.applyWindForce(fx, fy);
        }
      }
    }

    // Physics step
    Matter.Engine.update(this.engine, PHYSICS_CONFIG.fixedDeltaMs);

    // Title showcase auto-looping ragdoll comedy
    if (this.screen !== 'playing' && this.screen !== 'paused' && this.screen !== 'gameover' && this.screen !== 'levelcomplete') {
      this.ragdoll.update(dtSec);
      this.demoResetTimer += dtSec;
      const pos = this.ragdoll.getPosition();
      this.particles.emitTrail(pos.x, pos.y, this.ragdoll.getSpeed(), this.storage.getData().selectedTrail, dtSec);
      if (this.demoResetTimer > 6.5 || pos.y > 1050) {
        this.loadTitleShowcase();
      }
      this.particles.update(dtSec);
      this.camera.update(
        dtSec,
        WORLD_WIDTH * 0.44,
        clamp(pos.y * 0.45 + 220, 320, 560),
        0,
        WORLD_WIDTH,
        1150,
        this.viewportW,
        this.viewportH,
        false,
      );
      return;
    }

    // Gameplay simulation updates
    if (this.phase === 'falling') {
      this.elapsedSeconds += dtSec;
      const pos = this.ragdoll.getPosition();

      // Track vertical distance & award 1 pt per meter
      if (pos.y > this.maxDistanceY) {
        const deltaMeters = pixelsToMeters(pos.y - this.activeLevel.spawnY) - this.distanceMeters;
        this.maxDistanceY = pos.y;
        if (deltaMeters > 0) {
          this.distanceMeters += deltaMeters;
          this.score += deltaMeters;
        }
      }

      // Coin pickups
      for (const coin of this.coins) {
        if (coin.collected) continue;
        if (Math.hypot(pos.x - coin.x, pos.y - coin.y) < 42) {
          coin.collected = true;
          this.collectedCoins += coin.value;
          this.score += 30;
          this.audio.playCoin();
          this.particles.emitImpact(coin.x, coin.y, 8, 'golden', '#facc15');
          this.particles.emitPopup(`+${coin.value} COIN`, 0, coin.x, coin.y - 16, '#facc15');
        }
      }

      // Near-miss bonus for zooming close to spikes without hitting
      for (let i = 0; i < this.obstacles.length; i++) {
        const obs = this.obstacles[i];
        if (obs.def.type === 'spikes' && !this.nearMissAwarded.has(i)) {
          const dist = Math.hypot(pos.x - obs.body.position.x, pos.y - obs.body.position.y);
          if (dist < 118 && dist > 62 && this.ragdoll.getSpeed() > 7) {
            this.nearMissAwarded.add(i);
            this.nearMisses += 1;
            this.awardTrick('CLOSE CALL!', 75, pos.x, pos.y, '#22d3ee');
          }
        }
      }

      // Trail & spin detection
      this.particles.emitTrail(pos.x, pos.y, this.ragdoll.getSpeed(), this.storage.getData().selectedTrail, dtSec);
      this.ragdoll.update(dtSec, () => {
        this.audio.playSpin();
        this.awardTrick('BIG SPIN!', 100, pos.x, pos.y, '#e879f9');
      });

      // Combo decay timer
      if (this.combo > 0) {
        this.comboTimer -= dtSec;
        if (this.comboTimer <= 0) {
          this.combo = 0;
          this.comboTimer = 0;
        }
      }

      // Check finish zone crossing
      if (!this.pendingFinish && pos.y >= this.activeLevel.finishY - 18) {
        this.particles.emitConfetti(pos.x, this.activeLevel.finishY - 14, 48);
        this.pendingFinish = { completed: true, reason: 'finish' };
        this.finishDelayTimer = 0.65;
        this.ragdoll.setExpression('happy', 3);
        this.score += calculateFinishScoreBonus(true);
        this.particles.emitPopup('FINISH BONUS!', 500, pos.x, pos.y - 45, '#34d399');
        this.audio.playLevelComplete();
      }

      // Check out-of-bounds failsafe
      if (!this.pendingFinish && pos.y > this.activeLevel.worldHeight + 220) {
        this.pendingFinish = { completed: false, reason: 'oob' };
        this.finishDelayTimer = 0.35;
      }

      // Check if ragdoll stopped moving completely for too long
      if (!this.pendingFinish) {
        if (this.ragdoll.getSpeed() < PHYSICS_CONFIG.stillSpeedThreshold && this.elapsedSeconds > 2.2) {
          this.stillTimer += dtSec;
          if (this.stillTimer >= PHYSICS_CONFIG.stillStopTimeSec) {
            this.pendingFinish = { completed: false, reason: 'stopped' };
            this.finishDelayTimer = 0.45;
          }
        } else {
          this.stillTimer = 0;
        }
      }

      if (this.pendingFinish) {
        this.finishDelayTimer -= dtSec;
        if (this.finishDelayTimer <= 0) {
          this.finalizeRun(this.pendingFinish.completed, this.pendingFinish.reason);
        }
      }
    }

    this.particles.update(dtSec);

    const pos = this.ragdoll.getPosition();
    this.camera.update(
      dtSec,
      pos.x,
      this.phase === 'aim' ? this.activeLevel.spawnY + 110 : pos.y,
      this.phase === 'aim' ? 0 : this.ragdoll.parts.torso.velocity.y,
      this.activeLevel.worldWidth,
      this.activeLevel.worldHeight,
      this.viewportW,
      this.viewportH,
      this.storage.getData().settings.screenShakeEnabled,
    );
  }

  private finalizeRun(completed: boolean, reason: RunStats['finishReason']): void {
    this.phase = 'finished';
    this.endKeyUnlockTimer = 0.5;
    const totalCourseDistance = pixelsToMeters(this.activeLevel.finishY - this.activeLevel.spawnY);
    const progressPct = clamp(
      Math.round(((this.maxDistanceY - this.activeLevel.spawnY) / Math.max(1, this.activeLevel.finishY - this.activeLevel.spawnY)) * 100),
      0,
      100,
    );
    const stars = computeStarRating(this.score, completed, this.activeLevel.targetScores);
    const bestBefore = this.storage.getData().bestScore;
    const wasCompletedBefore = Boolean(this.storage.getData().levelProgress[this.activeLevel.id]?.completed);
    const coinsEarned = computeCoinsEarned(
      this.distanceMeters,
      this.score,
      completed,
      this.activeLevel.coinReward,
      this.collectedCoins,
      completed && !wasCompletedBefore,
    );

    const { isNewRecord } = this.storage.recordRun({
      levelId: this.activeLevel.id,
      score: this.score,
      distance: this.distanceMeters,
      completed,
      stars,
      coinsEarned,
    });

    if (!completed) {
      this.audio.playGameOver();
    }

    const stats: RunStats = {
      levelId: this.activeLevel.id,
      levelName: this.activeLevel.name,
      score: this.score,
      bestScoreBefore: bestBefore,
      isNewRecord,
      distance: this.distanceMeters,
      totalCourseDistance,
      progressPct: completed ? 100 : progressPct,
      collisions: this.collisions,
      bounces: this.bounces,
      rotations: this.ragdoll.fullRotations,
      nearMisses: this.nearMisses,
      bestCombo: this.bestCombo,
      coinsEarned,
      rating: getPerformanceRating(this.score),
      completed,
      finishReason: reason,
      stars,
      elapsedSeconds: this.elapsedSeconds,
    };

    this.callbacks.onSaveChanged({ ...this.storage.getData() });
    this.callbacks.onRunEnded(stats);
    this.setScreen(completed ? 'levelcomplete' : 'gameover');
  }

  private emitHud(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastHudEmitMs < 95) return;
    this.lastHudEmitMs = now;
    const save = this.storage.getData();
    const totalDistance = pixelsToMeters(this.activeLevel.finishY - this.activeLevel.spawnY);
    const progressPct = clamp(
      Math.round(((this.maxDistanceY - this.activeLevel.spawnY) / Math.max(1, this.activeLevel.finishY - this.activeLevel.spawnY)) * 100),
      0,
      100,
    );

    this.callbacks.onHudUpdate({
      screen: this.screen,
      levelId: this.activeLevel.id,
      levelName: this.activeLevel.name,
      score: Math.round(this.score),
      bestScore: save.bestScore,
      distance: Math.round(this.distanceMeters),
      totalDistance,
      progressPct,
      combo: Math.min(4, this.combo),
      comboTimerPct: this.combo > 0 ? clamp((this.comboTimer / PHYSICS_CONFIG.comboWindowSec) * 100, 0, 100) : 0,
      coins: save.coins,
      phase: this.phase,
      launchPowerPct: this.launchPreview ? Math.round(this.launchPreview.power * 100) : 0,
      muted: !save.settings.sfxEnabled,
      musicMuted: !save.settings.musicEnabled,
    });
  }

  private loop = (nowMs: number): void => {
    this.rafId = window.requestAnimationFrame(this.loop);
    const rawDtSec = (nowMs - this.lastFrameMs) / 1000;
    this.lastFrameMs = nowMs;
    const dtSec = clamp(rawDtSec, 0, PHYSICS_CONFIG.maxFrameDtSec);

    if (this.endKeyUnlockTimer > 0) {
      this.endKeyUnlockTimer = Math.max(0, this.endKeyUnlockTimer - dtSec);
    }

    if (this.screen !== 'paused') {
      if (this.hitstopSec > 0) {
        this.hitstopSec = Math.max(0, this.hitstopSec - dtSec);
        this.particles.update(dtSec * 0.4);
      } else {
        this.accumulatorMs += dtSec * 1000;
        let steps = 0;
        while (this.accumulatorMs >= PHYSICS_CONFIG.fixedDeltaMs && steps < 4) {
          this.stepSimulation(PHYSICS_CONFIG.fixedDeltaMs / 1000);
          this.accumulatorMs -= PHYSICS_CONFIG.fixedDeltaMs;
          steps += 1;
        }
        if (steps >= 4) this.accumulatorMs = 0;
      }
    }

    const save = this.storage.getData();
    this.renderer.render(this.ctx, this.viewportW, this.viewportH, {
      level: this.activeLevel,
      ragdoll: this.ragdoll,
      skin: getSkinById(save.selectedSkin),
      trail: save.selectedTrail,
      obstacles: this.obstacles,
      coins: this.coins,
      camera: this.camera,
      particles: this.particles,
      timeSec: this.timeSec,
      quality: save.settings.graphicsQuality,
      isAiming: this.isAiming,
      showLaunchHint: this.phase === 'aim' && this.screen === 'playing',
      launchPreview: this.launchPreview,
      phase: this.phase,
      isTitleDemo: this.screen !== 'playing' && this.screen !== 'paused',
    });

    if (this.screen === 'playing') {
      this.emitHud(false);
    }
  };

  public destroy(): void {
    if (this.rafId !== null) window.cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('blur', this.clearInputState);
    document.removeEventListener('visibilitychange', this.clearInputState);
    this.resizeObserver?.disconnect();
    this.audio.dispose();
  }
}
