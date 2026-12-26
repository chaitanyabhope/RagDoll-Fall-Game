import { PHYSICS_CONFIG } from './GameConfig';
import { clamp, lerp } from './rules';

export class Camera {
  public x = 0;
  public y = 0;
  public targetX = 0;
  public targetY = 0;
  public zoom = 1;
  private trauma = 0;
  public shakeOffsetX = 0;
  public shakeOffsetY = 0;

  public reset(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.targetX = x;
    this.targetY = y;
    this.trauma = 0;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
  }

  public addTrauma(amount: number, enabled: boolean): void {
    if (!enabled) return;
    this.trauma = clamp(this.trauma + amount, 0, 1);
  }

  public computeZoom(viewportWidth: number, worldWidth: number): number {
    // Fit the full 900px vertical chute nicely on portrait mobile & comfortably on desktop
    const widthZoom = viewportWidth / worldWidth;
    if (viewportWidth < 680) {
      return clamp(widthZoom, 0.36, 0.92);
    }
    return clamp(Math.min(widthZoom * 0.92, 1.02), 0.72, 1.02);
  }

  public update(
    dtSec: number,
    focusX: number,
    focusY: number,
    vy: number,
    worldWidth: number,
    worldHeight: number,
    viewportWidth: number,
    viewportHeight: number,
    shakeEnabled: boolean,
  ): void {
    this.zoom = this.computeZoom(viewportWidth, worldWidth);
    const viewW = viewportWidth / this.zoom;
    const viewH = viewportHeight / this.zoom;

    // Look ahead slightly in falling direction so player sees upcoming obstacles
    const lookAheadY = clamp(vy * 12, -80, 180);
    this.targetX = worldWidth * 0.5;
    if (viewW < worldWidth) {
      const halfViewW = viewW * 0.5;
      this.targetX = clamp(focusX, halfViewW, worldWidth - halfViewW);
    }

    const halfViewH = viewH * 0.5;
    const rawTargetY = focusY + lookAheadY + viewH * 0.12;
    this.targetY = clamp(rawTargetY, Math.min(halfViewH, worldHeight * 0.5), Math.max(halfViewH, worldHeight - halfViewH));

    const smoothFactor = 1 - Math.exp(-PHYSICS_CONFIG.cameraSmooth * dtSec);
    this.x = lerp(this.x, this.targetX, smoothFactor);
    this.y = lerp(this.y, this.targetY, smoothFactor);

    // Decaying trauma^2 camera shake
    if (shakeEnabled && this.trauma > 0.001) {
      this.trauma = Math.max(0, this.trauma - dtSec * 2.4);
      const power = this.trauma * this.trauma;
      const mag = PHYSICS_CONFIG.shakeMaxPx * power;
      this.shakeOffsetX = (Math.random() * 2 - 1) * mag;
      this.shakeOffsetY = (Math.random() * 2 - 1) * mag;
    } else {
      this.trauma = 0;
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }
  }

  public screenToWorld(
    clientX: number,
    clientY: number,
    rect: DOMRect,
  ): { x: number; y: number } {
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const wx = (sx - rect.width * 0.5) / this.zoom + this.x;
    const wy = (sy - rect.height * 0.5) / this.zoom + this.y;
    return { x: wx, y: wy };
  }
}
