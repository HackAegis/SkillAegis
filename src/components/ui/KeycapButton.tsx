/* eslint-disable */
// Exact Originkit Isometric Keycap Button adapted horizontally (tilt: 18, rotate: 0)
// Keeps the exact purple (#A05CFF) + obsidian (#16121D) glowing prism aesthetic!
import { useAnimate, useReducedMotion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

type RGB = { r: number; g: number; b: number };
const BLACK: RGB = { r: 0, g: 0, b: 0 };

function parseColor(input: string): RGB {
  let c = input.trim().replace('#', '');
  if (c.length === 3) c = c.split('').map((ch) => ch + ch).join('');
  const n = parseInt(c.slice(0, 6), 16);
  if (Number.isNaN(n)) return BLACK;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
const rgb = (c: RGB) => `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`;
const rgba = (c: RGB, a: number) => `rgba(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)}, ${a})`;
const mix = (a: RGB, b: RGB, k: number): RGB => ({
  r: a.r + (b.r - a.r) * k,
  g: a.g + (b.g - a.g) * k,
  b: a.b + (b.b - a.b) * k,
});
function toHsl({ r, g, b }: RGB) {
  const R = r / 255, G = g / 255, B = b / 255;
  const max = Math.max(R, G, B), min = Math.min(R, G, B);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === R) h = ((G - B) / d + (G < B ? 6 : 0)) * 60;
  else if (max === G) h = ((B - R) / d + 2) * 60;
  else h = ((R - G) / d + 4) * 60;
  return { h, s, l };
}
function fromHsl(h: number, s: number, l: number): RGB {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(1, s));
  l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: (r + m) * 255, g: (g + m) * 255, b: (b + m) * 255 };
}
const shiftHue = (c: RGB, deg: number, lift: number): RGB => {
  const { h, s, l } = toHsl(c);
  return fromHsl(h + deg, s, l + lift);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const SIDE_LAYERS = 12;
const PRESS_FLOAT = 0.5;
const PRESS_DROP = 6;
const HOVER_LIFT = -1.5;
const LEAN = -7;

export interface KeycapButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  disabled?: boolean;
}

/**
 * Exact Originkit Isometric Keycap Button adapted horizontally (rotateZ: 0, rotateX: 18deg)
 * with true CSS perspective so press depression, extruded prism drop, and underside bloom
 * animate crisply on mouse, touch, and keyboard presses.
 */
export function KeycapButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ariaLabel,
  disabled = false,
}: KeycapButtonProps) {
  const [scope, animate] = useAnimate();
  const reducedMotion = useReducedMotion();
  const hovered = useRef(false);
  const pressed = useRef(false);
  const hoverT = useRef(0);
  const pressT = useRef(0);

  const [radiusBox, setRadiusBox] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = scope.current as HTMLElement | null;
    if (!el) return;
    const read = () =>
      setRadiusBox((prev) =>
        prev.w === el.offsetWidth && prev.h === el.offsetHeight ? prev : { w: el.offsetWidth, h: el.offsetHeight },
      );
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [scope]);

  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : true,
  );
  useEffect(() => {
    const sync = () => setIsDark(document.documentElement.classList.contains('dark'));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  // Dual-theme palettes: exact obsidian neon in dark mode; crisp enamel/porcelain in light mode
  const fillHex = isDark
    ? variant === 'primary'
      ? '#16121D'
      : '#111116'
    : variant === 'primary'
      ? '#5B21B6'
      : variant === 'secondary'
        ? '#FFFFFF'
        : '#F1F5F9';
  const textHex = isDark
    ? variant === 'primary'
      ? '#C084FC'
      : '#E4E4E7'
    : variant === 'primary'
      ? '#F5F3FF'
      : '#0F172A';
  const hoverTextHex = isDark
    ? '#FFFFFF'
    : variant === 'primary'
      ? '#FFFFFF'
      : '#312E81';
  const glowHex = isDark
    ? variant === 'primary'
      ? '#A05CFF'
      : '#3B82F6'
    : variant === 'primary'
      ? '#6D28D9'
      : '#64748B';

  const bodyRGB = parseColor(fillHex);
  const glowRGB = parseColor(glowHex);
  const textRGB = parseColor(textHex);
  const textHoverRGB = parseColor(hoverTextHex);
  const edgeRGB = isDark
    ? mix(bodyRGB, BLACK, 0.45)
    : variant === 'primary'
      ? parseColor('#3B0764')
      : parseColor('#CBD5E1');
  const glowA = shiftHue(glowRGB, -28, isDark ? 0.02 : 0.06);
  const glowC = shiftHue(glowRGB, 28, isDark ? 0.04 : 0.08);
  const glowGradient = isDark
    ? `linear-gradient(120deg, ${rgb(glowA)} 0%, ${rgb(glowRGB)} 50%, ${rgb(glowC)} 110%)`
    : variant === 'primary'
      ? `linear-gradient(120deg, ${rgb(glowA)} 0%, ${rgb(glowRGB)} 55%, #4F46E5 100%)`
      : `linear-gradient(120deg, rgba(148,163,184,0.32) 0%, rgba(100,116,139,0.22) 100%)`;
  const topGradient = isDark
    ? `linear-gradient(135deg, ${rgb(mix(bodyRGB, { r: 255, g: 255, b: 255 }, 0.12))} 0%, ${rgb(mix(bodyRGB, edgeRGB, 0.18))} 78%)`
    : variant === 'primary'
      ? `linear-gradient(160deg, #7C3AED 0%, #5B21B6 55%, #4338CA 100%)`
      : `linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%)`;

  const thickness = size === 'xs' ? 6 : size === 'sm' ? 8 : size === 'lg' ? 11 : 9.5;
  const floatRest = size === 'xs' ? 3 : size === 'sm' ? 4.5 : 6;
  const hoverFloat = size === 'xs' ? 2.5 : size === 'sm' ? 3.5 : 5;
  const padClass =
    size === 'xs'
      ? 'px-3 py-1.5 text-[11px]'
      : size === 'sm'
        ? 'px-4 py-2 text-xs'
        : size === 'lg'
          ? 'px-7 py-3.5 text-sm'
          : 'px-5 py-2.5 text-xs sm:text-sm';
  const radius = Math.max(8, Math.round((Math.min(radiusBox.w || 120, radiusBox.h || 44) / 2) * 0.48));
  const bottomClear = size === 'xs' ? 4 : size === 'sm' ? 5 : 7;

  const paint = () => {
    const el = scope.current as HTMLElement | null;
    if (!el) return;
    const h = hoverT.current;
    const p = pressT.current;
    const fl = lerp(lerp(floatRest, hoverFloat, h), PRESS_FLOAT, p);
    const dropY = lerp(lerp(0, HOVER_LIFT, h), size === 'xs' ? 3.5 : size === 'sm' ? 4.5 : PRESS_DROP, p);
    const scale = lerp(lerp(1, 1.02, h), 0.965, p);
    const stand = lerp(LEAN, 2, p);
    const bright = isDark
      ? lerp(lerp(0.55, 1.38, h), 1.65, p)
      : lerp(lerp(0.92, 1.08, h), 1.15, p);
    el.style.setProperty('--iso-float', `${fl.toFixed(2)}px`);
    el.style.setProperty('--iso-drop-y', `${dropY.toFixed(2)}px`);
    el.style.setProperty('--iso-scale', scale.toFixed(3));
    el.style.setProperty('--iso-stand', `${stand.toFixed(2)}deg`);
    el.style.setProperty('--iso-glow-bright', bright.toFixed(3));
    el.style.setProperty('--iso-glow-spread', lerp(lerp(1.0, 0.72, h), 0.35, p).toFixed(3));
    el.style.setProperty('--iso-refl-opacity', (isDark ? lerp(lerp(0.55, 0.95, h), 1.0, p) : lerp(lerp(0.28, 0.44, h), 0.5, p)).toFixed(3));
    el.style.setProperty('--iso-refl-blur', `${(isDark ? lerp(lerp(8, 3, h), 1.5, p) : lerp(lerp(7, 4, h), 2, p)).toFixed(2)}px`);
    el.style.setProperty('--iso-text', rgb(mix(textRGB, textHoverRGB, Math.max(h, p))));
    el.style.setProperty('--iso-text-glow', isDark ? `${(10 * Math.max(h, p)).toFixed(2)}px` : '0px');
  };

  const glide = (ref: React.MutableRefObject<number>, to: number, fast: boolean) => {
    if (reducedMotion) {
      ref.current = to;
      paint();
      return;
    }
    animate(ref.current, to, {
      ...(fast
        ? { duration: 0.085, ease: 'easeOut' }
        : { type: 'spring', stiffness: 320, damping: 16, mass: 0.8 }),
      onUpdate: (v: number) => {
        ref.current = v;
        paint();
      },
    } as any);
  };

  useEffect(() => {
    paint();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant, size, isDark]);

  useEffect(() => {
    const release = () => {
      if (!pressed.current) return;
      pressed.current = false;
      glide(pressT, 0, false);
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const faceStyle: CSSProperties = {
    position: 'absolute',
    inset: 0,
    borderRadius: radius,
  };

  return (
    <div
      ref={scope}
      className={`relative inline-block my-1 select-none ${className}`}
      style={
        {
          minWidth: size === 'xs' ? 84 : size === 'sm' ? 98 : 124,
          minHeight: size === 'xs' ? 32 : size === 'sm' ? 36 : 44,
          paddingBottom: bottomClear,
          perspective: '520px',
          perspectiveOrigin: '50% 60%',
          '--iso-float': `${floatRest}px`,
          '--iso-drop-y': '0px',
          '--iso-scale': '1',
          '--iso-stand': `${LEAN}deg`,
          '--iso-thick': `${thickness}px`,
          '--iso-glow-bright': isDark ? '0.55' : '0.92',
          '--iso-glow-spread': '1.0',
          '--iso-refl-opacity': isDark ? '0.55' : '0.28',
          '--iso-refl-blur': '8px',
          '--iso-text': rgb(textRGB),
          '--iso-text-glow': '0px',
        } as CSSProperties
      }
    >
      {/* Hidden sizer */}
      <div
        aria-hidden="true"
        className={`flex items-center justify-center gap-2 font-display font-semibold whitespace-nowrap invisible pointer-events-none ${padClass}`}
      >
        {children}
      </div>

      {/* Horizontal 3D keycap scene with real perspective so press drop pops visibly */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 pointer-events-none"
        style={{
          bottom: bottomClear,
          transform: 'translateY(-1px) rotateX(18deg) rotateZ(0deg)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Floor reflection */}
        <div
          style={{
            ...faceStyle,
            background: glowGradient,
            transform: 'translateY(3px) translateZ(calc(-1 * var(--iso-float))) scaleZ(-1)',
            boxShadow: isDark
              ? `0 0 24px 2px ${rgba(glowRGB, 0.58)}, 0 0 42px 6px ${rgba(glowRGB, 0.28)}`
              : variant === 'primary'
                ? `0 8px 18px -4px rgba(91, 33, 182, 0.36)`
                : `0 6px 14px -4px rgba(15, 23, 42, 0.16)`,
            filter: 'blur(var(--iso-refl-blur)) brightness(var(--iso-glow-bright))',
            opacity: 'var(--iso-refl-opacity)' as any,
          }}
        />

        {/* Standing prism — physically depresses vertically & in Z on press */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: 'center bottom',
            transform: 'translateY(var(--iso-drop-y)) scale(var(--iso-scale)) rotateX(var(--iso-stand))',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Glowing underside lamp (dark mode) or crisp rim shadow (light mode) */}
          <div
            style={{
              ...faceStyle,
              background: glowGradient,
              transform: 'translateZ(var(--iso-float))',
              boxShadow: isDark
                ? `0 0 calc(16px * var(--iso-glow-spread)) 2px ${rgba(glowRGB, 0.9)}, 0 0 calc(36px * var(--iso-glow-spread)) 4px ${rgba(glowRGB, 0.45)}`
                : variant === 'primary'
                  ? `0 4px 12px -2px rgba(79, 70, 229, 0.42)`
                  : `0 3px 10px -2px rgba(15, 23, 42, 0.14)`,
              filter: 'brightness(var(--iso-glow-bright))',
            }}
          />

          {/* Extruded prism side walls */}
          {Array.from({ length: SIDE_LAYERS }, (_, i) => (
            <div
              key={i}
              style={{
                ...faceStyle,
                background: rgb(edgeRGB),
                transform: `translateZ(calc(var(--iso-float) + var(--iso-thick) * ${i} / ${SIDE_LAYERS}))`,
                boxShadow: `0 0 0 1px ${rgb(edgeRGB)}`,
              }}
            />
          ))}

          {/* Top keycap face */}
          <div
            className={`flex items-center justify-center gap-2 font-display font-semibold whitespace-nowrap ${padClass}`}
            style={{
              ...faceStyle,
              border: isDark
                ? '1px solid rgba(255,255,255,0.16)'
                : variant === 'primary'
                  ? '1px solid rgba(221,214,254,0.45)'
                  : '1px solid rgba(148,163,184,0.65)',
              background: topGradient,
              transform: 'translateZ(calc(var(--iso-float) + var(--iso-thick)))',
              boxShadow: isDark
                ? 'inset 0 1px 0 rgba(255,255,255,0.2)'
                : variant === 'primary'
                  ? 'inset 0 1px 0 rgba(255,255,255,0.38)'
                  : 'inset 0 1px 0 rgba(255,255,255,1)',
              color: 'var(--iso-text)',
              textShadow: isDark
                ? `0 0 var(--iso-text-glow) ${rgb(glowRGB)}, 0 0 calc(var(--iso-text-glow) * 2) ${rgb(glowRGB)}`
                : 'none',
            }}
          >
            {children}
          </div>
        </div>
      </div>

      {/* Real accessible button hit target */}
      <button
        type={type}
        disabled={disabled}
        aria-label={ariaLabel}
        onClick={onClick}
        onPointerEnter={() => {
          hovered.current = true;
          glide(hoverT, 1, false);
        }}
        onPointerLeave={() => {
          hovered.current = false;
          pressed.current = false;
          glide(hoverT, 0, false);
          glide(pressT, 0, false);
        }}
        onPointerDown={() => {
          pressed.current = true;
          glide(pressT, 1, true);
        }}
        onPointerUp={() => {
          pressed.current = false;
          glide(pressT, 0, false);
        }}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            pressed.current = true;
            glide(pressT, 1, true);
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            pressed.current = false;
            glide(pressT, 0, false);
          }
        }}
        style={{
          position: 'absolute',
          inset: -5,
          borderRadius: radius,
          transform: `translateZ(${floatRest + thickness}px)`,
        }}
        className="bg-transparent border-0 text-transparent cursor-pointer disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A05CFF]"
      >
        <span className="sr-only">{children}</span>
      </button>
    </div>
  );
}
