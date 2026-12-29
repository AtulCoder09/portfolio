import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { SkillGroup } from '../../types/portfolio';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';
import { SpotlightCard } from '../ui/SpotlightCard';

// Asymmetric bento spans on large screens (4-column grid, rows add up to 4)
const BENTO_SPANS = [
  'lg:col-span-2',
  '',
  '',
  '',
  '',
  'lg:col-span-2',
  'lg:col-span-2',
  'lg:col-span-2',
];

export function SkillsSection({ skillGroups }: { skillGroups: SkillGroup[] }) {
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  function toggleGroup(key: string) {
    setExpandedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <section id="skills" className="border-t border-line bg-canvas-subtle py-16 sm:py-24">
      <div className="container-luxury">
        <RevealOnScroll>
          <SectionHeader
            index="02"
            eyebrow="Skills"
            title="Technical Toolkit"
            subtitle="Hover or tap any capability group to reveal the exact tools and methods used in project work."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4">
            {skillGroups.map((group, idx) => {
              const key = group.id ?? group.title;
              const isOpen = Boolean(expandedMap[key]) || hoveredKey === key;

              return (
                <div
                  key={key}
                  className={`min-w-0 ${BENTO_SPANS[idx % BENTO_SPANS.length]}`}
                  onMouseEnter={() => setHoveredKey(key)}
                  onMouseLeave={() => setHoveredKey((prev) => (prev === key ? null : prev))}
                >
                  <SpotlightCard reveal delay={idx * 0.04} className="h-full p-6">
                    <div className="relative z-10 flex h-full flex-col">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => toggleGroup(key)}
                        className="flex w-full items-start justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-bold tracking-tight text-ink">
                            {group.title}
                          </h3>
                          {group.description ? (
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                              {group.description}
                            </p>
                          ) : null}
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className="rounded-lg border border-line bg-elevated px-2 py-1 font-mono text-[11px] text-accent-text">
                            {group.skills.length}
                          </span>
                          <ChevronDown
                            aria-hidden="true"
                            className={`h-4 w-4 text-muted transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-accent-text' : ''
                            }`}
                          />
                        </div>
                      </button>

                      {/* Smooth hover/focus/tap reveal — no percentages */}
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                          isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                            {group.skills.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-lg border border-line bg-elevated px-2.5 py-1 font-mono text-[11px] text-ink-body transition-colors hover:border-accent/55 hover:text-accent-text"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {!isOpen ? (
                        <p className="mt-auto pt-4 font-mono text-[11px] text-muted">
                          <span className="hidden lg:inline">Hover to reveal tools</span>
                          <span className="lg:hidden">Tap to reveal tools</span>
                        </p>
                      ) : null}
                    </div>
                  </SpotlightCard>
                </div>
              );
            })}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
