import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  Code2,
  Globe,
  Palette,
  Search,
  Server,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import type { CSSProperties } from 'react';
import { ROLE_CATALOGUE_REFERENCE, VERIFIED_RESEARCH_CITATIONS } from '../../config/catalog';
import { PUBLIC_LOCALE } from '../../data/publicLocale';
import type { SupportedLanguage } from '../../types/domain';
import { KeycapButton } from '../ui/KeycapButton';
import { MorphCard } from '../ui/MorphCard';
import { SkillAegisIcon } from '../common/BrandMark';
import { AnimatedShieldMark } from '../visuals/AnimatedShieldMark';
import { BalloonZinnia } from '../visuals/BalloonZinnia';
import { BloomingFlower } from '../visuals/BloomingFlower';
import { ContinuousWaveBg } from '../visuals/ContinuousWaveBg';
import { GalleryTunnel } from '../visuals/GalleryTunnel';
import { MirrorFlipCarousel } from '../visuals/MirrorFlipCarousel';

const CATEGORY_META: Record<
  string,
  { color: string; icon: typeof Code2; softBg: string }
> = {
  Engineering: {
    color: '#A05CFF',
    icon: Code2,
    softBg: 'rgba(160, 92, 255, 0.14)',
  },
  'Data & AI': {
    color: '#4F7CFF',
    icon: BrainCircuit,
    softBg: 'rgba(79, 124, 255, 0.14)',
  },
  Infrastructure: {
    color: '#10B981',
    icon: Server,
    softBg: 'rgba(16, 185, 129, 0.14)',
  },
  'Quality & Security': {
    color: '#FB3B66',
    icon: ShieldAlert,
    softBg: 'rgba(251, 59, 102, 0.14)',
  },
  'Design & Product': {
    color: '#FF7A1A',
    icon: Palette,
    softBg: 'rgba(255, 122, 26, 0.14)',
  },
};

export function PublicWebsite({
  language,
  onLanguageChange,
  onStartCandidate,
  onStartEmployer,
}: {
  language: SupportedLanguage;
  onLanguageChange: (lang: SupportedLanguage) => void;
  onStartCandidate: () => void;
  onStartEmployer: () => void;
}) {
  const [roleCategory, setRoleCategory] = useState<string>('All');
  const [roleQuery, setRoleQuery] = useState<string>('');
  const [showAllRoles, setShowAllRoles] = useState<boolean>(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroHovered, setHeroHovered] = useState(false);
  const L = PUBLIC_LOCALE[language];

  const categories = ['All', 'Engineering', 'Data & AI', 'Infrastructure', 'Quality & Security', 'Design & Product'];

  const filteredRoles = useMemo(() => {
    const q = roleQuery.trim().toLowerCase();
    return ROLE_CATALOGUE_REFERENCE.filter((role) => {
      if (roleCategory !== 'All' && role.category !== roleCategory) return false;
      if (!q) return true;
      return (
        role.title.toLowerCase().includes(q) ||
        role.summary.toLowerCase().includes(q) ||
        role.category.toLowerCase().includes(q) ||
        role.coreSkills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [roleCategory, roleQuery]);

  const isFiltering = roleCategory !== 'All' || roleQuery.trim().length > 0;
  const visibleRoles = isFiltering || showAllRoles ? filteredRoles : filteredRoles.slice(0, 9);
  const hiddenCount = filteredRoles.length - visibleRoles.length;

  return (
    <div className="relative w-full">
      {/* 1. FULL-BLEED HERO — sits flush directly below minimal header; no BalloonZinnia bleed above */}
      <section
        id="home"
        onPointerEnter={() => setHeroHovered(true)}
        onPointerLeave={() => setHeroHovered(false)}
        className="relative w-full min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden bg-[#EAEAE2] dark:bg-[#000000] border-b border-[var(--sa-border)] px-4 sm:px-6 lg:px-8 pt-10 pb-20"
      >
        {/* Rich vivid multi-color 3D Gallery Tunnel filling edge-to-edge */}
        <div className="pointer-events-none absolute inset-0 z-0 opacity-95 dark:opacity-65">
          <GalleryTunnel className="w-full h-full" lineOpacity={52} slabOpacity={0.38} speed={44} />
        </div>

        {/* BIG, vivid, centered Originkit BloomingFlower */}
        <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center">
          <BloomingFlower
            className="w-full h-full"
            bloomOpen={heroHovered}
            distance={1520}
            dotSize={20}
            density={72}
            petals={18}
            layers={2}
            closed={18}
            baseColor="#E04098"
            stemColor="#2E9E5B"
            accentColor="#3E74F7"
            accentMix={85}
            tilt={62}
          />
        </div>

        {/* Bottom matte fade blending Hero seamlessly into the warm cream-blue lower page */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-[2] bg-gradient-to-b from-transparent to-[#E9EAE2] dark:to-[#050507]"
        />

        {/* Minimal warm cream halo directly behind the headline — keeps flower & tunnel dominant */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] bg-[radial-gradient(ellipse_36%_26%_at_50%_40%,rgba(234,234,226,0.22)_0%,transparent_100%)] dark:bg-none"
        />

        {/* Light, feathered text-readability scrim strictly behind text — keeps the full flower shining */}
        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 py-6 rounded-3xl">
          <p className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide text-violet-800 dark:text-[#C084FC] bg-[#F6F4EC]/92 dark:bg-[#050507]/62 backdrop-blur-md border border-violet-400/45 dark:border-purple-400/25 shadow-[0_6px_20px_-8px_rgba(91,33,182,0.22)] dark:shadow-none">
            <span className="w-1.5 h-1.5 rounded-full bg-violet-700 dark:bg-[#C084FC]" aria-hidden="true" />
            <span>{L.hero.eyebrow}</span>
          </p>
          <h1 className="mt-5 font-display text-[clamp(2.5rem,5.4vw,4.35rem)] leading-[1.06] font-extrabold tracking-tight text-slate-950 dark:text-[var(--sa-text)] sa-text-balance dark:drop-shadow-[0_6px_28px_rgba(0,0,0,0.92)]">
            {L.hero.headline}
          </h1>
          <div className="mt-5 flex justify-center">
            <div className="inline-flex flex-col items-center max-w-2xl px-6 py-4 rounded-2xl text-base md:text-lg font-medium text-slate-900 dark:text-zinc-100 leading-relaxed bg-[#F6F4EC]/92 dark:bg-[#050507]/66 backdrop-blur-md border border-[#A6ACA1]/75 dark:border-white/12 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.2)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.32)]">
              <span>{L.hero.subLine1}</span>
              <span aria-hidden="true" className="sa-shiny-dash w-40 sm:w-56 my-2" />
              <span>{L.hero.subLine2}</span>
            </div>
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-5">
            <KeycapButton
              variant="primary"
              size="lg"
              onClick={onStartCandidate}
            >
              <span>{L.hero.c1}</span>
              <ArrowRight className="w-4 h-4" />
            </KeycapButton>
            <KeycapButton
              variant="secondary"
              size="lg"
              onClick={onStartEmployer}
            >
              <span>{L.hero.c2}</span>
            </KeycapButton>
          </div>
          <div className="mt-8 flex justify-center">
            <p className="inline-block px-4 py-1.5 rounded-full text-xs font-medium text-slate-800 dark:text-zinc-300/85 bg-[#F6F4EC]/90 dark:bg-[#050507]/58 backdrop-blur-md border border-[#A6ACA1]/70 dark:border-white/10 shadow-[0_4px_14px_-6px_rgba(15,23,42,0.16)] dark:shadow-none">
              {L.hero.disclaimer}
            </p>
          </div>
        </div>
      </section>

      {/* LOWER PAGE WRAPPER — BalloonZinnia lives strictly BELOW the Hero with smooth top/bottom fades */}
      <div className="relative overflow-x-clip">
        <div
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 8%, black 88%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 8%, black 88%, transparent 100%)',
          }}
          aria-hidden="true"
        >
          <div className="sticky top-0 h-screen w-full overflow-hidden opacity-100 dark:opacity-55">
            <BalloonZinnia className="w-full h-full" />
            <div className="absolute inset-0 bg-transparent dark:bg-[#050507]/58" />
          </div>
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-20 pt-16 pb-10">
          {/* 2. Value Proposition grounded in cited research */}
          <section>
            <div className="text-center max-w-2xl mx-auto mb-10">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--sa-text)] sa-text-balance">
                {L.research.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--sa-text-secondary)]">
                {L.research.subtitle}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {VERIFIED_RESEARCH_CITATIONS.map((item, idx) => {
                const accents = [
                  { glow: 'rgba(160, 92, 255, 0.28)', text: '#A05CFF', bar: '#A05CFF' },
                  { glow: 'rgba(251, 59, 102, 0.26)', text: '#FB3B66', bar: '#FB3B66' },
                  { glow: 'rgba(79, 124, 255, 0.26)', text: '#4F7CFF', bar: '#4F7CFF' },
                  { glow: 'rgba(16, 185, 129, 0.26)', text: '#10B981', bar: '#10B981' },
                ];
                const a = accents[idx % accents.length];
                return (
                  <div
                    key={item.stat}
                    style={{ '--sa-card-glow': a.glow } as CSSProperties}
                    className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-2xl p-6 flex flex-col justify-between"
                  >
                    {/* Subtle top accent bar & oversized faded index watermark */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 inset-x-0 h-[2px] opacity-85"
                      style={{
                        background: `linear-gradient(90deg, transparent 0%, ${a.bar} 35%, ${a.bar} 65%, transparent 100%)`,
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -top-2 right-3 font-display text-6xl font-black leading-none opacity-[0.06] dark:opacity-[0.08]"
                      style={{ color: a.text }}
                    >
                      0{idx + 1}
                    </span>

                    <div className="relative z-10">
                      <div
                        className="font-display text-2xl font-extrabold tabular-nums"
                        style={{ color: a.text }}
                      >
                        {item.stat}
                      </div>
                      <p className="mt-2.5 text-xs text-[var(--sa-text-secondary)] leading-relaxed">
                        {L.research.items[idx]?.detail ?? item.detail}
                      </p>
                    </div>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 mt-5 pt-3 border-t border-[var(--sa-border)]/70 text-[11px] font-medium text-[var(--sa-text-muted)] hover:text-[var(--sa-text)] transition-colors"
                    >
                      {L.research.items[idx]?.source ?? item.source}
                    </a>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. How Skill-Aegis Works — Interactive 3D Mirror Flip Carousel */}
          <section id="how-it-works" className="pt-8 border-t border-[var(--sa-border)]/70">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--sa-text)]">
                {L.howItWorks.title}
              </h2>
              <p className="mt-2 text-sm text-[var(--sa-text-secondary)]">
                {L.howItWorks.subtitle}
              </p>
            </div>
            <MirrorFlipCarousel
              cards={L.howItWorks.cards}
              stepPrefix={L.howItWorks.stepPrefix}
              ariaLabel={L.howItWorks.carouselLabel}
              prevLabel={L.howItWorks.prevLabel}
              nextLabel={L.howItWorks.nextLabel}
            />
          </section>

          {/* 4. Explore Career Roles — Searchable, Category-Accented Expandable MorphCards */}
          <section id="explore-skills" className="pt-8 border-t border-[var(--sa-border)]/70">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-6">
              <div>
                <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--sa-text)]">
                  {L.roles.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--sa-text-secondary)]">
                  {L.roles.subtitle(ROLE_CATALOGUE_REFERENCE.length)}
                </p>
              </div>

              <div className="relative w-full lg:w-72 shrink-0">
                <Search className="w-4 h-4 text-[var(--sa-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={roleQuery}
                  onChange={(e) => setRoleQuery(e.target.value)}
                  placeholder={L.roles.searchPlaceholder}
                  aria-label={L.roles.searchAriaLabel}
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl text-xs bg-[var(--sa-surface)]/85 border border-[var(--sa-border-strong)] text-[var(--sa-text)] placeholder:text-[var(--sa-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--sa-accent)]"
                />
                {roleQuery && (
                  <button
                    type="button"
                    onClick={() => setRoleQuery('')}
                    aria-label={L.roles.clearAriaLabel}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--sa-text-muted)] hover:text-[var(--sa-text)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
              <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-[var(--sa-surface-muted)]/85 backdrop-blur-md border border-[var(--sa-border)]">
                {categories.map((cat) => {
                  const catMeta = CATEGORY_META[cat];
                  const active = roleCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setRoleCategory(cat)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-all ${
                        active
                          ? 'bg-[var(--sa-surface)] text-[var(--sa-text)] shadow-sm'
                          : 'text-[var(--sa-text-secondary)] hover:text-[var(--sa-text)]'
                      }`}
                    >
                      {catMeta && (
                        <span
                          aria-hidden="true"
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: catMeta.color, opacity: active ? 1 : 0.7 }}
                        />
                      )}
                      <span>{L.roles.categoryLabels[cat] ?? cat}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-xs font-mono-tabular text-[var(--sa-text-muted)]">
                {L.roles.showing(visibleRoles.length, filteredRoles.length)}
              </span>
            </div>

            {filteredRoles.length === 0 ? (
              <div className="sa-card rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm font-medium text-[var(--sa-text)]">
                  {L.roles.noMatch(roleQuery)}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRoleQuery('');
                    setRoleCategory('All');
                  }}
                  className="text-xs font-semibold text-[var(--sa-accent)] hover:underline cursor-pointer"
                >
                  {L.roles.resetFilters}
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {visibleRoles.map((role) => {
                    const meta = CATEGORY_META[role.category] ?? {
                      color: '#A05CFF',
                      icon: Code2,
                      softBg: 'rgba(160, 92, 255, 0.14)',
                    };
                    const RoleIcon = meta.icon;
                    return (
                      <MorphCard
                        key={role.id}
                        accentColor={meta.color}
                        badge={L.roles.levelLabel(role.levels.length)}
                        media={
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center border"
                            style={{
                              backgroundColor: meta.softBg,
                              borderColor: `${meta.color}38`,
                            }}
                          >
                            <RoleIcon className="w-5 h-5" style={{ color: meta.color }} />
                          </div>
                        }
                        eyebrow={L.roles.categoryLabels[role.category] ?? role.category}
                        title={role.title}
                        description={role.summary}
                        bodyContent={
                          <div className="flex flex-wrap gap-1.5 pt-1.5">
                            {role.coreSkills.slice(0, 3).map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[var(--sa-surface-muted)]/90 text-[var(--sa-text-secondary)] border border-[var(--sa-border)]"
                              >
                                {skill}
                              </span>
                            ))}
                            {role.coreSkills.length > 3 && (
                              <span
                                className="px-2 py-0.5 rounded-md text-[10px] font-semibold"
                                style={{ color: meta.color, backgroundColor: meta.softBg }}
                              >
                                {L.roles.moreSuffix(role.coreSkills.length - 3)}
                              </span>
                            )}
                          </div>
                        }
                        status={role.levels.map((l) => l.label).join(' · ')}
                        quickLookLabel={L.roles.inspectRole}
                        quickLook={
                          <div className="space-y-5">
                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--sa-text-muted)]">
                                {L.roles.coreSkillsHeading}
                              </h4>
                              <div className="mt-2.5 flex flex-wrap gap-2">
                                {role.coreSkills.map((skill) => (
                                  <span
                                    key={skill}
                                    className="px-3 py-1.5 rounded-xl text-xs font-medium border"
                                    style={{
                                      color: meta.color,
                                      backgroundColor: meta.softBg,
                                      borderColor: `${meta.color}38`,
                                    }}
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--sa-text-muted)]">
                                {L.roles.tracksHeading}
                              </h4>
                              <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {role.levels.map((lvl) => (
                                  <div
                                    key={lvl.label}
                                    className="p-3.5 rounded-2xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)]/90"
                                  >
                                    <div className="font-display text-sm font-semibold text-[var(--sa-text)]">
                                      {lvl.label}
                                    </div>
                                    <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">
                                      {lvl.description}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                              <span className="text-xs text-[var(--sa-text-muted)]">
                                {L.roles.blindScoredNote}
                              </span>
                              <KeycapButton variant="primary" size="sm" onClick={onStartCandidate}>
                                <span>{L.roles.exploreInWorkspace}</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </KeycapButton>
                            </div>
                          </div>
                        }
                      />
                    );
                  })}
                </div>

                {!isFiltering && filteredRoles.length > 9 && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowAllRoles((v) => !v)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold border border-[var(--sa-border-strong)] bg-[var(--sa-surface)]/85 text-[var(--sa-text)] hover:border-[#A05CFF]/50 hover:text-[var(--sa-accent)] transition-colors cursor-pointer"
                    >
                      <span>
                        {showAllRoles
                          ? L.roles.showFewer
                          : L.roles.viewAll(filteredRoles.length, hiddenCount)}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${showAllRoles ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* 5, 6, 7. Assessments, Proof-of-Skill & Blind Hiring — Patterned Cards + Multi-Color Shield Mascots */}
          <section className="pt-8 border-t border-[var(--sa-border)]/70 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              style={{ '--sa-card-glow': 'rgba(79, 124, 255, 0.28)' } as CSSProperties}
              className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-2xl p-7"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
                style={{ background: 'linear-gradient(90deg, transparent, #4F7CFF, transparent)' }}
              />
              <AnimatedShieldMark size={50} variant="blue" expression="focus" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[var(--sa-text)]">
                {L.pillars[0].title}
              </h3>
              <p className="mt-2 text-sm text-[var(--sa-text-secondary)] leading-relaxed">
                {L.pillars[0].desc}
              </p>
            </div>
            <div
              style={{ '--sa-card-glow': 'rgba(16, 185, 129, 0.28)' } as CSSProperties}
              className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-2xl p-7"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
                style={{ background: 'linear-gradient(90deg, transparent, #10B981, transparent)' }}
              />
              <AnimatedShieldMark size={50} variant="emerald" expression="smile" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[var(--sa-text)]">
                {L.pillars[1].title}
              </h3>
              <p className="mt-2 text-sm text-[var(--sa-text-secondary)] leading-relaxed">
                {L.pillars[1].desc}
              </p>
            </div>
            <div
              style={{ '--sa-card-glow': 'rgba(251, 59, 102, 0.28)' } as CSSProperties}
              className="sa-card-pattern sa-mirror-sheen relative overflow-hidden rounded-2xl p-7"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
                style={{ background: 'linear-gradient(90deg, transparent, #FB3B66, transparent)' }}
              />
              <AnimatedShieldMark size={50} variant="coral" expression="wink" />
              <h3 className="mt-4 font-display text-lg font-semibold text-[var(--sa-text)]">
                {L.pillars[2].title}
              </h3>
              <p className="mt-2 text-sm text-[var(--sa-text-secondary)] leading-relaxed">
                {L.pillars[2].desc}
              </p>
            </div>
          </section>

          {/* 8 & 9. Candidate & Employer Benefits — Multi-color Mascots, Premium Ribbons & Keycap CTAs */}
          <section id="for-companies" className="pt-8 border-t border-[var(--sa-border)]/70 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MorphCard
              accentColor="#22C55E"
              ribbon={{
                label: L.tracks.candidate.ribbon,
                background: 'linear-gradient(135deg, #22C55E 0%, #15803D 100%)',
                textColor: '#FFFFFF',
              }}
              media={
                <div className="flex items-center gap-3">
                  <AnimatedShieldMark size={48} variant="lime" expression="smile" />
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <Award className="w-4 h-4" />
                    <span>{L.tracks.candidate.eyebrow}</span>
                  </div>
                </div>
              }
              title={L.tracks.candidate.title}
              description={L.tracks.candidate.desc}
              bodyContent={
                <ul className="space-y-2.5 text-sm text-[var(--sa-text-secondary)] pt-2">
                  {L.tracks.candidate.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              }
              meta={L.tracks.candidate.meta}
              action={
                <KeycapButton variant="primary" size="sm" onClick={onStartCandidate}>
                  <span>{L.tracks.candidate.action}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </KeycapButton>
              }
              quickLookLabel={L.tracks.candidate.previewLabel}
              quickLook={
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {L.tracks.candidate.previewCards.map((item) => (
                      <div key={item.title} className="p-4 rounded-2xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)]/90">
                        <div className="font-display text-sm font-semibold text-[var(--sa-text)]">{item.title}</div>
                        <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 flex justify-end">
                    <KeycapButton variant="primary" size="sm" onClick={onStartCandidate}>
                      <span>{L.tracks.candidate.openWorkspace}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </KeycapButton>
                  </div>
                </div>
              }
            />

            <MorphCard
              accentColor="#A05CFF"
              ribbon={{
                label: L.tracks.employer.ribbon,
                background: 'linear-gradient(135deg, #C084FC 0%, #7E22CE 100%)',
                textColor: '#FFFFFF',
              }}
              media={
                <div className="flex items-center gap-3">
                  <AnimatedShieldMark size={48} variant="purple" expression="focus" />
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A05CFF]">
                    <Users className="w-4 h-4" />
                    <span>{L.tracks.employer.eyebrow}</span>
                  </div>
                </div>
              }
              title={L.tracks.employer.title}
              description={L.tracks.employer.desc}
              bodyContent={
                <ul className="space-y-2.5 text-sm text-[var(--sa-text-secondary)] pt-2">
                  {L.tracks.employer.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#A05CFF] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              }
              meta={L.tracks.employer.meta}
              action={
                <KeycapButton variant="secondary" size="sm" onClick={onStartEmployer}>
                  <span>{L.tracks.employer.action}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </KeycapButton>
              }
              quickLookLabel={L.tracks.employer.previewLabel}
              quickLook={
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {L.tracks.employer.previewCards.map((item) => (
                      <div key={item.title} className="p-4 rounded-2xl border border-[var(--sa-border)] bg-[var(--sa-surface-subtle)]/90">
                        <div className="font-display text-sm font-semibold text-[var(--sa-text)]">{item.title}</div>
                        <p className="mt-1 text-xs text-[var(--sa-text-secondary)]">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 flex justify-end">
                    <KeycapButton variant="primary" size="sm" onClick={onStartEmployer}>
                      <span>{L.tracks.employer.openWorkspace}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </KeycapButton>
                  </div>
                </div>
              }
            />
          </section>

          {/* 10. Built for Bharat — Rich Emerald Green Card with Subtle Geometric BG Art */}
          <section id="resources" className="pt-8 border-t border-[var(--sa-border)]/70">
            <div className="sa-card-bharat sa-mirror-sheen relative overflow-hidden rounded-3xl p-7 md:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {/* Subtle emerald concentric arcs & mesh background artwork */}
              <svg
                aria-hidden="true"
                viewBox="0 0 600 260"
                className="pointer-events-none absolute -right-12 -bottom-10 w-[440px] h-[220px] opacity-25 dark:opacity-30"
                fill="none"
              >
                <circle cx="420" cy="210" r="85" stroke="#34D399" strokeWidth="1.2" strokeDasharray="5 7" />
                <circle cx="420" cy="210" r="145" stroke="#10B981" strokeWidth="1.1" />
                <circle cx="420" cy="210" r="205" stroke="#A3E635" strokeWidth="1" strokeDasharray="3 9" />
                <circle cx="420" cy="210" r="265" stroke="#34D399" strokeWidth="0.9" opacity="0.7" />
                <circle cx="335" cy="210" r="4" fill="#A3E635" />
                <circle cx="420" cy="65" r="4" fill="#34D399" />
                <circle cx="275" cy="130" r="3.5" fill="#6EE7B7" />
              </svg>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[2px]"
                style={{
                  background: 'linear-gradient(90deg, transparent 0%, #34D399 35%, #A3E635 65%, transparent 100%)',
                }}
              />
              <div aria-hidden="true" className="sa-ribbon-wrap">
                <span
                  className="sa-ribbon"
                  style={{
                    background: 'linear-gradient(135deg, #10B981 0%, #047857 100%)',
                    color: '#ECFDF5',
                  }}
                >
                  {L.bharat.ribbon}
                </span>
              </div>

              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-5 max-w-2xl pr-6">
                <div className="shrink-0">
                  <AnimatedShieldMark size={58} variant="emerald" expression="smile" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    <Globe className="w-4 h-4" />
                    <span>{L.bharat.tag}</span>
                  </div>
                  <h2 className="mt-1.5 font-display text-2xl font-bold text-emerald-950 dark:text-emerald-50">
                    {L.bharat.title}
                  </h2>
                  <p className="mt-2 text-sm text-emerald-900/80 dark:text-emerald-100/80 leading-relaxed">
                    {L.bharat.desc}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center gap-2 shrink-0">
                {([
                  { id: 'en', label: 'English' },
                  { id: 'hi', label: 'हिन्दी' },
                  { id: 'mr', label: 'मराठी' },
                ] as const).map((lang) => (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => onLanguageChange(lang.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                      language === lang.id
                        ? 'bg-emerald-500 text-[#031A12] shadow-[0_8px_22px_-4px_rgba(16,185,129,0.58)]'
                        : 'border border-emerald-700/40 dark:border-emerald-400/30 bg-[#F5F3EB]/88 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-100 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 11. FAQ — Patterned Matte Card */}
          <section id="faq" className="pt-8 border-t border-[var(--sa-border)]/70 max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--sa-text)]">
                {L.faq.title}
              </h2>
            </div>
            <div
              style={{ '--sa-card-glow': 'rgba(160, 92, 255, 0.22)' } as CSSProperties}
              className="divide-y divide-[var(--sa-border)] sa-card-pattern rounded-2xl overflow-hidden"
            >
              {L.faq.items.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--sa-surface-subtle)]/65 transition-colors cursor-pointer"
                    >
                      <span className="font-medium text-sm text-[var(--sa-text)]">{item.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[var(--sa-text-muted)] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="px-6 pb-5 text-xs text-[var(--sa-text-secondary)] leading-relaxed">
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* 12. Closing CTA — Continuous Animated Wave Background + Generous Clearance */}
          <section className="pt-6 pb-4 text-center">
            <div className="sa-card-subtle sa-mirror-sheen relative overflow-hidden rounded-3xl px-8 pt-12 pb-16 sm:px-12 sm:pt-14 sm:pb-20 border border-[var(--sa-border-strong)] dark:border-white/12">
              <div className="pointer-events-none absolute inset-0 z-0 opacity-90">
                <ContinuousWaveBg />
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_54%_46%_at_50%_38%,rgba(246,244,236,0.52)_0%,transparent_100%)] dark:bg-[radial-gradient(ellipse_62%_56%_at_50%_42%,rgba(5,5,7,0.68)_0%,rgba(5,5,7,0.22)_72%,transparent_100%)]"
              />

              <div className="relative z-10">
                <div className="flex justify-center">
                  <SkillAegisIcon size={78} rounded="2xl" glow />
                </div>
                <h2 className="mt-4 font-display text-2xl sm:text-3xl font-extrabold text-[var(--sa-text)]">
                  {L.closing.title}
                </h2>
                <p className="mt-2.5 text-sm text-[var(--sa-text-secondary)] dark:text-zinc-200/85 max-w-xl mx-auto">
                  {L.closing.subtitle}
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-5">
                  <KeycapButton variant="primary" size="lg" onClick={onStartCandidate}>
                    <span>{L.hero.c1}</span>
                    <ArrowRight className="w-4 h-4" />
                  </KeycapButton>
                  <KeycapButton variant="secondary" size="lg" onClick={onStartEmployer}>
                    <span>{L.hero.c2}</span>
                  </KeycapButton>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
