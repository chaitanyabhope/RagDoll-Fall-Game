import { useEffect, useRef } from 'react';
import type { FacialExpression, RagdollSkin } from '../game/GameConfig';
import { drawRagdollSkinPreview } from '../game/Renderer';

interface SkinPreviewCanvasProps {
  skin: RagdollSkin;
  size?: number;
  expression?: FacialExpression;
  active?: boolean;
}

export function SkinPreviewCanvas({
  skin,
  size = 116,
  expression = 'happy',
  active = true,
}: SkinPreviewCanvasProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, size, size);
      drawRagdollSkinPreview(ctx, size * 0.5, size * 0.58, size / 122, skin, expression, t);
      if (active) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    draw(start);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [skin, size, expression, active]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: size }}
      className="block mx-auto"
      aria-hidden="true"
    />
  );
}
