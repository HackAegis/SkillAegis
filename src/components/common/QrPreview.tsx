/**
 * Deterministic SVG QR-style credential preview matrix generated from credentialId.
 * Clearly labeled as a local demo preview — NOT a publicly verifiable external QR certificate.
 */
export function QrPreview({ value, size = 112 }: { value: string; size?: number }) {
  const grid = 15;
  const cells: boolean[][] = Array.from({ length: grid }, () => Array(grid).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const border = r === 0 || r === 4 || c === 0 || c === 4;
        const center = r === 2 && c === 2;
        cells[r0 + r][c0 + c] = border || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, grid - 5);
  drawFinder(grid - 5, 0);

  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const inFinder =
        (r < 6 && c < 6) ||
        (r < 6 && c >= grid - 6) ||
        (r >= grid - 6 && c < 6);
      if (inFinder) continue;
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      cells[r][c] = ((hash >>> 0) % 100) < 48;
    }
  }

  const cellSize = 10;
  const view = grid * cellSize + 20;

  return (
    <div className="inline-flex flex-col items-center gap-1.5">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${view} ${view}`}
        role="img"
        aria-label={`Demo QR preview for ${value}`}
        className="rounded-xl border border-[var(--sa-border)] bg-white p-1"
      >
        <rect x="0" y="0" width={view} height={view} fill="#FFFFFF" />
        {cells.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={10 + c * cellSize}
                y={10 + r * cellSize}
                width={cellSize - 1}
                height={cellSize - 1}
                rx={1.5}
                fill="#0B1220"
              />
            ) : null,
          ),
        )}
      </svg>
      <span className="text-[10px] font-mono-tabular text-[var(--sa-text-muted)]">Demo QR Preview</span>
    </div>
  );
}
