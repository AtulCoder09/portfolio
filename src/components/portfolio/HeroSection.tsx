import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, FileText } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type { ProfileConfig } from '../../types/portfolio';
import { GitHubIcon, LinkedInIcon } from '../ui/BrandIcons';

const TYPED_ROLES = ['Data Analyst', 'BI Developer', 'Aspiring Data Scientist'];

const QUICK_FACTS = ['Pune', 'B.E. 2026', 'SQL', 'Python', 'Power BI', 'Tableau'] as const;

function TypingRoles() {
  const prefersReduced = useReducedMotion();
  const [roleIdx, setRoleIdx] = useState(0);
  const [charCount, setCharCount] = useState(TYPED_ROLES[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const currentWord = TYPED_ROLES[roleIdx];

    let delay = deleting ? 42 : 68;
    if (!deleting && charCount === currentWord.length) {
      delay = 1400;
    } else if (deleting && charCount === 0) {
      delay = 220;
    }

    const timer = window.setTimeout(() => {
      if (!deleting && charCount === currentWord.length) {
        setDeleting(true);
      } else if (deleting && charCount === 0) {
        setDeleting(false);
        setRoleIdx((prev) => (prev + 1) % TYPED_ROLES.length);
      } else {
        setCharCount((prev) => prev + (deleting ? -1 : 1));
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, deleting, prefersReduced, roleIdx]);

  const text = prefersReduced ? TYPED_ROLES[0] : TYPED_ROLES[roleIdx].slice(0, charCount);

  return (
    <span className="inline-flex min-h-[1.5rem] items-center font-mono text-xs uppercase tracking-[0.16em] text-accent-text sm:text-sm">
      <span className="sr-only">{TYPED_ROLES.join(', ')}</span>
      <span aria-hidden="true">{text}</span>
      {!prefersReduced ? (
        <span
          aria-hidden="true"
          className="animate-caret ml-1 inline-block h-4 w-[2px] bg-accent"
        />
      ) : null}
    </span>
  );
}

export function HeroSection({ profile = PROFILE_CONFIG }: { profile?: ProfileConfig }) {
  return (
    <section
      id="home"
      className="relative flex min-h-[calc(100svh-72px)] flex-col justify-center pb-8 pt-10 sm:pb-12 sm:pt-16 lg:min-h-[640px]"
    >
      <div className="container-luxury">
        <div className="max-w-4xl">
          {/* Open-to-work badge with softly pulsing dot */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2.5 rounded-full border border-accent/35 bg-accent/10 px-4 py-1.5 text-xs font-medium text-accent-text"
          >
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="animate-badge-pulse absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            <span>Open to Data Analyst roles</span>
          </motion.div>

          {/* Animated gradient on name */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.46, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="text-gradient-animated mt-6 font-display text-[clamp(2.75rem,7vw,5.25rem)] font-bold leading-[1.02] tracking-[-0.03em]"
          >
            {profile.fullName}
          </motion.h1>

          {/* Role line with typing effect */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 flex min-h-[1.75rem] items-center"
          >
            <TypingRoles />
          </motion.div>

          {/* Headline & tagline */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-2xl font-display text-2xl font-semibold leading-snug text-ink sm:mt-6 sm:text-3xl"
          >
            {profile.heroHeadline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 max-w-[65ch] text-base leading-relaxed text-muted sm:mt-4 sm:text-lg"
          >
            {profile.tagline}
          </motion.p>

          {/* Quick-facts strip */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Quick facts"
            className="mt-5 inline-flex max-w-full flex-wrap items-center gap-y-1.5 rounded-2xl border border-line bg-card/80 px-4 py-2.5 font-mono text-xs text-ink-body backdrop-blur-sm sm:mt-6"
          >
            {QUICK_FACTS.map((fact, idx) => (
              <span key={fact} className="inline-flex items-center whitespace-nowrap">
                <span className="font-medium text-ink">{fact}</span>
                {idx < QUICK_FACTS.length - 1 ? (
                  <span aria-hidden="true" className="mx-2 text-accent-text/75">
                    -
                  </span>
                ) : null}
              </span>
            ))}
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4"
          >
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-accent-btn px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_-12px_rgba(124,58,237,0.75)] transition-colors duration-200 hover:bg-accent-btn-hover"
            >
              <span>Explore My Work</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-card px-6 py-3 text-sm font-semibold text-ink transition-colors duration-200 hover:border-accent/60 hover:text-accent-text"
            >
              <FileText className="h-4 w-4 text-accent-text" />
              <span>Download Resume</span>
            </a>
          </motion.div>

          {/* Social links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.4 }}
            className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4 text-xs text-muted sm:mt-8 sm:pt-6"
          >
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-mono transition-colors hover:text-accent-text"
            >
              <GitHubIcon className="h-4 w-4 text-accent-text" />
              <span>github.com/AtulCoder09</span>
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-mono transition-colors hover:text-accent-text"
            >
              <LinkedInIcon className="h-4 w-4 text-accent-text" />
              <span>linkedin.com/in/atulkankal09</span>
            </a>
          </motion.div>
        </div>

        {/* Subtle scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.48 }}
          className="mt-8 flex items-center sm:mt-10"
        >
          <a
            href="#projects"
            aria-label="Scroll down to projects"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-accent-text"
          >
            <span className="animate-scroll-cue inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-card text-accent-text">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
            <span>Scroll to explore</span>
          </a>
        </motion.div>
      </div>
    </section>
  );
}
