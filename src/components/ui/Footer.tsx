import { useReducedMotion } from 'framer-motion';
import { ArrowUp, Mail } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type { ProfileConfig } from '../../types/portfolio';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

const CURRENT_YEAR = new Date().getFullYear();

const FOOTER_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Experience', href: '#background' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function Footer({ profile = PROFILE_CONFIG }: { profile?: ProfileConfig }) {
  const prefersReduced = useReducedMotion();

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  return (
    <footer className="border-t border-line bg-canvas-subtle py-12">
      <div className="container-luxury flex flex-col gap-8">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="h-10 w-10 shrink-0 rounded-full border border-accent/45 bg-elevated object-cover object-top"
            />
            <div>
              <p className="font-display text-base font-bold text-ink">{profile.fullName}</p>
              <p className="mt-0.5 text-xs text-muted">
                &copy; {CURRENT_YEAR} {profile.fullName}. All rights reserved.
              </p>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs font-medium text-muted transition-colors hover:text-accent-text"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub profile"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-xs font-medium text-ink-body transition-colors hover:border-accent/60 hover:text-ink"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>GitHub</span>
            </a>
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn profile"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-xs font-medium text-ink-body transition-colors hover:border-accent/60 hover:text-ink"
            >
              <LinkedInIcon className="h-3.5 w-3.5" />
              <span>LinkedIn</span>
            </a>
            <a
              href={`mailto:${profile.email}`}
              aria-label={`Email ${profile.fullName}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-3 text-xs font-medium text-ink-body transition-colors hover:border-accent/60 hover:text-ink"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email</span>
            </a>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-accent/40 bg-elevated px-3 text-xs font-semibold text-accent-text transition-colors hover:border-accent hover:bg-accent-btn hover:text-white"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Top</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-6 text-xs text-muted">
          <p>Built with React, Tailwind, Supabase</p>
          <p className="font-mono text-[11px]">{profile.location}</p>
        </div>
      </div>
    </footer>
  );
}
