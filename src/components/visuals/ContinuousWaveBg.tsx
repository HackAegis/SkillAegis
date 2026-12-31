import { useEffect, useRef } from 'react';

export interface ContinuousWaveBgProps {
  className?: string;
}

/**
 * Smooth continuous layered aurora/sine wave canvas rendered behind the closing CTA card.
 * Respects reduced-motion preferences and pauses when off-screen.
 */
export function ContinuousWaveBg({ className = '' }: ContinuousWaveBgProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('a11y-reduced-motion');

    let w = 0;
    let h = 0;
    let dpr = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      w = Math.max(1, parent?.clientWidth || 960);
      h = Math.max(1, parent?.clientHeight || 420);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    let visible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    const darkWaves = [
      {
        amp: 34,
        freq: 0.0044,
        speed: 0.65,
        phase: 0.0,
        yRatio: 0.62,
        stroke: 'rgba(160, 92, 255, 0.52)',
        fillTop: 'rgba(160, 92, 255, 0.22)',
        fillBot: 'rgba(160, 92, 255, 0.0)',
        lineWidth: 2,
      },
      {
        amp: 26,
        freq: 0.0058,
        speed: -0.48,
        phase: 1.8,
        yRatio: 0.68,
        stroke: 'rgba(224, 64, 152, 0.44)',
        fillTop: 'rgba(224, 64, 152, 0.16)',
        fillBot: 'rgba(224, 64, 152, 0.0)',
        lineWidth: 1.6,
      },
      {
        amp: 22,
        freq: 0.0038,
        speed: 0.42,
        phase: 3.1,
        yRatio: 0.74,
        stroke: 'rgba(79, 124, 255, 0.48)',
        fillTop: 'rgba(79, 124, 255, 0.18)',
        fillBot: 'rgba(79, 124, 255, 0.0)',
        lineWidth: 1.6,
      },
      {
        amp: 16,
        freq: 0.0072,
        speed: -0.78,
        phase: 4.5,
        yRatio: 0.8,
        stroke: 'rgba(52, 211, 153, 0.34)',
        fillTop: 'rgba(52, 211, 153, 0.12)',
        fillBot: 'rgba(52, 211, 153, 0.0)',
        lineWidth: 1.25,
      },
    ];

    const lightWaves = [
      {
        amp: 34,
        freq: 0.0044,
        speed: 0.65,
        phase: 0.0,
        yRatio: 0.62,
        stroke: 'rgba(124, 58, 237, 0.96)',
        fillTop: 'rgba(124, 58, 237, 0.46)',
        fillBot: 'rgba(124, 58, 237, 0.08)',
        lineWidth: 2.5,
      },
      {
        amp: 26,
        freq: 0.0058,
        speed: -0.48,
        phase: 1.8,
        yRatio: 0.68,
        stroke: 'rgba(190, 24, 93, 0.94)',
        fillTop: 'rgba(190, 24, 93, 0.42)',
        fillBot: 'rgba(190, 24, 93, 0.06)',
        lineWidth: 2.2,
      },
      {
        amp: 22,
        freq: 0.0038,
        speed: 0.42,
        phase: 3.1,
        yRatio: 0.74,
        stroke: 'rgba(37, 99, 235, 0.95)',
        fillTop: 'rgba(37, 99, 235, 0.43)',
        fillBot: 'rgba(37, 99, 235, 0.07)',
        lineWidth: 2.2,
      },
      {
        amp: 16,
        freq: 0.0072,
        speed: -0.78,
        phase: 4.5,
        yRatio: 0.8,
        stroke: 'rgba(5, 150, 105, 0.92)',
        fillTop: 'rgba(5, 150, 105, 0.40)',
        fillBot: 'rgba(5, 150, 105, 0.06)',
        lineWidth: 2.0,
      },
    ];

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      if (visible && !document.hidden) {
        const t = prefersReduced ? 1.4 : (now - start) / 1000;
        const waves = document.documentElement.classList.contains('dark') ? darkWaves : lightWaves;
        ctx.clearRect(0, 0, w, h);

        for (const wave of waves) {
          const baseY = h * wave.yRatio;
          const grad = ctx.createLinearGradient(0, baseY - wave.amp * 1.4, 0, h);
          grad.addColorStop(0, wave.fillTop);
          grad.addColorStop(1, wave.fillBot);

          ctx.beginPath();
          ctx.moveTo(0, h);

          const step = Math.max(6, Math.round(w / 96));
          for (let x = 0; x <= w; x += step) {
            const norm = x / w;
            const env = 0.65 + 0.35 * Math.sin(norm * Math.PI);
            const y =
              baseY +
              Math.sin(x * wave.freq + t * wave.speed + wave.phase) * wave.amp * env +
              Math.cos(x * wave.freq * 1.75 - t * wave.speed * 0.6 + wave.phase) * (wave.amp * 0.32);
            ctx.lineTo(x, y);
          }

          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();

          // Luminous crest line
          ctx.beginPath();
          for (let x = 0; x <= w; x += step) {
            const norm = x / w;
            const env = 0.65 + 0.35 * Math.sin(norm * Math.PI);
            const y =
              baseY +
              Math.sin(x * wave.freq + t * wave.speed + wave.phase) * wave.amp * env +
              Math.cos(x * wave.freq * 1.75 - t * wave.speed * 0.6 + wave.phase) * (wave.amp * 0.32);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = wave.stroke;
          ctx.lineWidth = wave.lineWidth;
          ctx.stroke();
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(performance.now());

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none w-full h-full block ${className}`}
      aria-hidden="true"
    />
  );
}
