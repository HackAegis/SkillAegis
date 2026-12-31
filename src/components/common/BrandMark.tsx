interface SkillAegisIconProps {
  size?: number;
  className?: string;
  alt?: string;
  rounded?: 'full' | 'xl' | '2xl';
  glow?: boolean;
}

/**
 * Official SkillAegis 3D owl mascot icon (shield + thumbs up),
 * framed cleanly in a crisp white badge with subtle accent ring
 * so it looks native on both warm cream light mode and matte dark black.
 */
export function SkillAegisIcon({
  size = 40,
  className = '',
  alt = 'SkillAegis',
  rounded = 'xl',
  glow = false,
}: SkillAegisIconProps) {
  const radiusClass =
    rounded === 'full' ? 'rounded-full' : rounded === '2xl' ? 'rounded-2xl' : 'rounded-xl';

  return (
    <span
      style={{ width: size, height: size }}
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden bg-white border border-blue-500/25 dark:border-blue-400/40 ${radiusClass} ${
        glow
          ? 'shadow-[0_10px_28px_-6px_rgba(37,99,235,0.42),0_0_0_3px_rgba(59,130,246,0.16)] dark:shadow-[0_10px_32px_-4px_rgba(59,130,246,0.55),0_0_0_3px_rgba(96,165,250,0.22)]'
          : 'shadow-[0_4px_12px_-3px_rgba(15,23,42,0.22)] dark:shadow-[0_4px_14px_-3px_rgba(0,0,0,0.65)]'
      } ${className}`}
    >
      <img
        src="/assets/aistudio/android-chrome-192x192_66144eb2.png"
        alt={alt}
        width={size}
        height={size}
        className="w-full h-full object-contain scale-[1.08] select-none pointer-events-none"
        draggable={false}
      />
    </span>
  );
}

interface SkillAegisWordmarkProps {
  className?: string;
  height?: number;
}

/**
 * Full official SkillAegis wordmark logo (owl head + "SkillAegis · LEARN • GROW • GET HIRED").
 * Blends seamlessly into light cream surfaces via multiply, and sits inside a crisp soft ivory
 * capsule in dark mode so its white background never creates an awkward stark box.
 */
export function SkillAegisWordmark({
  className = '',
  height = 56,
}: SkillAegisWordmarkProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded-2xl bg-transparent dark:bg-[#F5F3EB] dark:px-4 dark:py-1.5 dark:border dark:border-white/20 dark:shadow-[0_8px_24px_-8px_rgba(37,99,235,0.45)] ${className}`}
    >
      <img
        src="/assets/aistudio/android-chrome-512x512_cbfe2469.png"
        alt="SkillAegis — Learn, Grow, Get Hired"
        style={{ height }}
        className="w-auto object-contain mix-blend-multiply dark:mix-blend-normal scale-[1.35] select-none pointer-events-none"
        draggable={false}
      />
    </span>
  );
}
