import { CheckCircle2, Compass, Database, Layers, MapPin, TrendingUp } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type { ProfileConfig } from '../../types/portfolio';
import { CountUpValue } from '../ui/CountUpValue';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';
import { SpotlightCard } from '../ui/SpotlightCard';

const ABOUT_STATS = [
  {
    code: '01',
    icon: Layers,
    target: 18,
    decimals: 0,
    prefix: '',
    suffix: '-table',
    headline: 'HR data model',
    detail: '2,299 employees, 67 KPIs, star/galaxy schema with SCD Type 2.',
  },
  {
    code: '02',
    icon: TrendingUp,
    target: 7043,
    decimals: 0,
    prefix: '',
    suffix: '',
    headline: 'Churn records analysed',
    detail: '26.5% churn rate across contract, payment, and tenure segments.',
  },
  {
    code: '03',
    icon: Database,
    target: 9,
    decimals: 0,
    prefix: '',
    suffix: '',
    headline: 'Tables migrated to a lake',
    detail: 'Bronze, Silver, and Gold Parquet layers producing 4 analytical datasets.',
  },
  {
    code: '04',
    icon: CheckCircle2,
    target: 0.1,
    decimals: 1,
    prefix: '±',
    suffix: '',
    headline: 'SQL-to-BI KPI parity',
    detail: 'Validated priority metrics between MySQL queries and BI dashboards.',
  },
] as const;

export function AboutSection({ profile = PROFILE_CONFIG }: { profile?: ProfileConfig }) {
  return (
    <section id="about" className="border-t border-line bg-canvas-subtle py-16 sm:py-24">
      <div className="container-luxury">
        <RevealOnScroll>
          <SectionHeader
            index="04"
            eyebrow="About"
            title="Background & Career Direction"
            subtitle="2026 mechanical engineering graduate moving into data analytics, aiming to grow into data science and AI."
          />

          {/* Count-up verified stat tiles */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ABOUT_STATS.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <SpotlightCard
                  key={stat.code}
                  reveal
                  delay={idx * 0.05}
                  className="flex h-full flex-col justify-between p-6"
                >
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-elevated text-accent-text">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[11px] text-muted">{stat.code}</span>
                  </div>
                  <div className="relative z-10 mt-6">
                    <p className="font-display text-3xl font-bold tracking-tight text-ink">
                      <CountUpValue
                        target={stat.target}
                        decimals={stat.decimals}
                        prefix={stat.prefix}
                        suffix={stat.suffix}
                      />
                    </p>
                    <p className="mt-1 text-sm font-semibold text-ink">{stat.headline}</p>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{stat.detail}</p>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            {/* Story & Goals */}
            <div className="min-w-0 space-y-6 lg:col-span-7">
              <SpotlightCard className="p-6 sm:p-8">
                <div className="relative z-10 space-y-4 max-w-[65ch] text-sm leading-relaxed text-ink-body sm:text-base">
                  {profile.aboutParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </SpotlightCard>

              <SpotlightCard className="p-6">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-accent-text">
                    <Compass className="h-4 w-4" />
                    <span>Goals</span>
                  </div>
                  <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-ink-body">
                    {profile.goalsSummary}
                  </p>
                  <div className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
                    {profile.aims.slice(0, 3).map((aim) => (
                      <div
                        key={aim.code}
                        className="rounded-xl border border-line bg-elevated p-4"
                      >
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent-text">
                          {aim.code} · {aim.horizon}
                        </span>
                        <p className="mt-1 text-sm font-semibold text-ink">{aim.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                          {aim.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </div>

            {/* Photo tile with soft violet frame */}
            <div className="min-w-0 lg:col-span-5">
              <SpotlightCard className="p-4">
                <figure className="relative z-10">
                  <div className="rounded-2xl bg-gradient-to-br from-accent/55 via-accent/20 to-accent/45 p-[2px] shadow-[0_0_32px_-12px_rgba(139,92,246,0.5)]">
                    <div className="aspect-square overflow-hidden rounded-[14px] bg-elevated">
                      <img
                        src={profile.aimsAvatarUrl || profile.avatarUrl}
                        alt={profile.fullName}
                        width={600}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                  <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line px-2 pt-4 text-xs">
                    <div>
                      <p className="font-semibold text-ink">{profile.fullName}</p>
                      <p className="mt-0.5 text-muted">B.E. Mechanical Engineering (2022–2026)</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-[11px] text-accent-text">
                      <MapPin className="h-3 w-3" />
                      <span>{profile.location}</span>
                    </span>
                  </figcaption>
                </figure>
              </SpotlightCard>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
