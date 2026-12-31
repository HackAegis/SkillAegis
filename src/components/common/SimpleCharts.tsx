/**
 * Lightweight, accessible horizontal bar chart components (zero heavy dependencies).
 */
export function HorizontalBarList({
  items,
  max = 100,
  unit = '%',
}: {
  items: Array<{ label: string; value: number; target?: number; sublabel?: string; tone?: 'accent' | 'success' | 'warning' | 'danger' }>;
  max?: number;
  unit?: string;
}) {
  const toneClass = {
    accent: 'bg-[var(--sa-accent)]',
    success: 'bg-[var(--sa-success)]',
    warning: 'bg-[var(--sa-warning)]',
    danger: 'bg-[var(--sa-danger)]',
  };

  return (
    <div className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.max(0, Math.min(100, (item.value / (max || 1)) * 100));
        const targetPct = item.target !== undefined ? Math.max(0, Math.min(100, (item.target / (max || 1)) * 100)) : null;
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0 truncate">
                <span className="font-medium text-[var(--sa-text)]">{item.label}</span>
                {item.sublabel && <span className="ml-2 text-[var(--sa-text-muted)]">{item.sublabel}</span>}
              </div>
              <span className="font-mono-tabular font-semibold text-[var(--sa-text)] shrink-0">
                {item.value}
                {unit}
                {item.target !== undefined ? (
                  <span className="text-[var(--sa-text-muted)] font-normal"> / {item.target}{unit}</span>
                ) : null}
              </span>
            </div>
            <div className="relative h-2.5 rounded-full bg-[var(--sa-surface-muted)] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${toneClass[item.tone ?? 'accent']}`}
                style={{ width: `${pct}%` }}
              />
              {targetPct !== null && (
                <div
                  title={`Benchmark: ${item.target}${unit}`}
                  className="absolute top-0 bottom-0 w-0.5 bg-[var(--sa-text)]/70"
                  style={{ left: `${targetPct}%` }}
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
