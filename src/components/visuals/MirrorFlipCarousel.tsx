import { ChevronLeft, ChevronRight, Compass, EyeOff, FileCheck2, ShieldCheck } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { useRef, useState } from 'react';

export interface MirrorCarouselCard {
  num: string;
  tag: string;
  title: string;
  desc: string;
  metric: string;
  metricLabel: string;
  gradient: string;
  glow: string;
  icon: 'compass' | 'task' | 'shield' | 'blind';
}

const DEFAULT_CARDS: MirrorCarouselCard[] = [
  {
    num: '01',
    tag: 'Role Selection',
    title: 'Choose a role & level',
    desc: 'Pick tailored career tracks such as SDE-1, Data Analyst, QA Engineer, or Associate PM with transparent published rules.',
    metric: '10+',
    metricLabel: 'Role-calibrated tracks',
    gradient: 'from-[#AB54F7] via-[#C4327E] to-[#704496]',
    glow: 'rgba(171, 84, 247, 0.36)',
    icon: 'compass',
  },
  {
    num: '02',
    tag: 'Real Work Tasks',
    title: 'Complete practical tasks',
    desc: 'Show what you can build, query, debug, or analyze under consistent duration, marks, and difficulty balance.',
    metric: '100%',
    metricLabel: 'Published grading criteria',
    gradient: 'from-[#FF6A00] via-[#FB3B66] to-[#EA0444]',
    glow: 'rgba(251, 59, 102, 0.36)',
    icon: 'task',
  },
  {
    num: '03',
    tag: 'Authenticity Layer',
    title: 'Build verified evidence',
    desc: 'Task-specific checks, revision snapshots, and follow-up reasoning stay separate from your score and support human review.',
    metric: '4-Tier',
    metricLabel: 'Evidence proof badges',
    gradient: 'from-[#2F7A4F] via-[#00AA3C] to-[#10B981]',
    glow: 'rgba(0, 170, 60, 0.34)',
    icon: 'shield',
  },
  {
    num: '04',
    tag: 'Blind Shortlist',
    title: 'Reviewed without bias',
    desc: 'Names, colleges, and CGPA stay shielded behind anonymous references until an employer authorizes a shortlist reveal.',
    metric: '0',
    metricLabel: 'College labels shown initially',
    gradient: 'from-[#244985] via-[#3955DA] to-[#698AFD]',
    glow: 'rgba(57, 85, 218, 0.38)',
    icon: 'blind',
  },
];

function CardIcon({ name }: { name: MirrorCarouselCard['icon'] }) {
  if (name === 'task') return <FileCheck2 className="w-5 h-5 text-white" />;
  if (name === 'shield') return <ShieldCheck className="w-5 h-5 text-white" />;
  if (name === 'blind') return <EyeOff className="w-5 h-5 text-white" />;
  return <Compass className="w-5 h-5 text-white" />;
}

/**
 * Interactive 3D barrel-curved mirror flip carousel using the user's multi-color palette
 * (purple/magenta, coral/crimson, emerald/forest, indigo/royal) on matte dark obsidian cards.
 */
export function MirrorFlipCarousel({
  cards = DEFAULT_CARDS,
  stepPrefix = 'STEP',
  ariaLabel = 'How Skill-Aegis works steps',
  prevLabel = 'Previous step',
  nextLabel = 'Next step',
}: {
  cards?: MirrorCarouselCard[];
  stepPrefix?: string;
  ariaLabel?: string;
  prevLabel?: string;
  nextLabel?: string;
}) {
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const dragStartX = useRef<number | null>(null);

  const count = cards.length;
  const goPrev = () => setActive((prev) => (prev - 1 + count) % count);
  const goNext = () => setActive((prev) => (prev + 1) % count);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (dx > 45) goPrev();
    else if (dx < -45) goNext();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const getOffset = (idx: number) => {
    let diff = idx - active;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <div
      className="relative w-full select-none outline-none"
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="relative h-[345px] sm:h-[368px] flex items-center justify-center overflow-x-clip touch-pan-y cursor-grab active:cursor-grabbing"
        style={{ perspective: '1200px' }}
      >
        {cards.map((card, idx) => {
          const offset = getOffset(idx);
          const absOff = Math.abs(offset);
          const isCenter = offset === 0;

          const translateX = offset * (typeof window !== 'undefined' && window.innerWidth < 640 ? 225 : 295);
          const translateZ = isCenter ? 42 : -115 - (absOff - 1) * 70;
          const rotateY = offset * -24;
          const scale = isCenter ? 1 : Math.max(0.76, 0.88 - (absOff - 1) * 0.12);
          const opacity = absOff > 2 ? 0 : isCenter ? 1 : Math.max(0.35, 0.75 - (absOff - 1) * 0.35);

          return (
            <motion.button
              key={card.num}
              type="button"
              onClick={() => setActive(idx)}
              animate={
                reduced
                  ? { opacity: isCenter ? 1 : 0.45, scale: isCenter ? 1 : 0.92, x: translateX }
                  : { x: translateX, z: translateZ, rotateY, scale, opacity }
              }
              transition={
                reduced
                  ? { duration: 0.01 }
                  : { type: 'spring', stiffness: 280, damping: 28, mass: 0.9 }
              }
              style={{
                transformStyle: 'preserve-3d',
                zIndex: 20 - absOff,
                boxShadow: isCenter ? `0 26px 64px -18px ${card.glow}` : undefined,
              }}
              aria-current={isCenter ? 'true' : undefined}
              className="absolute w-[275px] sm:w-[340px] text-left rounded-3xl overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sa-accent)]"
            >
              <div className="sa-glass-carousel-card relative h-[292px] sm:h-[308px] p-6 sm:p-7 flex flex-col justify-between rounded-3xl overflow-hidden">
                <div className={`absolute inset-x-0 top-0 h-28 bg-gradient-to-br ${card.gradient} opacity-95`} />
                <div
                  className="pointer-events-none absolute inset-0 rounded-3xl"
                  style={{
                    background:
                      'linear-gradient(125deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.03) 38%, transparent 60%)',
                  }}
                />

                <div className="relative z-10 flex items-start justify-between">
                  <div>
                    <span className="inline-block font-mono-tabular text-[11px] font-bold tracking-wider text-white/85">
                      {stepPrefix} {card.num}
                    </span>
                    <div className="mt-1 text-xs font-semibold text-white">{card.tag}</div>
                  </div>
                  <div className="w-10 h-10 rounded-2xl bg-black/20 backdrop-blur-md border border-white/30 flex items-center justify-center">
                    <CardIcon name={card.icon} />
                  </div>
                </div>

                <div className="relative z-10 mt-auto pt-8">
                  <h3 className="font-display text-xl font-bold text-[var(--sa-text)] leading-snug">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-xs text-[var(--sa-text-secondary)] leading-relaxed">
                    {card.desc}
                  </p>
                  <div className="mt-4 pt-3 border-t border-[var(--sa-border)] flex items-baseline justify-between gap-2">
                    <span className="font-display text-2xl font-extrabold tabular-nums text-[var(--sa-text)]">
                      {card.metric}
                    </span>
                    <span className="text-[11px] text-[var(--sa-text-muted)] text-right">
                      {card.metricLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Subtle colored mirror reflection beneath each card */}
              <div
                aria-hidden="true"
                className="pointer-events-none h-7 -mt-1 mx-4 rounded-b-3xl opacity-30 blur-[2px]"
                style={{
                  background: `linear-gradient(to bottom, ${card.glow}, transparent)`,
                }}
              />
            </motion.button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={goPrev}
          aria-label={prevLabel}
          className="w-9 h-9 rounded-full sa-card inline-flex items-center justify-center text-[var(--sa-text)] hover:border-[var(--sa-accent)]/50 dark:hover:border-white/30 transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2" role="tablist" aria-label="Step selector">
          {cards.map((card, idx) => {
            const isSel = idx === active;
            return (
              <button
                key={card.num}
                type="button"
                role="tab"
                aria-selected={isSel}
                aria-label={`Show step ${card.num}: ${card.title}`}
                onClick={() => setActive(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  isSel
                    ? 'w-7 bg-[#A05CFF] shadow-[0_0_12px_rgba(160,92,255,0.6)]'
                    : 'w-2 bg-[var(--sa-border-strong)] hover:bg-white/50'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label={nextLabel}
          className="w-9 h-9 rounded-full sa-card inline-flex items-center justify-center text-[var(--sa-text)] hover:border-[var(--sa-accent)]/50 dark:hover:border-white/30 transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
