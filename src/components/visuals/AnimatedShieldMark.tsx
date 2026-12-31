import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type ShieldVariant = 'lime' | 'purple' | 'blue' | 'emerald' | 'coral' | 'amber';
export type ShieldExpression = 'smile' | 'wink' | 'focus';

const PALETTES: Record<
  ShieldVariant,
  {
    top: string;
    mid: string;
    bot: string;
    stroke: string;
    ink: string;
    sparkle: string;
    glow: string;
    shadow: string;
  }
> = {
  lime: {
    top: '#D9F99D',
    mid: '#BEF264',
    bot: '#84CC16',
    stroke: '#ECFCCB',
    ink: '#1A2E05',
    sparkle: '#F7FEE7',
    glow: 'radial-gradient(circle, rgba(163,230,53,0.62) 0%, rgba(134,239,172,0.28) 52%, transparent 76%)',
    shadow: 'drop-shadow-[0_10px_18px_rgba(132,204,22,0.28)]',
  },
  purple: {
    top: '#E9D5FF',
    mid: '#C084FC',
    bot: '#9333EA',
    stroke: '#F3E8FF',
    ink: '#1E1033',
    sparkle: '#FAF5FF',
    glow: 'radial-gradient(circle, rgba(168,85,247,0.62) 0%, rgba(192,132,252,0.28) 52%, transparent 76%)',
    shadow: 'drop-shadow-[0_10px_18px_rgba(147,51,234,0.3)]',
  },
  blue: {
    top: '#BAE6FD',
    mid: '#60A5FA',
    bot: '#2563EB',
    stroke: '#E0F2FE',
    ink: '#0C1D3E',
    sparkle: '#F0F9FF',
    glow: 'radial-gradient(circle, rgba(96,165,250,0.62) 0%, rgba(56,189,248,0.28) 52%, transparent 76%)',
    shadow: 'drop-shadow-[0_10px_18px_rgba(37,99,235,0.3)]',
  },
  emerald: {
    top: '#A7F3D0',
    mid: '#34D399',
    bot: '#059669',
    stroke: '#D1FAE5',
    ink: '#052E1F',
    sparkle: '#ECFDF5',
    glow: 'radial-gradient(circle, rgba(52,211,153,0.62) 0%, rgba(16,185,129,0.28) 52%, transparent 76%)',
    shadow: 'drop-shadow-[0_10px_18px_rgba(16,185,129,0.3)]',
  },
  coral: {
    top: '#FECDD3',
    mid: '#FB7185',
    bot: '#E11D48',
    stroke: '#FFE4E6',
    ink: '#350B16',
    sparkle: '#FFF1F2',
    glow: 'radial-gradient(circle, rgba(251,113,133,0.62) 0%, rgba(244,63,94,0.28) 52%, transparent 76%)',
    shadow: 'drop-shadow-[0_10px_18px_rgba(225,29,72,0.3)]',
  },
  amber: {
    top: '#FDE68A',
    mid: '#FBBF24',
    bot: '#EA580C',
    stroke: '#FEF3C7',
    ink: '#2E1605',
    sparkle: '#FFFBEB',
    glow: 'radial-gradient(circle, rgba(251,191,36,0.62) 0%, rgba(251,146,60,0.28) 52%, transparent 76%)',
    shadow: 'drop-shadow-[0_10px_18px_rgba(234,88,12,0.3)]',
  },
};

/**
 * Playful rounded shield mascot emblem supporting multiple vibrant colorways
 * and subtle facial expressions for special cards across Skill-Aegis.
 */
export function AnimatedShieldMark({
  size = 64,
  variant = 'lime',
  expression = 'smile',
  className = '',
}: {
  size?: number;
  variant?: ShieldVariant;
  expression?: ShieldExpression;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const uid = useId().replace(/:/g, '');
  const p = PALETTES[variant];
  const bodyGradId = `saShieldBody-${uid}`;
  const hiGradId = `saShieldHi-${uid}`;

  return (
    <motion.div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      animate={reduced ? undefined : { y: [0, -5, 0] }}
      transition={reduced ? undefined : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 rounded-full blur-xl opacity-45"
        style={{ background: p.glow }}
      />

      <svg
        viewBox="0 0 96 96"
        width={size}
        height={size}
        fill="none"
        className={`relative z-10 ${p.shadow}`}
      >
        <defs>
          <linearGradient id={bodyGradId} x1="16" y1="8" x2="82" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={p.top} />
            <stop offset="55%" stopColor={p.mid} />
            <stop offset="100%" stopColor={p.bot} />
          </linearGradient>
          <linearGradient id={hiGradId} x1="20" y1="12" x2="72" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <path
          d="M48 9C60.5 14.5 72.2 17.5 80.5 19.2C83.1 19.8 84.9 22.1 84.7 24.8C83.4 44.5 77.6 69.2 52.3 85.4C49.7 87.1 46.3 87.1 43.7 85.4C18.4 69.2 12.6 44.5 11.3 24.8C11.1 22.1 12.9 19.8 15.5 19.2C23.8 17.5 35.5 14.5 48 9Z"
          fill={`url(#${bodyGradId})`}
          stroke={p.stroke}
          strokeWidth="2.4"
        />

        <path
          d="M48 13C59.2 17.8 69.6 20.5 77.2 22C79 22.4 80.2 24 80 25.8C79.4 33.4 77.9 40.6 75.5 47.2C61.8 41.2 34.8 41.5 20.5 47.4C18.1 40.8 16.6 33.5 16 25.8C15.8 24 17 22.4 18.8 22C26.4 20.5 36.8 17.8 48 13Z"
          fill={`url(#${hiGradId})`}
        />

        <motion.g
          animate={reduced ? undefined : { scaleY: [1, 1, 0.14, 1, 1] }}
          transition={
            reduced
              ? undefined
              : {
                  duration: 4.8,
                  times: [0, 0.86, 0.9, 0.94, 1],
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
          style={{ transformOrigin: '48px 46px' }}
        >
          {expression === 'wink' ? (
            <>
              <rect x="35" y="38" width="8.5" height="16" rx="4.25" fill={p.ink} />
              <circle cx="38" cy="42.5" r="2" fill={p.sparkle} />
              <path
                d="M52 46.5C54.5 42.5 59.5 42.5 62 46.5"
                stroke={p.ink}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </>
          ) : expression === 'focus' ? (
            <>
              <rect x="34.5" y="40" width="9" height="13" rx="4.5" fill={p.ink} />
              <rect x="52.5" y="40" width="9" height="13" rx="4.5" fill={p.ink} />
              <circle cx="38" cy="43.5" r="2" fill={p.sparkle} />
              <circle cx="56" cy="43.5" r="2" fill={p.sparkle} />
            </>
          ) : (
            <>
              <rect x="35" y="38" width="8.5" height="16" rx="4.25" fill={p.ink} />
              <rect x="52.5" y="38" width="8.5" height="16" rx="4.25" fill={p.ink} />
              <circle cx="38" cy="42.5" r="2" fill={p.sparkle} />
              <circle cx="55.5" cy="42.5" r="2" fill={p.sparkle} />
            </>
          )}
        </motion.g>

        {expression === 'focus' ? (
          <path
            d="M42.5 61C45.5 62.6 50.5 62.6 53.5 61"
            stroke={p.ink}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M41.5 60.5C45.3 63.6 50.7 63.6 54.5 60.5"
            stroke={p.ink}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        )}
      </svg>
    </motion.div>
  );
}
