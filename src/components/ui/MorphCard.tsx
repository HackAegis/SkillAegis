import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useId, useState } from 'react';

export interface MorphCardProps {
  title: string;
  eyebrow?: string;
  badge?: string;
  ribbon?: {
    label: string;
    background?: string;
    textColor?: string;
  };
  description?: string;
  media?: ReactNode;
  meta?: ReactNode;
  status?: string;
  action?: ReactNode;
  quickLook?: ReactNode;
  quickLookLabel?: string;
  accentColor?: string;
  bodyContent?: ReactNode;
  className?: string;
}

const EASE_OUT_QUART = [0.22, 1, 0.36, 1] as const;

export function MorphCard({
  title,
  eyebrow,
  badge,
  ribbon,
  description,
  media,
  meta,
  status,
  action,
  quickLook,
  quickLookLabel = 'Inspect role',
  accentColor,
  bodyContent,
  className = '',
}: MorphCardProps) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const id = useId();
  const layoutId = `sa-morph-card-${id}`;
  const isInteractive = Boolean(quickLook);

  const springTransition = reduced
    ? { duration: 0.01 }
    : { type: 'spring' as const, stiffness: 360, damping: 32, mass: 0.9 };

  const accentStyle = accentColor ? { color: accentColor } : undefined;

  const ribbonElement = ribbon ? (
    <div aria-hidden="true" className="sa-ribbon-wrap">
      <span
        className="sa-ribbon"
        style={{
          background:
            ribbon.background ??
            'linear-gradient(135deg, #A05CFF 0%, #6D28D9 100%)',
          color: ribbon.textColor ?? '#FFFFFF',
        }}
      >
        {ribbon.label}
      </span>
    </div>
  ) : null;

  const cardBody = (
    <div className="relative flex flex-col justify-between h-full">

      {accentColor && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-6 -left-6 -right-6 h-px opacity-80"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${accentColor} 40%, ${accentColor} 60%, transparent 100%)`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-[0.14] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.26]"
            style={{ background: accentColor }}
          />
        </>
      )}

      <div className="relative space-y-2.5">
        <div className={`flex items-start justify-between gap-3 ${ribbon ? 'pr-12' : ''}`}>
          {media ? <div className="shrink-0">{media}</div> : <div />}
          {badge && !ribbon && (
            <span
              className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wide border whitespace-nowrap shrink-0"
              style={
                accentColor
                  ? {
                      color: accentColor,
                      borderColor: `${accentColor}40`,
                      backgroundColor: `${accentColor}16`,
                    }
                  : undefined
              }
            >
              {badge}
            </span>
          )}
        </div>
        {eyebrow && (
          <div
            className="text-[11px] font-semibold tracking-wide text-[var(--sa-accent)]"
            style={accentStyle}
          >
            {eyebrow}
          </div>
        )}
        <h3 className="font-display text-base font-semibold text-[var(--sa-text)] leading-snug">
          {title}
        </h3>
        {description && (
          <p className="text-xs text-[var(--sa-text-secondary)] leading-relaxed">
            {description}
          </p>
        )}
        {bodyContent && <div className="pt-1">{bodyContent}</div>}
      </div>

      {(meta || status || action || isInteractive) && (
        <div className="relative mt-5 pt-3.5 border-t border-[var(--sa-border)]/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            {meta && (
              <div className="text-[11px] text-[var(--sa-text-muted)] truncate">
                {meta}
              </div>
            )}
            {status && (
              <div
                className="text-[11px] font-medium text-[var(--sa-accent)] mt-0.5 truncate"
                style={accentStyle}
              >
                {status}
              </div>
            )}
          </div>
          {action ? (
            <div onClick={(e) => e.stopPropagation()} className="shrink-0">
              {action}
            </div>
          ) : isInteractive ? (
            <span
              className="shrink-0 text-[11px] font-semibold text-[var(--sa-accent)] group-hover:translate-x-0.5 transition-transform"
              style={accentStyle}
            >
              {quickLookLabel} →
            </span>
          ) : null}
        </div>
      )}
    </div>
  );

  if (!isInteractive) {
    return (
      <article
        className={`group sa-card sa-mirror-sheen rounded-2xl p-6 relative overflow-hidden ${className}`}
      >
        {ribbonElement}
        {cardBody}
      </article>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      {action ? (
        <Dialog.Trigger asChild>
          <motion.div
            role="button"
            tabIndex={0}
            layoutId={reduced ? undefined : layoutId}
            transition={springTransition}
            whileHover={reduced ? undefined : { y: -4 }}
            whileTap={reduced ? undefined : { scale: 0.99 }}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                setOpen(true);
              }
            }}
            className={`group text-left w-full sa-card sa-mirror-sheen rounded-2xl p-6 relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sa-accent)] ${className}`}
          >
            {ribbonElement}
            {cardBody}
          </motion.div>
        </Dialog.Trigger>
      ) : (
        <Dialog.Trigger asChild>
          <motion.button
            type="button"
            layoutId={reduced ? undefined : layoutId}
            transition={springTransition}
            whileHover={reduced ? undefined : { y: -4 }}
            whileTap={reduced ? undefined : { scale: 0.985 }}
            className={`group text-left w-full sa-card sa-mirror-sheen rounded-2xl p-6 relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sa-accent)] ${className}`}
          >
            {ribbonElement}
            {cardBody}
          </motion.button>
        </Dialog.Trigger>
      )}

      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0.01 : 0.22, ease: EASE_OUT_QUART }}
                className="fixed inset-0 z-50 bg-[#04070E]/65 backdrop-blur-md"
              />
            </Dialog.Overlay>

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 pointer-events-none">
              <Dialog.Content asChild>
                <motion.div
                  layoutId={reduced ? undefined : layoutId}
                  transition={springTransition}
                  initial={reduced ? { opacity: 0 } : { opacity: 0.92, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  className="pointer-events-auto relative w-full max-w-2xl max-h-[88vh] overflow-y-auto sa-glass-modal rounded-3xl p-6 sm:p-8 focus:outline-none"
                >
                  {accentColor && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-0 h-1 rounded-t-3xl"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${accentColor} 50%, transparent 100%)`,
                      }}
                    />
                  )}
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close quick view"
                      className="absolute top-5 right-5 w-9 h-9 rounded-full inline-flex items-center justify-center border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]/80 text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)] hover:bg-[var(--sa-surface-muted)] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </Dialog.Close>

                  {eyebrow && (
                    <div
                      className="text-xs font-semibold tracking-wide text-[var(--sa-accent)] pr-10"
                      style={accentStyle}
                    >
                      {eyebrow}
                    </div>
                  )}
                  <Dialog.Title className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--sa-text)] pr-10">
                    {title}
                  </Dialog.Title>
                  {description && (
                    <Dialog.Description className="mt-2.5 text-sm text-[var(--sa-text-secondary)] leading-relaxed">
                      {description}
                    </Dialog.Description>
                  )}

                  <div className="mt-6 pt-5 border-t border-[var(--sa-border)]">
                    {quickLook}
                  </div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
