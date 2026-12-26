import type Matter from 'matter-js';
import type {
  FacialExpression,
  GraphicsQuality,
  LaunchVector,
  LevelDef,
  ObstacleDef,
  RagdollSkin,
  TrailId,
} from './GameConfig';
import type { Ragdoll } from './Ragdoll';
import type { Camera } from './Camera';
import type { ParticleManager } from './ParticleManager';

export interface RenderableObstacle {
  def: ObstacleDef;
  body: Matter.Body;
  extraBodies?: Matter.Body[];
  active: boolean;
  pulseTimer: number;
  triggered: boolean;
  fallTimer: number;
  pivotX?: number;
  pivotY?: number;
  currentAngle?: number;
  exploded?: boolean;
  duckSquish?: number;
}

export interface RenderableCoin {
  x: number;
  y: number;
  value: number;
  collected: boolean;
  bobPhase: number;
}

export interface RenderContextData {
  level: LevelDef;
  ragdoll: Ragdoll;
  skin: RagdollSkin;
  trail: TrailId;
  obstacles: RenderableObstacle[];
  coins: RenderableCoin[];
  camera: Camera;
  particles: ParticleManager;
  timeSec: number;
  quality: GraphicsQuality;
  isAiming: boolean;
  showLaunchHint: boolean;
  launchPreview: LaunchVector | null;
  phase: 'aim' | 'falling' | 'finished';
  isTitleDemo: boolean;
}

export function drawRagdollSkinPreview(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  skin: RagdollSkin,
  expression: FacialExpression = 'happy',
  timeSec = 0,
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const sway = Math.sin(timeSec * 3.1) * 0.08;
  ctx.rotate(sway);

  // Arms
  ctx.save();
  ctx.translate(-22, -6);
  ctx.rotate(0.45 + Math.sin(timeSec * 4) * 0.14);
  drawRoundedRect(ctx, -6, -12, 12, 34, 6, skin.armColor, skin.outlineColor, 3);
  ctx.restore();

  ctx.save();
  ctx.translate(22, -6);
  ctx.rotate(-0.55 - Math.sin(timeSec * 4.4) * 0.16);
  drawRoundedRect(ctx, -6, -12, 12, 34, 6, skin.armColor, skin.outlineColor, 3);
  ctx.restore();

  // Legs
  drawRoundedRect(ctx, -14, 20, 12, 34, 6, skin.legColor, skin.outlineColor, 3);
  drawRoundedRect(ctx, 2, 20, 12, 34, 6, skin.legColor, skin.outlineColor, 3);

  // Torso
  drawRoundedRect(ctx, -15, -18, 30, 44, 10, skin.torsoColor, skin.outlineColor, 3.5);
  drawSkinTorsoDetail(ctx, skin, 28, 42);

  // Head
  ctx.save();
  ctx.translate(0, -37);
  drawHead(ctx, skin, 18, expression, timeSec, false);
  ctx.restore();

  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke: string,
  lineWidth = 3,
): void {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawSkinTorsoDetail(
  ctx: CanvasRenderingContext2D,
  skin: RagdollSkin,
  w: number,
  h: number,
): void {
  if (skin.id === 'classic') {
    // Classic crash-test target emblem on chest
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 6.2, 0, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 6.2, Math.PI, Math.PI * 1.5);
    ctx.closePath();
    ctx.fill();
  } else if (skin.id === 'ninja') {
    ctx.strokeStyle = skin.accentColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-w * 0.45, -h * 0.35);
    ctx.lineTo(w * 0.45, h * 0.35);
    ctx.stroke();
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(-w * 0.48, 8, w * 0.96, 5);
  } else if (skin.id === 'robot') {
    drawRoundedRect(ctx, -9, -10, 18, 15, 3, '#0b1122', '#22d3ee', 1.8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-6, -5, 4, 4);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(2, -5, 4, 4);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-7, 10, 14, 3);
  } else if (skin.id === 'alien') {
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.ellipse(0, -2, 6, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -2, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.id === 'banana') {
    ctx.fillStyle = '#fef08a';
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(-4, -2, 4, 15, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-12, 14, 24, 5);
  }
}

function drawHead(
  ctx: CanvasRenderingContext2D,
  skin: RagdollSkin,
  r: number,
  expression: FacialExpression,
  timeSec: number,
  flash: boolean,
): void {
  // Skin-specific head accessories
  if (skin.id === 'robot') {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, -r - 11);
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, -r - 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (skin.id === 'alien') {
    for (const side of [-1, 1]) {
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(side * 6, -r + 2);
      ctx.quadraticCurveTo(side * 12, -r - 8, side * 14, -r - 12);
      ctx.stroke();
      ctx.fillStyle = '#e879f9';
      ctx.beginPath();
      ctx.arc(side * 14, -r - 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (skin.id === 'banana') {
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(-4, -r - 9, 8, 12, 3);
    ctx.fill();
  }

  // Head silhouette
  ctx.beginPath();
  if (skin.id === 'robot') {
    ctx.roundRect(-r * 0.95, -r * 0.95, r * 1.9, r * 1.9, 6);
  } else if (skin.id === 'banana') {
    ctx.ellipse(0, 0, r * 0.92, r * 1.08, 0, 0, Math.PI * 2);
  } else {
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  }
  ctx.fillStyle = flash ? '#ffffff' : skin.headColor;
  ctx.fill();
  ctx.strokeStyle = skin.outlineColor;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Top highlight
  if (!flash) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.45, r * 0.36, r * 0.18, -0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ninja headband
  if (skin.id === 'ninja' && !flash) {
    ctx.fillStyle = skin.accentColor;
    ctx.fillRect(-r + 1, -r * 0.42, r * 2 - 2, 7);
    const wave = Math.sin(timeSec * 8) * 3;
    ctx.beginPath();
    ctx.moveTo(-r + 2, -r * 0.28);
    ctx.lineTo(-r - 13, -r * 0.1 + wave);
    ctx.lineTo(-r - 11, -r * 0.4 + wave);
    ctx.closePath();
    ctx.fill();
  }

  // Facial expressions
  if (flash) return;
  const ink = skin.id === 'ninja' ? '#ffffff' : '#0f172a';
  const eyeY = -3;
  const eyeSep = 6.5;

  if (skin.id === 'alien') {
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.ellipse(-eyeSep, eyeY, 4.8, 6.2, -0.25, 0, Math.PI * 2);
    ctx.ellipse(eyeSep, eyeY, 4.8, 6.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSep - 1.5, eyeY - 2, 1.8, 0, Math.PI * 2);
    ctx.arc(eyeSep - 1.5, eyeY - 2, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'dizzy') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    for (const sx of [-eyeSep, eyeSep]) {
      ctx.beginPath();
      ctx.arc(sx, eyeY, 4, timeSec * 10, timeSec * 10 + Math.PI * 1.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sx, eyeY, 1.5, 0, Math.PI * 2);
      ctx.fillStyle = ink;
      ctx.fill();
    }
  } else if (expression === 'ko') {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.5;
    for (const sx of [-eyeSep, eyeSep]) {
      ctx.beginPath();
      ctx.moveTo(sx - 3.5, eyeY - 3.5);
      ctx.lineTo(sx + 3.5, eyeY + 3.5);
      ctx.moveTo(sx + 3.5, eyeY - 3.5);
      ctx.lineTo(sx - 3.5, eyeY + 3.5);
      ctx.stroke();
    }
  } else if (expression === 'shocked') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    for (const sx of [-eyeSep, eyeSep]) {
      ctx.beginPath();
      ctx.arc(sx, eyeY, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(sx, eyeY, 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
    }
  } else {
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(-eyeSep, eyeY, 2.7, 0, Math.PI * 2);
    ctx.arc(eyeSep, eyeY, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skin.id === 'ninja' ? '#fb7185' : '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeSep + 0.9, eyeY - 1, 0.9, 0, Math.PI * 2);
    ctx.arc(eyeSep + 0.9, eyeY - 1, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mouth
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  if (expression === 'shocked') {
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(0, 7.5, 4.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'happy') {
    ctx.beginPath();
    ctx.arc(0, 4.5, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (expression === 'dizzy') {
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.quadraticCurveTo(-2, 4, 0, 8);
    ctx.quadraticCurveTo(2, 12, 5, 8);
    ctx.stroke();
  } else if (expression === 'ko') {
    ctx.beginPath();
    ctx.moveTo(-5, 8);
    ctx.lineTo(5, 8);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-4, 7.5);
    ctx.quadraticCurveTo(0, 9.5, 4, 7.5);
    ctx.stroke();
  }
}

export class Renderer {
  public render(
    ctx: CanvasRenderingContext2D,
    viewportW: number,
    viewportH: number,
    data: RenderContextData,
  ): void {
    const { level, camera, timeSec, quality } = data;

    // 1. Vibrant arcade vertical sky gradient
    const depthRatio = Math.min(1, Math.max(0, camera.y / level.worldHeight));
    const bgGrad = ctx.createLinearGradient(0, 0, 0, viewportH);
    bgGrad.addColorStop(0, level.skyTop);
    bgGrad.addColorStop(0.55, level.skyMid);
    bgGrad.addColorStop(1, level.skyBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewportW, viewportH);

    // Subtle parallax background geometry (skipped on low quality)
    if (quality !== 'low') {
      this.renderParallaxBackground(ctx, viewportW, viewportH, camera.y, level.accentColor, timeSec, depthRatio);
    }

    // 2. Enter world space
    ctx.save();
    ctx.translate(viewportW * 0.5 + camera.shakeOffsetX, viewportH * 0.5 + camera.shakeOffsetY);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    // World bounds framing walls (colorful arcade chute borders)
    this.renderChuteWalls(ctx, level, timeSec);

    // Altitude markers every 25m
    this.renderDepthMarkers(ctx, level, camera, viewportH);

    // Finish zone banner
    this.renderFinishZone(ctx, level, timeSec);

    // Launch tower pad & indicator
    if (!data.isTitleDemo) {
      this.renderLaunchStation(ctx, level, timeSec, data.phase === 'aim');
    }

    // Obstacles
    for (const obs of data.obstacles) {
      if (!obs.active) continue;
      // Simple vertical culling
      const halfCull = (viewportH / camera.zoom) * 0.72 + 260;
      if (Math.abs(obs.body.position.y - camera.y) > halfCull && obs.def.type !== 'pendulum' && obs.def.type !== 'hammer') {
        continue;
      }
      this.renderObstacle(ctx, obs, timeSec);
    }

    // Coins
    for (const coin of data.coins) {
      if (coin.collected) continue;
      this.renderCoin(ctx, coin, timeSec);
    }

    // Aiming trajectory preview
    if (data.phase === 'aim' && !data.isTitleDemo && (data.isAiming || data.showLaunchHint)) {
      this.renderLaunchPreview(ctx, level.spawnX, level.spawnY, data.launchPreview, data.isAiming, timeSec);
    }

    // Particle trails behind ragdoll
    data.particles.render(ctx, data.trail);

    // Jointed Ragdoll character
    this.renderRagdoll(ctx, data.ragdoll, data.skin, timeSec);

    // Floating score popups
    data.particles.renderPopups(ctx);

    ctx.restore();
  }

  private renderParallaxBackground(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    camY: number,
    accent: string,
    timeSec: number,
    _depthRatio: number,
  ): void {
    ctx.save();
    // Soft geometric clouds / arcade stripes scrolling slowly
    const stripeSpacing = 180;
    const offset = -(camY * 0.15) % stripeSpacing;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    for (let y = offset - stripeSpacing; y < h + stripeSpacing; y += stripeSpacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y - 48);
      ctx.lineTo(w, y - 6);
      ctx.lineTo(0, y + 42);
      ctx.closePath();
      ctx.fill();
    }

    // Floating distant shapes
    const dots = 14;
    for (let i = 0; i < dots; i++) {
      const px = ((i * 197 + 90) % Math.max(1, w));
      const pyRaw = ((i * 233) - camY * (0.08 + (i % 3) * 0.05) + timeSec * 12) % (h + 120);
      const py = (pyRaw + h + 120) % (h + 120) - 60;
      const rad = 10 + (i % 4) * 9;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : accent + '1a';
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private renderChuteWalls(ctx: CanvasRenderingContext2D, level: LevelDef, _timeSec: number): void {
    const w = level.worldWidth;
    const h = level.worldHeight + 400;

    // Slight dark inner chute backdrop for clear figure-ground separation
    ctx.fillStyle = 'rgba(11, 17, 34, 0.24)';
    ctx.fillRect(0, -120, w, h);

    // Subtle vertical grid guide lines
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 2;
    for (let gx = 150; gx < w; gx += 150) {
      ctx.beginPath();
      ctx.moveTo(gx, -100);
      ctx.lineTo(gx, level.finishY + 80);
      ctx.stroke();
    }

    // Left & right structural arcade walls with diagonal hazard chevrons
    for (const side of ['left', 'right'] as const) {
      const wx = side === 'left' ? -56 : w;
      ctx.fillStyle = '#172554';
      ctx.fillRect(wx, -200, 56, h + 200);
      ctx.fillStyle = level.accentColor;
      ctx.fillRect(side === 'left' ? -8 : w, -200, 8, h + 200);

      // Subtle repeating rail rivets
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      for (let ry = 0; ry < level.worldHeight; ry += 120) {
        const rx = side === 'left' ? -28 : w + 28;
        ctx.beginPath();
        ctx.arc(rx, ry, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private renderDepthMarkers(
    ctx: CanvasRenderingContext2D,
    level: LevelDef,
    camera: Camera,
    viewportH: number,
  ): void {
    const halfView = (viewportH / camera.zoom) * 0.6;
    const startY = level.spawnY;
    ctx.save();
    ctx.font = '800 18px "Arial Rounded MT Bold", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.textAlign = 'left';
    for (let m = 25; startY + m * 22 < level.finishY - 60; m += 25) {
      const y = startY + m * 22;
      if (Math.abs(y - camera.y) > halfView) continue;
      ctx.fillText(`${m}m`, 18, y - 6);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.setLineDash([8, 12]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(level.worldWidth, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  private renderLaunchStation(
    ctx: CanvasRenderingContext2D,
    level: LevelDef,
    timeSec: number,
    showPulse: boolean,
  ): void {
    ctx.save();
    ctx.translate(level.spawnX, level.spawnY);
    if (showPulse) {
      const pulse = 1 + Math.sin(timeSec * 5) * 0.08;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, 56 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  private renderFinishZone(ctx: CanvasRenderingContext2D, level: LevelDef, timeSec: number): void {
    const fx = level.finishX ?? level.worldWidth * 0.5;
    const fw = level.finishWidth ?? 520;
    const fy = level.finishY;
    const left = fx - fw * 0.5;

    ctx.save();
    // Glowing soft landing zone carpet
    const grad = ctx.createLinearGradient(0, fy - 70, 0, fy);
    grad.addColorStop(0, 'rgba(52, 211, 153, 0)');
    grad.addColorStop(1, 'rgba(52, 211, 153, 0.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(left, fy - 70, fw, 70);

    // Checkered finish platform
    const sq = 26;
    const cols = Math.ceil(fw / sq);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, fy, fw, 40, 12);
    ctx.clip();
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#0f172a';
        ctx.fillRect(left + c * sq, fy + r * 20, sq, 20);
      }
    }
    ctx.restore();

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(left, fy, fw, 40, 12);
    ctx.stroke();

    // Finish sign flags
    const bob = Math.sin(timeSec * 4) * 3;
    ctx.font = '900 30px "Arial Rounded MT Bold", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#0b1122';
    ctx.strokeText('FINISH', fx, fy - 18 + bob);
    ctx.fillStyle = '#34d399';
    ctx.fillText('FINISH', fx, fy - 18 + bob);

    // Under-finish floor
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-60, fy + 42, level.worldWidth + 120, 320);
    ctx.restore();
  }

  private renderCoin(ctx: CanvasRenderingContext2D, coin: RenderableCoin, timeSec: number): void {
    const bob = Math.sin(timeSec * 4 + coin.bobPhase) * 5;
    const spinScaleX = 0.68 + Math.abs(Math.cos(timeSec * 3.4 + coin.bobPhase)) * 0.32;
    ctx.save();
    ctx.translate(coin.x, coin.y + bob);
    ctx.scale(spinScaleX, 1);

    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#0b1122';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-3, -3, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b45309';
    ctx.font = '900 14px "Arial Rounded MT Bold", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 1);
    ctx.restore();
  }

  private renderLaunchPreview(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    launch: LaunchVector | null,
    isAiming: boolean,
    timeSec: number,
  ): void {
    const vx = launch ? launch.vx : 10.5;
    const vy = launch ? launch.vy : 4.2;
    const power = launch ? launch.power : 0.62;

    ctx.save();
    // Dotted physics arc prediction
    const dotCount = isAiming ? 12 : 7;
    for (let i = 1; i <= dotCount; i++) {
      const t = i * 3.1;
      const px = x + vx * t;
      const py = y + vy * t + 0.5 * 0.42 * t * t;
      const ratio = 1 - i / (dotCount + 1);
      ctx.globalAlpha = isAiming ? 0.92 * ratio : 0.45 * ratio * (0.7 + Math.sin(timeSec * 4) * 0.3);
      ctx.fillStyle = power > 0.78 ? '#fb7185' : power > 0.48 ? '#facc15' : '#22d3ee';
      ctx.strokeStyle = '#0b1122';
      ctx.lineWidth = 2.5;
      const r = 5 + ratio * 7;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (isAiming && launch) {
      // Bold aiming arrow near ragdoll
      const arrowLen = 64 + power * 78;
      const ax = x + Math.cos(launch.angle) * arrowLen;
      const ay = y + Math.sin(launch.angle) * arrowLen;
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#0b1122';
      ctx.lineWidth = 12;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(ax, ay);
      ctx.stroke();

      ctx.strokeStyle = power > 0.78 ? '#fb7185' : power > 0.48 ? '#facc15' : '#22d3ee';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(ax, ay);
      ctx.stroke();

      // Arrowhead
      ctx.translate(ax, ay);
      ctx.rotate(launch.angle);
      ctx.fillStyle = power > 0.78 ? '#fb7185' : power > 0.48 ? '#facc15' : '#22d3ee';
      ctx.strokeStyle = '#0b1122';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(-8, -11);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-8, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderObstacle(ctx: CanvasRenderingContext2D, obs: RenderableObstacle, timeSec: number): void {
    const { def, body } = obs;
    const pulse = obs.pulseTimer > 0 ? 1 + Math.sin(obs.pulseTimer * 28) * 0.16 * obs.pulseTimer * 3 : 1;

    ctx.save();
    if (def.type === 'pendulum' || def.type === 'hammer') {
      const px = obs.pivotX ?? def.x;
      const py = obs.pivotY ?? def.y;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(body.position.x, body.position.y);
      ctx.stroke();

      // Pivot bolt
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#0b1122';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    if (def.type === 'boxing_glove') {
      const anchorX = obs.pivotX ?? def.x;
      const anchorY = obs.pivotY ?? def.y;
      // Accordion spring arm
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 6;
      ctx.beginPath();
      const segs = 6;
      ctx.moveTo(anchorX, anchorY);
      for (let i = 1; i <= segs; i++) {
        const t = i / segs;
        const sx = anchorX + (body.position.x - anchorX) * t;
        const sy = anchorY + (i % 2 === 0 ? -12 : 12);
        ctx.lineTo(sx, i === segs ? anchorY : sy);
      }
      ctx.stroke();
    }

    ctx.translate(body.position.x, body.position.y);
    ctx.rotate(body.angle);
    ctx.scale(pulse, pulse);

    switch (def.type) {
      case 'platform':
      case 'wall':
      case 'ramp':
      case 'pillar':
      case 'moving_platform':
      case 'falling_platform': {
        const w = def.width ?? 160;
        const h = def.height ?? 26;
        const color = def.color ?? '#38bdf8';
        drawRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, 8, color, '#0b1122', 3.5);
        // Gloss top strip
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(-w * 0.46, -h * 0.36, w * 0.92, Math.max(4, h * 0.22));
        if (def.type === 'falling_platform') {
          // Cracks
          ctx.strokeStyle = '#0b1122';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(-w * 0.14, -h * 0.5);
          ctx.lineTo(-w * 0.05, 0);
          ctx.lineTo(-w * 0.12, h * 0.5);
          ctx.moveTo(w * 0.18, -h * 0.5);
          ctx.lineTo(w * 0.1, 2);
          ctx.stroke();
        }
        if (def.type === 'moving_platform') {
          ctx.fillStyle = '#0b1122';
          for (const sx of [-w * 0.28, w * 0.28]) {
            ctx.beginPath();
            ctx.arc(sx, 0, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        break;
      }

      case 'push_block': {
        const w = def.width ?? 70;
        const h = def.height ?? 70;
        drawRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, 10, def.color ?? '#facc15', '#0b1122', 4);
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 3;
        ctx.strokeRect(-w * 0.32, -h * 0.32, w * 0.64, h * 0.64);
        break;
      }

      case 'bumper': {
        const r = def.radius ?? 36;
        const color = def.color ?? '#f43f5e';
        ctx.fillStyle = color;
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = obs.pulseTimer > 0 ? '#facc15' : color;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'inflatable': {
        const r = def.radius ?? 46;
        const color = def.color ?? '#fb7185';
        ctx.fillStyle = color;
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.34)';
        ctx.beginPath();
        ctx.ellipse(-r * 0.25, -r * 0.35, r * 0.38, r * 0.18, -0.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'spikes': {
        const w = def.width ?? 120;
        const h = def.height ?? 28;
        const count = Math.max(3, Math.floor(w / 24));
        const sw = w / count;
        ctx.fillStyle = '#f43f5e';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 3;
        for (let i = 0; i < count; i++) {
          const sx = -w * 0.5 + i * sw;
          ctx.beginPath();
          ctx.moveTo(sx, h * 0.5);
          ctx.lineTo(sx + sw * 0.5, -h * 0.5);
          ctx.lineTo(sx + sw, h * 0.5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#334155';
        ctx.fillRect(-w * 0.5, h * 0.32, w, 8);
        break;
      }

      case 'rotating_bar': {
        const w = def.width ?? 280;
        const h = def.height ?? 24;
        drawRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, 10, def.color ?? '#f97316', '#0b1122', 3.5);
        // Hazard stripes on ends
        ctx.fillStyle = '#0b1122';
        ctx.fillRect(-w * 0.44, -h * 0.42, 16, h * 0.84);
        ctx.fillRect(w * 0.44 - 16, -h * 0.42, 16, h * 0.84);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'wheel': {
        const r = def.radius ?? 110;
        const color = def.color ?? '#22d3ee';
        // Outer ring
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.arc(0, 0, r - 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.arc(0, 0, r - 8, 0, Math.PI * 2);
        ctx.stroke();
        // Spokes
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 4);
          drawRoundedRect(ctx, -r, -10, r * 2, 20, 8, color, '#0b1122', 3);
          ctx.restore();
        }
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'springboard':
      case 'trampoline': {
        const w = def.width ?? 160;
        const h = def.height ?? 26;
        const bounceOffset = obs.pulseTimer > 0 ? Math.sin(obs.pulseTimer * 25) * 10 : 0;
        // Spring coils underneath
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 5;
        for (const sx of [-w * 0.28, w * 0.28]) {
          ctx.beginPath();
          ctx.moveTo(sx, h * 0.48);
          ctx.lineTo(sx - 10, h * 0.1 + bounceOffset * 0.5);
          ctx.lineTo(sx + 10, -h * 0.2 + bounceOffset);
          ctx.stroke();
        }
        const padColor = def.type === 'trampoline' ? '#22d3ee' : '#34d399';
        drawRoundedRect(ctx, -w * 0.5, -h * 0.55 + bounceOffset, w, h * 0.72, 10, padColor, '#0b1122', 3.5);
        // Up chevrons
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-14, -h * 0.12 + bounceOffset);
        ctx.lineTo(0, -h * 0.36 + bounceOffset);
        ctx.lineTo(14, -h * 0.12 + bounceOffset);
        ctx.stroke();
        break;
      }

      case 'bouncy_ball': {
        const r = def.radius ?? 28;
        ctx.fillStyle = def.color ?? '#f43f5e';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(-r * 0.32, -r * 0.32, r * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        break;
      }

      case 'barrel': {
        drawRoundedRect(ctx, -22, -30, 44, 60, 8, '#ef4444', '#0b1122', 3.5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-22, -14, 44, 28);
        ctx.fillStyle = '#facc15';
        ctx.font = '900 15px "Arial Rounded MT Bold", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TNT', 0, 1);
        break;
      }

      case 'pendulum': {
        const r = def.radius ?? 38;
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fb7185';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'hammer': {
        drawRoundedRect(ctx, -46, -26, 92, 52, 10, '#f97316', '#0b1122', 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-46, -26, 18, 52);
        ctx.fillRect(28, -26, 18, 52);
        break;
      }

      case 'rubber_duck': {
        const r = def.radius ?? 38;
        ctx.scale(1 + (obs.duckSquish ?? 0) * 0.2, 1 - (obs.duckSquish ?? 0) * 0.18);
        // Body
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(0, r * 0.15, r * 0.95, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Head
        ctx.beginPath();
        ctx.arc(r * 0.35, -r * 0.45, r * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Beak
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.ellipse(r * 0.85, -r * 0.4, r * 0.28, r * 0.16, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Eye
        ctx.fillStyle = '#0b1122';
        ctx.beginPath();
        ctx.arc(r * 0.48, -r * 0.56, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Wing
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(-r * 0.1, r * 0.16, r * 0.36, 0.2, Math.PI - 0.2);
        ctx.stroke();
        break;
      }

      case 'boxing_glove': {
        const side = def.hitSide === 'right' ? 1 : -1;
        ctx.scale(side, 1);
        ctx.fillStyle = '#ef4444';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(8, 0, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Thumb
        ctx.beginPath();
        ctx.arc(0, 24, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Cuff
        drawRoundedRect(ctx, -34, -18, 22, 36, 6, '#facc15', '#0b1122', 3);
        break;
      }

      case 'banana_peel': {
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-28, 12);
        ctx.quadraticCurveTo(-8, -14, 0, -14);
        ctx.quadraticCurveTo(8, -14, 28, 12);
        ctx.quadraticCurveTo(10, 4, 0, 8);
        ctx.quadraticCurveTo(-10, 4, -28, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-3, -18, 6, 8);
        break;
      }

      case 'fan': {
        const w = def.width ?? 64;
        const h = def.height ?? 180;
        const fx = def.forceX ?? 0;
        const fy = def.forceY ?? 0;
        const range = def.range ?? 500;
        const isUp = Math.abs(fy) > Math.abs(fx);

        // Wind stream lines
        ctx.save();
        const dir = isUp ? -1 : fx >= 0 ? 1 : -1;
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          const offset = ((timeSec * 360 + i * 110) % range);
          const lane = -((isUp ? w : h) * 0.36) + (i % 4) * ((isUp ? w : h) * 0.24);
          ctx.globalAlpha = Math.sin((offset / range) * Math.PI) * 0.65;
          ctx.beginPath();
          if (isUp) {
            ctx.moveTo(lane, -h * 0.5 + offset * dir);
            ctx.lineTo(lane, -h * 0.5 + (offset + 52) * dir);
          } else {
            ctx.moveTo(dir * (w * 0.5 + offset), lane);
            ctx.lineTo(dir * (w * 0.5 + offset + 52), lane);
          }
          ctx.stroke();
        }
        ctx.restore();

        // Housing
        drawRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, 10, '#334155', '#0b1122', 4);
        // Spinning blades
        const spin = Math.sin(timeSec * 22);
        ctx.fillStyle = '#38bdf8';
        if (isUp) {
          ctx.fillRect(-w * 0.38 * Math.abs(spin), -6, w * 0.76 * Math.abs(spin), 12);
        } else {
          ctx.fillRect(-6, -h * 0.38 * Math.abs(spin), 12, h * 0.76 * Math.abs(spin));
        }
        break;
      }

      case 'bowling_ball': {
        const r = def.radius ?? 26;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(-6, -6, 3.2, 0, Math.PI * 2);
        ctx.arc(4, -8, 3.2, 0, Math.PI * 2);
        ctx.arc(-2, 2, 3.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }

  private renderRagdoll(
    ctx: CanvasRenderingContext2D,
    ragdoll: Ragdoll,
    skin: RagdollSkin,
    timeSec: number,
  ): void {
    const flash = ragdoll.isHitFlashing();
    const { parts } = ragdoll;

    const drawPart = (body: Matter.Body, w: number, h: number, r: number, color: string) => {
      ctx.save();
      ctx.translate(body.position.x, body.position.y);
      ctx.rotate(body.angle);
      drawRoundedRect(ctx, -w * 0.5, -h * 0.5, w, h, r, flash ? '#ffffff' : color, skin.outlineColor, 3);
      ctx.restore();
    };

    // Back limbs
    drawPart(parts.upperLegL, 14, 26, 6, skin.legColor);
    drawPart(parts.lowerLegL, 12, 26, 5, skin.legColor);
    drawPart(parts.upperArmL, 12, 24, 5, skin.armColor);
    drawPart(parts.lowerArmL, 11, 22, 5, skin.armColor);

    // Torso
    ctx.save();
    ctx.translate(parts.torso.position.x, parts.torso.position.y);
    ctx.rotate(parts.torso.angle);
    drawRoundedRect(ctx, -14, -22, 28, 44, 10, flash ? '#ffffff' : skin.torsoColor, skin.outlineColor, 3.5);
    if (!flash) drawSkinTorsoDetail(ctx, skin, 28, 44);
    ctx.restore();

    // Front limbs
    drawPart(parts.upperLegR, 14, 26, 6, skin.legColor);
    drawPart(parts.lowerLegR, 12, 26, 5, skin.legColor);
    drawPart(parts.upperArmR, 12, 24, 5, skin.armColor);
    drawPart(parts.lowerArmR, 11, 22, 5, skin.armColor);

    // Head
    ctx.save();
    ctx.translate(parts.head.position.x, parts.head.position.y);
    ctx.rotate(parts.head.angle);
    drawHead(ctx, skin, 17, ragdoll.expression, timeSec, flash);
    ctx.restore();

    // Spinning cartoon dizzy stars above head
    if (ragdoll.spinningStarsTimer > 0) {
      ctx.save();
      ctx.translate(parts.head.position.x, parts.head.position.y - 26);
      for (let i = 0; i < 3; i++) {
        const a = timeSec * 6.5 + (i * Math.PI * 2) / 3;
        const sx = Math.cos(a) * 20;
        const sy = Math.sin(a) * 7;
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#0b1122';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
