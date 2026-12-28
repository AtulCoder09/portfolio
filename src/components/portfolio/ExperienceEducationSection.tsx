import { Briefcase, Calendar, GraduationCap, MapPin } from 'lucide-react';
import type { EducationItem, ExperienceItem } from '../../types/portfolio';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';

export function ExperienceEducationSection({
  experiences,
  educationList,
}: {
  experiences: ExperienceItem[];
  educationList: EducationItem[];
}) {
  return (
    <section id="background" className="border-t border-slate-800/80 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll>
          <SectionHeader
            index="03"
            eyebrow="Experience & Education"
            title="Experience & Academic Background"
            subtitle="Analytics training, industry quality experience, and engineering education."
          />

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Experience */}
            <div className="min-w-0 space-y-3.5 lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
                Experience
              </p>

              <div className="space-y-3.5">
                {experiences.map((exp) => (
                  <article
                    key={exp.id}
                    className="surface-card rounded-2xl p-5 transition-colors hover:border-[#8B5CF6]/45"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2.5">
                      <div className="flex items-start gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-800 bg-[#0A0A0A] text-[#A78BFA]">
                          <Briefcase className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-base font-bold text-[#F5F5F5]">{exp.role}</h3>
                          <p className="text-sm text-[#A78BFA]">
                            {exp.organization}
                            {exp.location ? `, ${exp.location}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded border border-slate-800 bg-[#0A0A0A] px-2.5 py-1 font-mono text-[11px] text-slate-200">
                        <Calendar className="h-3 w-3 text-[#8B5CF6]" />
                        {exp.period}
                      </span>
                    </div>

                    {exp.highlights.length > 0 && (
                      <ul className="mt-3.5 space-y-1.5 border-t border-slate-800/80 pt-3 text-sm leading-relaxed text-slate-300">
                        {exp.highlights.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#A78BFA]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </div>

            {/* Education */}
            <div className="min-w-0 space-y-3.5 lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
                Education
              </p>

              <div className="space-y-3.5">
                {educationList.map((edu) => (
                  <article
                    key={edu.id}
                    className="surface-card rounded-2xl p-5 transition-colors hover:border-[#8B5CF6]/45"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-800 bg-[#0A0A0A] text-[#8B5CF6]">
                        <GraduationCap className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <span className="font-mono text-[11px] text-[#A78BFA]">{edu.period}</span>
                        <h3 className="mt-0.5 text-base font-bold text-[#F5F5F5]">{edu.degree}</h3>
                        <p className="mt-1 text-sm text-slate-200">{edu.institution}</p>
                        {edu.location && (
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-300">
                            <MapPin className="h-3 w-3 text-slate-400" />
                            {edu.location}
                          </p>
                        )}
                      </div>
                    </div>

                    {edu.highlights.length > 0 && (
                      <ul className="mt-3.5 space-y-1.5 border-t border-slate-800/80 pt-3 text-sm text-slate-300">
                        {edu.highlights.map((h, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#8B5CF6]" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
