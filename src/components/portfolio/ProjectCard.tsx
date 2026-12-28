import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Images } from 'lucide-react';
import type { Project } from '../../types/portfolio';
import { GitHubIcon } from '../ui/BrandIcons';

interface ProjectCardProps {
  project: Project;
  index: number;
  featured?: boolean;
  wide?: boolean;
  onSelect: (project: Project) => void;
}

export function ProjectCard({ project, index, featured = false, wide = false, onSelect }: ProjectCardProps) {
  const previewImage = project.thumbnail_url || project.screenshots[0] || null;
  const codeNumber = String(index + 1).padStart(2, '0');
  const keyFinding = project.key_finding?.trim() || null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.35, delay: Math.min(index, 5) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={`surface-card group flex min-w-0 flex-col overflow-hidden rounded-2xl ${
        featured ? 'lg:col-span-3 lg:flex-row' : wide ? 'lg:col-span-2' : ''
      }`}
    >
      {/* Image or Clean Placeholder */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        className={`relative aspect-[16/9] w-full overflow-hidden bg-[#0A0A0A] text-left focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] ${
          featured
            ? 'lg:aspect-auto lg:min-h-[22rem] lg:w-1/2 lg:shrink-0'
            : wide
              ? 'lg:aspect-[21/9]'
              : ''
        }`}
      >
        {previewImage ? (
          <img
            src={previewImage}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-[#0A0A0A] p-6 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
            <svg
              viewBox="0 0 360 180"
              aria-hidden="true"
              className="h-full w-full max-w-xs opacity-75"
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
                    stroke="rgba(255, 255, 255,0.08)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="360" height="180" fill={`url(#grid-${project.id})`} />
              <polyline
                points="24,140 92,102 158,118 228,64 286,78 336,36"
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="2"
              />
              <circle cx="92" cy="102" r="3.5" fill="#A78BFA" />
              <circle cx="228" cy="64" r="3.5" fill="#A78BFA" />
              <circle cx="336" cy="36" r="4.5" fill="#F5F5F5" stroke="#8B5CF6" strokeWidth="2" />
            </svg>
          </div>
        )}

        <div className="absolute left-3 top-3">
          <span className="rounded border border-slate-700 bg-[#0A0A0A]/90 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#A78BFA]">
            {codeNumber} / {project.category}
          </span>
        </div>

        {project.screenshots.length > 0 && (
          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded border border-slate-700 bg-[#0A0A0A]/90 px-2 py-0.5 font-mono text-[11px] text-slate-200">
            <Images className="h-3 w-3 text-[#A78BFA]" />
            <span>{project.screenshots.length}</span>
          </div>
        )}
      </button>

      {/* Content */}
      <div
        className={`flex min-w-0 flex-1 flex-col justify-between border-t border-slate-800/90 p-5 ${
          featured ? 'lg:border-l lg:border-t-0 lg:p-8' : ''
        }`}
      >
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="block w-full text-left"
          >
            <h3
              className={`font-bold tracking-tight text-[#F5F5F5] transition-colors group-hover:text-[#A78BFA] ${
                featured ? 'text-2xl' : 'text-lg'
              }`}
            >
              {project.title}
            </h3>
          </button>

          {/* Tools */}
          {project.technologies.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-slate-800 bg-[#0A0A0A] px-2 py-0.5 font-mono text-[11px] text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {/* Summary */}
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{project.description}</p>

          {/* Key Finding */}
          {keyFinding && (
            <div className="mt-3.5 rounded-md border border-slate-800 bg-[#0A0A0A] p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#A78BFA]">
                Key Finding
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">{keyFinding}</p>
            </div>
          )}
        </div>

        {/* Links */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3.5">
          <div className="flex items-center gap-4">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-200 transition-colors hover:text-[#A78BFA]"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-[#8B5CF6]" />
                GitHub
              </a>
            )}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A78BFA] transition-colors hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#A78BFA] transition-colors hover:text-white"
          >
            Details
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
