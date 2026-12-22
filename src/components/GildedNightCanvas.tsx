import React, { useEffect, useRef } from 'react';

interface GildedNightCanvasProps {
  active: boolean;
}

interface FairyLight {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  warm: boolean;
}

interface SkyLantern {
  x: number;
  y: number;
  size: number;
  vy: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  alpha: number;
}

/**
 * HTML5 Canvas ambient background for "Gilded Night":
 * Slowly rising warm glowing sky lanterns and softly twinkling champagne-gold fairy lights
 * over a deep midnight-navy sky (#070B19).
 */
export const GildedNightCanvas: React.FC<GildedNightCanvasProps> = ({ active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let hidden = document.hidden;

    const fairyLights: FairyLight[] = [];
    const lanterns: SkyLantern[] = [];

    const seedScene = (w: number, h: number) => {
      fairyLights.length = 0;
      lanterns.length = 0;

      const starCount = Math.min(58, Math.max(26, Math.round((w * h) / 14000)));
      for (let i = 0; i < starCount; i++) {
        fairyLights.push({
          x: Math.random() * w,
          y: Math.random() * h,
          radius: 0.7 + Math.random() * 1.45,
          baseAlpha: 0.22 + Math.random() * 0.52,
          phase: Math.random() * Math.PI * 2,
          speed: 0.8 + Math.random() * 1.6,
          warm: Math.random() > 0.35,
        });
      }

      const lanternCount = Math.min(14, Math.max(7, Math.round(w / 62)));
      for (let i = 0; i < lanternCount; i++) {
        lanterns.push({
          x: Math.random() * w,
          y: Math.random() * (h + 120),
          size: 7 + Math.random() * 9.5,
          vy: 10 + Math.random() * 15, // px/sec slow upward drift
          swayAmp: 8 + Math.random() * 14,
          swaySpeed: 0.45 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.48 + Math.random() * 0.4,
        });
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedScene(width, height);
    };

    resize();

    const drawFrame = (timeSec: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle fairy-light garland bokeh across upper sky
      for (const star of fairyLights) {
        const twinkle = 0.55 + 0.45 * Math.sin(timeSec * star.speed + star.phase);
        const alpha = star.baseAlpha * twinkle;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius * 2.2, 0, Math.PI * 2);
        ctx.fillStyle = star.warm
          ? `rgba(245, 214, 146, ${alpha * 0.22})`
          : `rgba(226, 232, 255, ${alpha * 0.18})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = star.warm
          ? `rgba(252, 233, 182, ${alpha})`
          : `rgba(235, 240, 255, ${alpha * 0.9})`;
        ctx.fill();
      }

      // 2. Slowly rising glowing sky lanterns
      for (const l of lanterns) {
        if (!prefersReduced) {
          l.y -= l.vy * dt;
          if (l.y < -48) {
            l.y = height + 36 + Math.random() * 50;
            l.x = Math.random() * width;
          }
        }
        const swayX = l.x + Math.sin(timeSec * l.swaySpeed + l.phase) * l.swayAmp;
        const flicker = 0.88 + 0.12 * Math.sin(timeSec * 3.4 + l.phase * 2);
        const w = l.size;
        const h = l.size * 1.32;

        // Warm outer ambient halo
        const halo = ctx.createRadialGradient(swayX, l.y, 1, swayX, l.y, w * 2.8);
        halo.addColorStop(0, `rgba(255, 198, 102, ${l.alpha * 0.42 * flicker})`);
        halo.addColorStop(0.55, `rgba(235, 154, 62, ${l.alpha * 0.14 * flicker})`);
        halo.addColorStop(1, 'rgba(235, 154, 62, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(swayX, l.y, w * 2.8, 0, Math.PI * 2);
        ctx.fill();

        // Tapered paper lantern silhouette
        ctx.save();
        ctx.translate(swayX, l.y);
        const tilt = Math.cos(timeSec * l.swaySpeed + l.phase) * 0.06;
        ctx.rotate(tilt);

        const bodyGrad = ctx.createLinearGradient(0, -h * 0.55, 0, h * 0.55);
        bodyGrad.addColorStop(0, `rgba(218, 134, 52, ${l.alpha * 0.72})`);
        bodyGrad.addColorStop(0.58, `rgba(255, 206, 114, ${l.alpha * 0.92 * flicker})`);
        bodyGrad.addColorStop(1, `rgba(255, 244, 204, ${l.alpha * flicker})`);

        ctx.beginPath();
        ctx.moveTo(-w * 0.36, -h * 0.5);
        ctx.quadraticCurveTo(0, -h * 0.64, w * 0.36, -h * 0.5);
        ctx.lineTo(w * 0.5, 0);
        ctx.lineTo(w * 0.28, h * 0.5);
        ctx.lineTo(-w * 0.28, h * 0.5);
        ctx.lineTo(-w * 0.5, 0);
        ctx.closePath();
        ctx.fillStyle = bodyGrad;
        ctx.fill();

        // Inner warm flame dot
        ctx.beginPath();
        ctx.arc(0, h * 0.24, Math.max(1.2, w * 0.15), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 251, 232, ${Math.min(1, l.alpha * 1.1)})`;
        ctx.fill();
        ctx.restore();
      }
    };

    if (prefersReduced) {
      drawFrame(1, 0);
      return;
    }

    let lastTs = performance.now();
    const tick = (now: number) => {
      if (!hidden) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        drawFrame(now / 1000, dt);
      }
      lastTs = now;
      rafId = window.requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) {
        lastTs = performance.now();
      }
    };

    const observer =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(() => resize())
        : null;
    if (observer && canvas.parentElement) {
      observer.observe(canvas.parentElement);
    }
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10"
    />
  );
};
