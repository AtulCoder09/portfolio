import { ArrowUpRight, ExternalLink, Images, Star } from 'lucide-react';
import type { Project } from '../../types/portfolio';
import { GitHubIcon } from '../ui/BrandIcons';
import { SpotlightCard } from '../ui/SpotlightCard';

interface ProjectCardProps {
  project: Project;
  index: number;
  featured?: boolean;
  showFeaturedBadge?: boolean;
  wide?: boolean;
  onSelect: (project: Project) => void;
}

export function ProjectCard({
  project,
  index,
  featured = false,
  showFeaturedBadge = false,
  wide = false,
  onSelect,
}: ProjectCardProps) {
  const previewImage = project.thumbnail_url || project.screenshots[0] || null;
  const codeNumber = String(index + 1).padStart(2, '0');
  const keyFinding = project.key_finding?.trim() || null;

  return (
    <SpotlightCard
      as="article"
      spotlight
      tilt
      reveal
      delay={Math.min(index, 5) * 0.05}
      className={`group flex min-w-0 flex-col overflow-hidden ${
        featured ? 'lg:col-span-3 lg:flex-row' : wide ? 'lg:col-span-2' : ''
      }`}
    >
      {/* Visual Preview */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`Open details for ${project.title}`}
        className={`relative z-10 aspect-[16/9] w-full overflow-hidden bg-elevated text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
          featured
            ? 'lg:aspect-auto lg:min-h-[20rem] lg:w-1/2 lg:shrink-0'
            : wide
              ? 'lg:aspect-[21/9]'
              : ''
        }`}
      >
        {previewImage ? (
          <img
            src={previewImage}
            alt={project.title}
            width={800}
            height={450}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-elevated p-6 transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none">
            <svg
              viewBox="0 0 360 180"
              aria-hidden="true"
              className={`h-full w-full opacity-90 ${
                featured || wide ? 'max-w-md' : 'max-w-xs'
              }`}
            >
              <defs>
                <pattern
                  id={`grid-${project.id}`}
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect
                width="360"
                height="180"
                fill={`url(#grid-${project.id})`}
                className="text-ink"
              />
              <polyline
                points="24,140 92,102 158,118 228,64 286,78 336,36"
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="92" cy="102" r="4" fill="#8B5CF6" />
              <circle cx="228" cy="64" r="4" fill="#8B5CF6" />
              <circle
                cx="336"
                cy="36"
                r="5"
                fill="var(--bg-card)"
                stroke="#8B5CF6"
                strokeWidth="2.5"
              />
            </svg>
          </div>
        )}

        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-line-strong bg-card/90 px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-accent-text backdrop-blur-sm">
            {codeNumber} / {project.category}
          </span>
          {showFeaturedBadge ? (
            <span className="inline-flex items-center gap-1 rounded-lg border border-accent/40 bg-accent/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-accent-text backdrop-blur-sm">
              <Star className="h-3 w-3 fill-current" aria-hidden="true" />
              Featured
            </span>
          ) : null}
        </div>

        {project.screenshots.length > 0 ? (
          <div className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-lg border border-line-strong bg-card/90 px-2 py-1 font-mono text-[11px] text-ink backdrop-blur-sm">
            <Images className="h-3 w-3 text-accent-text" aria-hidden="true" />
            <span>{project.screenshots.length}</span>
          </div>
        ) : null}
      </button>

      {/* Content */}
      <div
        className={`relative z-10 flex min-w-0 flex-1 flex-col justify-between border-t border-line p-6 ${
          featured ? 'lg:border-l lg:border-t-0 lg:p-8' : ''
        }`}
      >
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="block w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <h3
              className={`font-display font-bold tracking-tight text-ink transition-colors group-hover:text-accent-text ${
                featured ? 'text-xl sm:text-2xl' : 'text-lg'
              }`}
            >
              {project.title}
            </h3>
          </button>

          {project.technologies.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-line bg-elevated px-2.5 py-1 font-mono text-[11px] text-ink-body"
                >
                  {tech}
                </span>
              ))}
            </div>
          ) : null}

          <p className="mt-4 max-w-[65ch] text-sm leading-relaxed text-muted">
            {project.description}
          </p>

          {keyFinding ? (
            <div className="mt-4 rounded-xl border border-line bg-elevated p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent-text">
                Key Finding
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink sm:text-sm">{keyFinding}</p>
            </div>
          ) : null}
        </div>

        {/* Footer links */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <div className="flex items-center gap-4">
            {project.github_url ? (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-ink-body transition-colors hover:text-accent-text"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-accent-text" />
                <span>GitHub</span>
              </a>
            ) : null}
            {project.live_url ? (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent-text transition-colors hover:underline"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Live</span>
              </a>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-accent-text transition-colors hover:underline"
          >
            <span>Details</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </SpotlightCard>
  );
}
