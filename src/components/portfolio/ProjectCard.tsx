import { motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Images } from 'lucide-react';
import type { Project } from '../../types/portfolio';
import { GitHubIcon } from '../ui/BrandIcons';

interface ProjectCardProps {
  project: Project;
  index: number;
  onSelect: (project: Project) => void;
}

export function ProjectCard({ project, index, onSelect }: ProjectCardProps) {
  const previewImage = project.thumbnail_url || project.screenshots[0] || null;
  const codeNumber = String(index + 1).padStart(2, '0');
  const keyFinding = project.key_finding?.trim() || null;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="surface-card group flex min-w-0 flex-col overflow-hidden rounded-lg transition-[border-color,box-shadow] duration-300 hover:border-[#2F6BFF]/55 hover:shadow-[0_14px_32px_-12px_rgba(47,107,255,0.28)]"
    >
      {/* Image or Clean Placeholder */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        className="relative aspect-[16/9] w-full overflow-hidden bg-[#07090F] text-left focus:outline-none focus:ring-2 focus:ring-[#2F6BFF]"
      >
        {previewImage ? (
          <img
            src={previewImage}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-[#07090F] p-6 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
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
                    stroke="rgba(148,163,184,0.08)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="360" height="180" fill={`url(#grid-${project.id})`} />
              <polyline
                points="24,140 92,102 158,118 228,64 286,78 336,36"
                fill="none"
                stroke="#2F6BFF"
                strokeWidth="2"
              />
              <circle cx="92" cy="102" r="3.5" fill="#22D3EE" />
              <circle cx="228" cy="64" r="3.5" fill="#22D3EE" />
              <circle cx="336" cy="36" r="4.5" fill="#F6F4EF" stroke="#2F6BFF" strokeWidth="2" />
            </svg>
          </div>
        )}

        <div className="absolute left-3 top-3">
          <span className="rounded border border-slate-700 bg-[#07090F]/90 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-[#22D3EE]">
            {codeNumber} / {project.category}
          </span>
        </div>

        {project.screenshots.length > 0 && (
          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded border border-slate-700 bg-[#07090F]/90 px-2 py-0.5 font-mono text-[11px] text-slate-200">
            <Images className="h-3 w-3 text-[#22D3EE]" />
            <span>{project.screenshots.length}</span>
          </div>
        )}
      </button>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between border-t border-slate-800/90 p-5">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onSelect(project)}
            className="block w-full text-left"
          >
            <h3 className="text-lg font-bold tracking-tight text-[#F6F4EF] transition-colors group-hover:text-[#22D3EE]">
              {project.title}
            </h3>
          </button>

          {/* Tools */}
          {project.technologies.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-slate-800 bg-[#07090F] px-2 py-0.5 font-mono text-[11px] text-slate-200"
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
            <div className="mt-3.5 rounded-md border border-slate-800 bg-[#07090F] p-3">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#22D3EE]">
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
                className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-200 transition-colors hover:text-[#22D3EE]"
              >
                <GitHubIcon className="h-3.5 w-3.5 text-[#2F6BFF]" />
                GitHub
              </a>
            )}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-[#22D3EE] transition-colors hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Live
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#22D3EE] transition-colors hover:text-white"
          >
            Details
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
