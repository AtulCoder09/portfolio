import { Compass, MapPin } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type { ProfileConfig } from '../../types/portfolio';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';

export function AboutSection({ profile = PROFILE_CONFIG }: { profile?: ProfileConfig }) {
  return (
    <section id="about" className="border-t border-slate-800/80 bg-[#0D0D0D] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll>
          <SectionHeader
            index="04"
            eyebrow="About"
            title="Background & Career Direction"
            subtitle="2026 mechanical engineering graduate moving into data analytics, aiming to grow into data science and AI."
          />

          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 space-y-5 lg:col-span-7">
              <div className="space-y-3.5 text-sm leading-relaxed text-slate-200 sm:text-base">
                {profile.aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              {/* 2-3 short lines on goals */}
              <div className="surface-card rounded-2xl p-5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#A78BFA]">
                  <Compass className="h-4 w-4 text-[#8B5CF6]" />
                  <span>Goals</span>
                </div>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                  {profile.goalsSummary}
                </p>
                <div className="mt-3.5 grid gap-2.5 border-t border-slate-800/80 pt-3.5 sm:grid-cols-3">
                  {profile.aims.slice(0, 3).map((aim) => (
                    <div key={aim.code} className="rounded border border-slate-800 bg-[#0A0A0A] p-3">
                      <span className="font-mono text-[10px] text-[#8B5CF6]">
                        {aim.code} &bull; {aim.horizon}
                      </span>
                      <p className="mt-0.5 text-xs font-semibold text-[#F5F5F5]">{aim.title}</p>
                      <p className="mt-1 text-xs leading-snug text-slate-300">{aim.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <figure className="surface-card overflow-hidden rounded-2xl p-3">
                <div className="relative aspect-[4/4] overflow-hidden rounded-md bg-[#0A0A0A]">
                  <img
                    src={profile.aimsAvatarUrl || profile.avatarUrl}
                    alt={profile.fullName}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 px-1 pt-2.5 text-xs">
                  <div>
                    <p className="font-semibold text-[#F5F5F5]">{profile.fullName}</p>
                    <p className="text-slate-300">B.E. Mechanical Engineering (2022–2026)</p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#A78BFA]">
                    <MapPin className="h-3.5 w-3.5 text-[#8B5CF6]" />
                    {profile.location}
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
