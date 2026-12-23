import React, { useEffect, useRef } from 'react';
import type { AmbientMotionMode } from '@shared/types';

interface AmbientCanvasProps {
  theme: 'light' | 'dark';
  motion: AmbientMotionMode;
}

interface PetalParticle {
  x: number;
  y: number;
  size: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  alpha: number;
  phase: number;
  colorIndex: number;
}

const LIGHT_PETAL_COLORS = [
  'rgba(218, 179, 232, ',
  'rgba(245, 206, 222, ',
  'rgba(182, 224, 212, ',
  'rgba(255, 240, 226, '
];

const DARK_FIREFLY_COLORS = [
  'rgba(244, 208, 139, ',
  'rgba(196, 181, 253, ',
  'rgba(134, 226, 205, '
];

/**
 * Lightweight DPR-scaled ambient backdrop:
 * - Light Mode: soft drifting lotus petals & faint sunlit shimmer
 * - Dark Mode: serene glowing fireflies & subtle crescent moon halo
 * Pauses automatically when tab/window is unfocused or `motion === 'off'`.
 */
export const AmbientCanvas: React.FC<AmbientCanvasProps> = ({ theme, motion }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (motion === 'off' || prefersReduced) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = (): void => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const count =
      motion === 'minimal' ? (theme === 'dark' ? 16 : 11) : theme === 'dark' ? 34 : 22;

    const particles: PetalParticle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: theme === 'dark' ? 1.8 + Math.random() * 2.8 : 5 + Math.random() * 7,
      vx: theme === 'dark' ? (Math.random() - 0.5) * 0.22 : 0.18 + Math.random() * 0.28,
      vy: theme === 'dark' ? -0.14 + Math.random() * -0.16 : 0.22 + Math.random() * 0.28,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.012,
      alpha: 0.28 + Math.random() * 0.42,
      phase: idx * 1.13 + Math.random() * Math.PI,
      colorIndex: idx % (theme === 'dark' ? DARK_FIREFLY_COLORS.length : LIGHT_PETAL_COLORS.length)
    }));

    let time = 0;
    let isVisible = document.visibilityState === 'visible';

    const onVisibility = (): void => {
      isVisible = document.visibilityState === 'visible';
      if (isVisible && rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    };

    const drawCrescentGlow = (): void => {
      if (theme !== 'dark') return;
      const cx = width - 135;
      const cy = 118;
      const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, 130);
      halo.addColorStop(0, 'rgba(244, 219, 162, 0.18)');
      halo.addColorStop(0.5, 'rgba(196, 181, 253, 0.06)');
      halo.addColorStop(1, 'rgba(196, 181, 253, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, 130, 0, Math.PI * 2);
      ctx.fill();
    };

    const render = (): void => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      time += 0.014;
      ctx.clearRect(0, 0, width, height);
      drawCrescentGlow();

      for (const p of particles) {
        if (theme === 'dark') {
          p.x += p.vx + Math.sin(time + p.phase) * 0.22;
          p.y += p.vy + Math.cos(time * 0.8 + p.phase) * 0.12;
          if (p.y < -16) {
            p.y = height + 16;
            p.x = Math.random() * width;
          }
          if (p.x < -16) p.x = width + 16;
          if (p.x > width + 16) p.x = -16;

          const twinkle = 0.5 + 0.5 * Math.sin(time * 1.9 + p.phase);
          const a = p.alpha * (0.35 + twinkle * 0.65);
          const color = DARK_FIREFLY_COLORS[p.colorIndex];
          const glow = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.size * 5.2);
          glow.addColorStop(0, `${color}${a.toFixed(3)})`);
          glow.addColorStop(0.35, `${color}${(a * 0.4).toFixed(3)})`);
          glow.addColorStop(1, `${color}0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 5.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255, 250, 232, ${(a * 0.9).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else {
          p.x += p.vx + Math.sin(time * 0.9 + p.phase) * 0.35;
          p.y += p.vy;
          p.rotation += p.vRot;
          if (p.y > height + 24) {
            p.y = -20;
            p.x = Math.random() * width;
          }
          if (p.x > width + 24) p.x = -20;

          const color = LIGHT_PETAL_COLORS[p.colorIndex];
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = `${color}${p.alpha.toFixed(3)})`;
          // Soft lotus petal silhouette using quadratic curves
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.quadraticCurveTo(p.size * 0.85, -p.size * 0.15, 0, p.size);
          ctx.quadraticCurveTo(-p.size * 0.85, -p.size * 0.15, 0, -p.size);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [theme, motion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
};
