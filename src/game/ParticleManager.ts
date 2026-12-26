import type {
  GraphicsQuality,
  ImpactEffectId,
  ScoreEvent,
  TrailId,
} from './GameConfig';

type ParticleShape = 'circle' | 'star' | 'rect' | 'ring' | 'spark';

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  rotation: number;
  vRot: number;
  shape: ParticleShape;
}

const MAX_PARTICLES = 240;

export class ParticleManager {
  private pool: PooledParticle[];
  private cursor = 0;
  public popups: ScoreEvent[] = [];
  private nextPopupId = 1;
  private enabled = true;
  private quality: GraphicsQuality = 'high';
  private trailPoints: Array<{ x: number; y: number; life: number }> = [];
  private trailAccum = 0;

  constructor() {
    this.pool = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 4,
      color: '#ffffff',
      alpha: 1,
      life: 0,
      maxLife: 0.5,
      gravity: 0,
      rotation: 0,
      vRot: 0,
      shape: 'circle',
    }));
  }

  public configure(enabled: boolean, quality: GraphicsQuality): void {
    this.enabled = enabled;
    this.quality = quality;
  }

  public clear(): void {
    for (const p of this.pool) p.active = false;
    this.popups = [];
    this.trailPoints = [];
    this.trailAccum = 0;
  }

  private getBudgetScale(): number {
    if (!this.enabled) return 0;
    if (this.quality === 'low') return 0.35;
    if (this.quality === 'medium') return 0.65;
    return 1;
  }

  private spawn(cfg: Partial<PooledParticle> & { x: number; y: number; color: string }): void {
    const p = this.pool[this.cursor];
    this.cursor = (this.cursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = cfg.x;
    p.y = cfg.y;
    p.vx = cfg.vx ?? 0;
    p.vy = cfg.vy ?? 0;
    p.size = cfg.size ?? 6;
    p.color = cfg.color;
    p.alpha = 1;
    p.life = cfg.maxLife ?? 0.45;
    p.maxLife = cfg.maxLife ?? 0.45;
    p.gravity = cfg.gravity ?? 260;
    p.rotation = cfg.rotation ?? 0;
    p.vRot = cfg.vRot ?? 0;
    p.shape = cfg.shape ?? 'circle';
  }

  public emitPopup(text: string, points: number, x: number, y: number, color = '#facc15'): void {
    const fullText = points > 0 ? `+${points} ${text}` : text;
    this.popups.push({
      id: this.nextPopupId++,
      text: fullText,
      points,
      x,
      y,
      color,
      life: 1.05,
      maxLife: 1.05,
      vy: -72,
      scale: points >= 90 ? 1.24 : 1.0,
    });
    if (this.popups.length > 18) {
      this.popups.shift();
    }
  }

  public emitImpact(
    x: number,
    y: number,
    strength: number,
    impactStyle: ImpactEffectId,
    accentColor = '#facc15',
  ): void {
    const scale = this.getBudgetScale();
    if (scale === 0) return;

    const baseCount = Math.round((strength > 11 ? 16 : 8) * scale);
    const palette =
      impactStyle === 'confetti'
        ? ['#fb7185', '#22d3ee', '#facc15', '#a855f7', '#34d399']
        : impactStyle === 'plasma'
          ? ['#22d3ee', '#38bdf8', '#7c3aed', '#ffffff']
          : impactStyle === 'comic_pop'
            ? ['#f97316', '#facc15', '#fb7185', '#ffffff']
            : impactStyle === 'golden'
              ? ['#facc15', '#f59e0b', '#fef08a', '#fb923c']
              : [accentColor, '#ffffff', '#e2e8f0'];

    if (impactStyle === 'plasma' || impactStyle === 'comic_pop' || strength > 10) {
      this.spawn({
        x,
        y,
        color: impactStyle === 'plasma' ? '#22d3ee' : accentColor,
        size: impactStyle === 'comic_pop' ? 18 : 14,
        maxLife: 0.34,
        gravity: 0,
        shape: 'ring',
      });
    }

    for (let i = 0; i < baseCount; i++) {
      const ang = (Math.PI * 2 * i) / Math.max(1, baseCount) + (Math.random() - 0.5) * 0.5;
      const spd = (80 + Math.random() * 190) * Math.min(1.5, 0.7 + strength * 0.05);
      const shape: ParticleShape =
        impactStyle === 'confetti'
          ? 'rect'
          : impactStyle === 'golden' || (impactStyle === 'comic_pop' && i % 2 === 0)
            ? 'star'
            : impactStyle === 'classic' && i % 3 === 0
              ? 'circle'
              : 'spark';
      this.spawn({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: shape === 'rect' ? 7 + Math.random() * 5 : 4 + Math.random() * 5,
        color: palette[i % palette.length],
        maxLife: 0.35 + Math.random() * 0.32,
        gravity: shape === 'rect' ? 180 : 320,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
        shape,
      });
    }
  }

  public emitDust(x: number, y: number, count = 6): void {
    const n = Math.round(count * this.getBudgetScale());
    for (let i = 0; i < n; i++) {
      this.spawn({
        x: x + (Math.random() - 0.5) * 20,
        y,
        vx: (Math.random() - 0.5) * 90,
        vy: -25 - Math.random() * 55,
        size: 6 + Math.random() * 8,
        color: '#e2e8f0',
        maxLife: 0.35 + Math.random() * 0.25,
        gravity: -40,
        shape: 'circle',
      });
    }
  }

  public emitExplosion(x: number, y: number): void {
    const scale = this.getBudgetScale();
    if (scale === 0) return;

    this.spawn({ x, y, color: '#facc15', size: 28, maxLife: 0.42, gravity: 0, shape: 'ring' });
    this.spawn({ x, y, color: '#f43f5e', size: 18, maxLife: 0.36, gravity: 0, shape: 'ring' });

    const count = Math.round(28 * scale);
    const colors = ['#facc15', '#f97316', '#f43f5e', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 120 + Math.random() * 340;
      this.spawn({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        size: 8 + Math.random() * 12,
        color: colors[i % colors.length],
        maxLife: 0.4 + Math.random() * 0.42,
        gravity: 210,
        rotation: Math.random() * 6.28,
        vRot: (Math.random() - 0.5) * 12,
        shape: i % 3 === 0 ? 'star' : 'circle',
      });
    }
  }

  public emitConfetti(x: number, y: number, count = 42): void {
    const n = Math.round(count * Math.max(0.4, this.getBudgetScale()));
    const colors = ['#22d3ee', '#fb7185', '#facc15', '#a855f7', '#34d399', '#fb923c'];
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
      const spd = 160 + Math.random() * 300;
      this.spawn({
        x: x + (Math.random() - 0.5) * 120,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 80,
        size: 7 + Math.random() * 6,
        color: colors[i % colors.length],
        maxLife: 1.1 + Math.random() * 0.9,
        gravity: 280,
        rotation: Math.random() * 6.28,
        vRot: (Math.random() - 0.5) * 16,
        shape: 'rect',
      });
    }
  }

  public emitTrail(x: number, y: number, speed: number, trail: TrailId, dtSec: number): void {
    if (!this.enabled || trail === 'none' || speed < 5.5) return;

    this.trailAccum += dtSec;
    if (trail === 'cyan_ribbon' || trail === 'rainbow') {
      if (this.trailAccum >= 0.018) {
        this.trailAccum = 0;
        this.trailPoints.push({ x, y, life: 0.34 });
        if (this.trailPoints.length > 22) this.trailPoints.shift();
      }
      return;
    }

    const rate = this.quality === 'low' ? 0.065 : 0.032;
    if (this.trailAccum < rate) return;
    this.trailAccum = 0;

    if (trail === 'spark') {
      this.spawn({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 50,
        vy: (Math.random() - 0.5) * 50,
        size: 5 + Math.random() * 3,
        color: Math.random() > 0.5 ? '#fb923c' : '#facc15',
        maxLife: 0.3,
        gravity: 80,
        shape: 'spark',
      });
    } else if (trail === 'stars') {
      this.spawn({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 40,
        vy: -25 - Math.random() * 30,
        size: 6 + Math.random() * 4,
        color: '#facc15',
        maxLife: 0.5,
        gravity: 40,
        vRot: 6,
        shape: 'star',
      });
    } else if (trail === 'flame') {
      this.spawn({
        x: x + (Math.random() - 0.5) * 14,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 35,
        vy: -30 - Math.random() * 40,
        size: 9 + Math.random() * 5,
        color: Math.random() > 0.45 ? '#f97316' : '#f43f5e',
        maxLife: 0.36,
        gravity: -80,
        shape: 'circle',
      });
    }
  }

  public update(dtSec: number): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life -= dtSec;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      if (p.shape === 'ring') {
        p.size += dtSec * 195;
      } else {
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        p.vy += p.gravity * dtSec;
        p.rotation += p.vRot * dtSec;
      }
      p.alpha = Math.max(0, p.life / p.maxLife);
    }

    for (let i = this.trailPoints.length - 1; i >= 0; i--) {
      this.trailPoints[i].life -= dtSec;
      if (this.trailPoints[i].life <= 0) {
        this.trailPoints.splice(i, 1);
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life -= dtSec;
      pop.y += pop.vy * dtSec;
      pop.vy *= Math.pow(0.25, dtSec);
      if (pop.life <= 0) {
        this.popups.splice(i, 1);
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D, trailStyle: TrailId): void {
    // Draw ribbon trail if active
    if (this.trailPoints.length > 1) {
      const rainbow = ['#f43f5e', '#fb923c', '#facc15', '#34d399', '#22d3ee', '#a855f7'];
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < this.trailPoints.length; i++) {
        const a = this.trailPoints[i - 1];
        const b = this.trailPoints[i];
        const ratio = i / this.trailPoints.length;
        ctx.globalAlpha = ratio * 0.72 * Math.min(1, b.life / 0.2);
        ctx.strokeStyle =
          trailStyle === 'rainbow' ? rainbow[i % rainbow.length] : '#22d3ee';
        ctx.lineWidth = ratio * 16;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const p of this.pool) {
      if (!p.active) continue;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4 * p.alpha + 1;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'circle') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'rect') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else if (p.shape === 'spark') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(p.size * 1.6, 0);
        ctx.lineTo(0, p.size * 0.45);
        ctx.lineTo(-p.size * 1.2, 0);
        ctx.lineTo(0, -p.size * 0.45);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'star') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const outer = (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const inner = outer + Math.PI / 5;
          if (i === 0) ctx.moveTo(Math.cos(outer) * p.size, Math.sin(outer) * p.size);
          else ctx.lineTo(Math.cos(outer) * p.size, Math.sin(outer) * p.size);
          ctx.lineTo(Math.cos(inner) * p.size * 0.45, Math.sin(inner) * p.size * 0.45);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  public renderPopups(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const pop of this.popups) {
      const progress = 1 - pop.life / pop.maxLife;
      const bounce = progress < 0.16 ? 0.6 + (progress / 0.16) * 0.58 : 1.18 - Math.min(0.18, (progress - 0.16) * 0.4);
      const alpha = pop.life < 0.3 ? pop.life / 0.3 : 1;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.translate(pop.x, pop.y);
      ctx.scale(bounce * pop.scale, bounce * pop.scale);
      ctx.font = '900 22px "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#0b1122';
      ctx.lineJoin = 'round';
      ctx.strokeText(pop.text, 0, 0);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }
}
