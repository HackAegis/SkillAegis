import { useEffect, useRef } from 'react';
import { usePreferences } from '../../context/PreferencesContext';
import { PUBLIC_LOCALE } from '../../data/publicLocale';
import { SkillAegisIcon, SkillAegisWordmark } from './BrandMark';

export interface PredictiveArcFooterProps {
  onNavigate: (path: '/' | '/app' | '/company' | '/reviewer' | '/admin', hash?: string) => void;
  onStartCandidate: () => void;
  onStartEmployer: () => void;
}

/**
 * Glowing coral-red dot-matrix wave footer matching the user's attached "Predictive Arc"
 * screenshot literally on a pure matte black (#000000) canvas.
 */
export function PredictiveArcFooter({
  onNavigate,
  onStartCandidate,
  onStartEmployer,
}: PredictiveArcFooterProps) {
  const { language } = usePreferences();
  const f = PUBLIC_LOCALE[language].footer;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0.72, y: 0.85, active: false });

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
      w = Math.max(1, parent?.clientWidth || window.innerWidth);
      h = Math.max(1, parent?.clientHeight || 340);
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

    let rafId = 0;
    const start = performance.now();

    const render = (now: number) => {
      if (visible && !document.hidden) {
        const t = prefersReduced ? 1.8 : (now - start) / 1000;
        ctx.clearRect(0, 0, w, h);

        const cell = 10;
        const gap = 3;
        const step = cell + gap;
        const cols = Math.ceil(w / step) + 1;
        const rows = Math.ceil(h / step) + 1;

        const px = pointerRef.current.x * w;
        const py = pointerRef.current.y * h;

        const darkNow = document.documentElement.classList.contains('dark');
        // Three coral-crimson wave hotspots (dark) or soft indigo-violet-rose arcs (light)
        const b1x = w * (0.42 + Math.sin(t * 0.34) * 0.14);
        const b1y = h * (0.98 + Math.cos(t * 0.28) * 0.07);
        const b2x = w * (0.68 + Math.cos(t * 0.26) * 0.12);
        const b2y = h * (0.68 + Math.sin(t * 0.36) * 0.11);
        const b3x = w * (0.87 + Math.sin(t * 0.22 + 1.1) * 0.08);
        const b3y = h * (0.92 + Math.cos(t * 0.3) * 0.06);

        for (let r = 0; r < rows; r++) {
          const y = r * step;
          const vNorm = y / Math.max(1, h);
          const topFade = Math.pow(Math.max(0, vNorm - 0.1) / 0.9, 1.3);
          if (topFade <= 0.02) continue;

          for (let c = 0; c < cols; c++) {
            const x = c * step;
            const d1 = Math.hypot((x - b1x) * 0.78, (y - b1y) * 1.15);
            const d2 = Math.hypot((x - b2x) * 0.95, (y - b2y) * 1.1);
            const d3 = Math.hypot((x - b3x) * 0.7, (y - b3y) * 1.35);

            const g1 = Math.exp(-(d1 * d1) / (w * w * 0.032));
            const g2 = Math.exp(-(d2 * d2) / (w * w * 0.022));
            const g3 = Math.exp(-(d3 * d3) / (w * w * 0.026));

            let gp = 0;
            if (pointerRef.current.active) {
              const dp = Math.hypot(x - px, y - py);
              gp = Math.exp(-(dp * dp) / 14500) * 0.75;
            }

            const pulse = 0.88 + 0.12 * Math.sin(c * 0.2 + r * 0.18 - t * 1.3);
            const energy = Math.min(1.0, (g1 + g2 * 0.92 + g3 * 1.15 + gp) * topFade * pulse);

            if (energy < 0.04) continue;

            let cr = darkNow ? 180 : 158;
            let cg = darkNow ? 36 : 18;
            let cb = darkNow ? 28 : 22;
            if (energy > 0.72) {
              const k = (energy - 0.72) / 0.28;
              cr = darkNow ? 255 : 220;
              cg = Math.round((darkNow ? 122 : 52) + k * (darkNow ? 50 : 38));
              cb = Math.round((darkNow ? 108 : 42) + k * (darkNow ? 42 : 30));
            } else if (energy > 0.36) {
              const k = (energy - 0.36) / 0.36;
              cr = Math.round((darkNow ? 220 : 188) + k * (darkNow ? 35 : 34));
              cg = Math.round((darkNow ? 52 : 24) + k * (darkNow ? 70 : 36));
              cb = Math.round((darkNow ? 44 : 26) + k * (darkNow ? 64 : 26));
            }

            const alpha = darkNow ? energy * 0.92 : Math.min(1, energy * 0.98);
            ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
            const s = cell * (0.74 + energy * 0.26);
            ctx.fillRect(x + (cell - s) * 0.5, y + (cell - s) * 0.5, s, s);
          }
        }
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    render(performance.now());

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <footer
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / Math.max(1, rect.width),
          y: (e.clientY - rect.top) / Math.max(1, rect.height),
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative z-10 mt-auto overflow-hidden border-t border-[#B8BEB2] dark:border-white/10 bg-[#E2E4DC] dark:bg-[#000000] text-slate-800 dark:text-zinc-200 pb-16 sm:pb-14"
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 w-full h-full opacity-95"
        aria-hidden="true"
      />

      {/* Top vignette for crisp link contrast in both light & dark modes */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#E2E4DC]/88 via-[#E2E4DC]/42 to-transparent dark:from-black/95 dark:via-black/68 dark:to-black/22"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#AEB5A8]/80 dark:border-white/10">
          <div className="md:col-span-5 space-y-4">
            <div className="flex flex-col items-start gap-3">
              <div className="flex items-center gap-3">
                <SkillAegisIcon size={44} rounded="xl" glow />
                <div>
                  <div className="font-display text-lg font-extrabold tracking-tight text-slate-950 dark:text-white">
                    SkillAegis
                  </div>
                  <div className="text-[11px] font-semibold text-indigo-700 dark:text-rose-300/90">
                    {f.tagline}
                  </div>
                </div>
              </div>
              <SkillAegisWordmark height={48} />
            </div>
            <p className="text-xs text-slate-700 dark:text-zinc-300/85 leading-relaxed max-w-sm">
              {f.desc}
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-rose-300">
              {f.platformHeading}
            </h3>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300">
              <li>
                <button type="button" onClick={() => onNavigate('/', '#home')} className="hover:text-indigo-700 dark:hover:text-white transition-colors cursor-pointer">
                  {f.linkHome}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', '#how-it-works')} className="hover:text-indigo-700 dark:hover:text-white transition-colors cursor-pointer">
                  {f.linkHowItWorks}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', '#explore-skills')} className="hover:text-indigo-700 dark:hover:text-white transition-colors cursor-pointer">
                  {f.linkRoles}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', '#resources')} className="hover:text-indigo-700 dark:hover:text-white transition-colors cursor-pointer">
                  {f.linkResources}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-rose-300">
              {f.journeysHeading}
            </h3>
            <ul className="space-y-2 text-xs text-slate-700 dark:text-zinc-300">
              <li>
                <button type="button" onClick={onStartCandidate} className="hover:text-indigo-700 dark:hover:text-white transition-colors cursor-pointer">
                  {f.linkCandidates}
                </button>
              </li>
              <li>
                <button type="button" onClick={onStartEmployer} className="hover:text-indigo-700 dark:hover:text-white transition-colors cursor-pointer">
                  {f.linkCompanies}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/', '#faq')} className="hover:text-indigo-700 dark:hover:text-white transition-colors cursor-pointer">
                  {f.linkFaq}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-rose-300">
              {f.envHeading}
            </h3>
            <p className="text-[11px] text-slate-700 dark:text-zinc-300/80 leading-relaxed">
              {f.envNotice}
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-slate-600 dark:text-zinc-300/80">
          <div>
            © {new Date().getFullYear()} Skill-Aegis · {f.bottomTagline}
          </div>
          <div className="font-mono-tabular font-semibold text-indigo-700 dark:text-rose-300/90">
            {f.demoMeta}
          </div>
        </div>
      </div>
    </footer>
  );
}
