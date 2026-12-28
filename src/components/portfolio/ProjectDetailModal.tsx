import { useEffect, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { formatDisplayDate } from '../../lib/validation';
import type { Project } from '../../types/portfolio';
import { GitHubIcon } from '../ui/BrandIcons';

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const gallery = project
    ? Array.from(
        new Set(
          [project.thumbnail_url, ...project.screenshots].filter((u): u is string => Boolean(u)),
        ),
      )
    : [];

  useEffect(() => {
    if (!project) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  const activeImage = gallery[activeIndex] ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className="surface-card-elevated relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute right-4 top-4 rounded-md border border-slate-800 bg-[#0A0A0A] p-2 text-slate-300 transition-colors hover:border-[#8B5CF6] hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="pr-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded border border-slate-700 bg-[#0A0A0A] px-2.5 py-1 font-mono text-xs text-violet-300">
              {project.category}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-[#8B5CF6]" />
              {formatDisplayDate(project.completion_date)}
            </span>
          </div>

          <h3 className="mt-3 text-2xl font-bold text-[#F5F5F5] sm:text-3xl">{project.title}</h3>
        </div>

        {activeImage && (
          <div className="mt-6">
            <div className="relative aspect-video overflow-hidden rounded-md border border-slate-800 bg-[#0A0A0A]">
              <img
                src={activeImage}
                alt={`${project.title} screenshot ${activeIndex + 1}`}
                className="h-full w-full object-cover"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous screenshot"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-md border border-slate-700 bg-[#0A0A0A]/85 p-2 text-white transition hover:border-[#8B5CF6]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next screenshot"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % gallery.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-slate-700 bg-[#0A0A0A]/85 p-2 text-white transition hover:border-[#8B5CF6]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {gallery.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`h-14 w-24 shrink-0 overflow-hidden rounded border transition ${
                      idx === activeIndex
                        ? 'border-[#8B5CF6]'
                        : 'border-slate-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-6">
          <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-slate-300">
            Summary
          </h4>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-200 sm:text-base">
            {project.description}
          </p>
        </div>

        {project.key_finding && (
          <div className="mt-5 rounded-md border border-slate-800 bg-[#0A0A0A] p-4">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A78BFA]">
              Key Finding
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
              {project.key_finding}
            </p>
          </div>
        )}

        {project.technologies.length > 0 && (
          <div className="mt-6">
            <h4 className="font-mono text-xs uppercase tracking-[0.16em] text-slate-400">
              Technologies Used
            </h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded border border-slate-800 bg-[#0A0A0A] px-3 py-1 font-mono text-xs text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        )}

        {(project.github_url || project.live_url) && (
          <div className="mt-7 flex flex-wrap gap-3 border-t border-slate-800 pt-5">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-[#0A0A0A] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#8B5CF6]"
              >
                <GitHubIcon className="h-4 w-4 text-[#8B5CF6]" />
                GitHub Repository
              </a>
            )}
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED]"
              >
                <ExternalLink className="h-4 w-4" />
                Live Project
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
