import { useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { SkillGroup } from '../../types/portfolio';

interface TechMarqueeProps {
  skillGroups: SkillGroup[];
}

export function TechMarquee({ skillGroups }: TechMarqueeProps) {
  const prefersReduced = useReducedMotion();

  const chips = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];

    for (const group of skillGroups) {
      if (!seen.has(group.title)) {
        seen.add(group.title);
        list.push(group.title);
      }
      for (const skill of group.skills) {
        const clean = skill.trim();
        if (clean && !seen.has(clean)) {
          seen.add(clean);
          list.push(clean);
        }
      }
    }
    return list;
  }, [skillGroups]);

  if (chips.length === 0) return null;

  return (
    <section
      aria-label="Core skills marquee"
      className="marquee-root border-y border-line bg-canvas-subtle/80 py-6"
    >
      <div className="container-luxury">
        {prefersReduced ? (
          <div className="flex flex-wrap justify-center gap-2">
            {chips.map((chip) => (
              <span
                key={chip}
                className="rounded-lg border border-line bg-card px-3 py-1.5 font-mono text-xs text-ink-body"
              >
                {chip}
              </span>
            ))}
          </div>
        ) : (
          <div className="marquee-mask overflow-hidden">
            <div className="marquee-track">
              <ul className="flex shrink-0 items-center gap-3 pr-3">
                {chips.map((chip) => (
                  <li
                    key={`a-${chip}`}
                    className="whitespace-nowrap rounded-lg border border-line bg-card px-3.5 py-2 font-mono text-xs text-ink-body transition-colors hover:border-accent/60 hover:text-accent-text"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
              <ul aria-hidden="true" className="flex shrink-0 items-center gap-3 pr-3">
                {chips.map((chip) => (
                  <li
                    key={`b-${chip}`}
                    className="whitespace-nowrap rounded-lg border border-line bg-card px-3.5 py-2 font-mono text-xs text-ink-body transition-colors hover:border-accent/60 hover:text-accent-text"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
