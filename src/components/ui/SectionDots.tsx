import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface SectionDotItem {
  id: string;
  label: string;
}

interface SectionDotsProps {
  sections: SectionDotItem[];
}

export function SectionDots({ sections }: SectionDotsProps) {
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState<string>(sections[0]?.id ?? '');

  useEffect(() => {
    if (sections.length === 0) return;

    const handleScroll = () => {
      const marker = window.scrollY + window.innerHeight * 0.38;
      let current = sections[0].id;
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el && el.offsetTop <= marker) {
          current = section.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [sections]);

  function jumpToSection(id: string) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }

  return (
    <nav
      aria-label="Section scroll indicator"
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-3 rounded-full border border-line bg-card/80 px-2 py-4 backdrop-blur-md xl:flex"
    >
      {sections.map((section) => {
        const active = activeId === section.id;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => jumpToSection(section.id)}
            aria-label={`Jump to ${section.label}`}
            aria-current={active ? 'location' : undefined}
            className="group relative flex h-4 w-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              className={`block rounded-full transition-all duration-200 ${
                active
                  ? 'h-3 w-3 bg-accent shadow-[0_0_0_4px_rgba(139,92,246,0.22)]'
                  : 'h-2 w-2 bg-muted/45 group-hover:scale-125 group-hover:bg-accent-text'
              }`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-7 whitespace-nowrap rounded-lg border border-line bg-card px-2 py-1 font-mono text-[11px] font-medium text-ink opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {section.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
