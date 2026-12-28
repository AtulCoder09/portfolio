import { Mail } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type { ProfileConfig } from '../../types/portfolio';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

const CURRENT_YEAR = new Date().getFullYear();

export function Footer({ profile = PROFILE_CONFIG }: { profile?: ProfileConfig }) {
  return (
    <footer className="border-t border-slate-800/80 bg-[#070707] py-7">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-sm font-semibold text-[#F5F5F5]">{profile.fullName}</p>
          <p className="mt-1 text-xs text-slate-300">
            &copy; {CURRENT_YEAR} {profile.fullName}. All rights reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#151515] px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-[#8B5CF6] hover:text-white"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
            GitHub
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn profile"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#151515] px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-[#8B5CF6] hover:text-white"
          >
            <LinkedInIcon className="h-3.5 w-3.5" />
            LinkedIn
          </a>
          <a
            href={`mailto:${profile.email}`}
            aria-label="Email Atul Kankal"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#151515] px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-[#8B5CF6] hover:text-white"
          >
            <Mail className="h-3.5 w-3.5" />
            Email
          </a>
        </div>
      </div>
    </footer>
  );
}
