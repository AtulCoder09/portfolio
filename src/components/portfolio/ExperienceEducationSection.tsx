import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Briefcase, Calendar, GraduationCap, MapPin } from 'lucide-react';
import type { EducationItem, ExperienceItem } from '../../types/portfolio';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';
import { SpotlightCard } from '../ui/SpotlightCard';

interface TimelineColumnProps {
  label: string;
  items: {
    id: string;
    kind: 'experience' | 'education';
    title: string;
    subtitle: string;
    location?: string;
    period?: string;
    highlights: string[];
  }[];
}

function TimelineColumn({ label, items }: TimelineColumnProps) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 82%', 'end 60%'],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div className="min-w-0">
      <p className="mb-6 font-mono text-xs uppercase tracking-[0.14em] text-muted">{label}</p>

      <div ref={trackRef} className="relative pl-10 sm:pl-12">
        {/* Continuous vertical base rail */}
        <span
          aria-hidden="true"
          className="absolute bottom-4 left-[15px] top-4 w-[2px] rounded-full bg-line sm:left-[17px]"
        />
        {/* Scroll-drawn violet rail */}
        <motion.span
          aria-hidden="true"
          style={
            prefersReduced
              ? { scaleY: 1, transformOrigin: 'top center' }
              : { scaleY: lineScale, transformOrigin: 'top center' }
          }
          className="absolute bottom-4 left-[15px] top-4 w-[2px] rounded-full bg-gradient-to-b from-accent via-accent to-accent/40 sm:left-[17px]"
        />

        <div className="space-y-6">
          {items.map((item, idx) => {
            const Icon = item.kind === 'experience' ? Briefcase : GraduationCap;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.4,
                  delay: Math.min(idx * 0.08, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-10 top-6 flex h-8 w-8 items-center justify-center rounded-full border border-accent/45 bg-card text-accent-text shadow-sm sm:-left-12 sm:h-9 sm:w-9"
                >
                  <Icon className="h-4 w-4" />
                </span>

                <SpotlightCard as="article" className="p-6">
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-bold tracking-tight text-ink">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-accent-text">
                          {item.subtitle}
                        </p>
                        {item.location ? (
                          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
                            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{item.location}</span>
                          </p>
                        ) : null}
                      </div>

                      {item.period ? (
                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-elevated px-2.5 py-1.5 font-mono text-[11px] text-ink-body">
                          <Calendar className="h-3 w-3 text-accent-text" aria-hidden="true" />
                          <span>{item.period}</span>
                        </span>
                      ) : null}
                    </div>

                    {item.highlights.length > 0 ? (
                      <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm leading-relaxed text-muted">
                        {item.highlights.map((bullet, bulletIdx) => (
                          <li key={bulletIdx} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                            />
                            <span className="max-w-[65ch]">{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function ExperienceEducationSection({
  experiences,
  educationList,
}: {
  experiences: ExperienceItem[];
  educationList: EducationItem[];
}) {
  return (
    <section id="background" className="border-t border-line py-16 sm:py-24">
      <div className="container-luxury">
        <RevealOnScroll>
          <SectionHeader
            index="03"
            eyebrow="Experience & Education"
            title="Experience & Academic Background"
            subtitle="Analytics training, industry quality experience, and engineering education."
          />

          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <TimelineColumn
                label="Experience"
                items={experiences.map((exp) => ({
                  id: exp.id,
                  kind: 'experience',
                  title: exp.role,
                  subtitle: exp.organization,
                  location: exp.location,
                  period: exp.period,
                  highlights: exp.highlights,
                }))}
              />
            </div>

            <div className="lg:col-span-5">
              <TimelineColumn
                label="Education"
                items={educationList.map((edu) => ({
                  id: edu.id,
                  kind: 'education',
                  title: edu.degree,
                  subtitle: edu.institution,
                  location: edu.location,
                  period: edu.period,
                  highlights: edu.highlights,
                }))}
              />
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
