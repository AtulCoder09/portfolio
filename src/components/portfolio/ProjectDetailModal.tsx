import { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, ExternalLink, Layers, X } from 'lucide-react';
import { formatDisplayDate } from '../../lib/validation';
import type { Project } from '../../types/portfolio';
import { GitHubIcon } from '../ui/BrandIcons';

type ModalTab = 'overview' | 'problem' | 'approach' | 'results';

const TABS: { id: ModalTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'problem', label: 'Problem' },
  { id: 'approach', label: 'Approach' },
  { id: 'results', label: 'Results' },
];

interface ProjectDetailModalProps {
  project: Project | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<ModalTab>('overview');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const tabRefs = useRef<Record<ModalTab, HTMLButtonElement | null>>({
    overview: null,
    problem: null,
    approach: null,
    results: null,
  });
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const panelIdPrefix = useId();

  const gallery = project
    ? Array.from(
        new Set(
          [project.thumbnail_url, ...project.screenshots].filter((u): u is string => Boolean(u)),
        ),
      )
    : [];

  useEffect(() => {
    if (!project) return;

    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
      openerRef.current?.focus();
    };
  }, [project, onClose]);

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, currentIdx: number) {
    let nextIdx: number | null = null;
    if (event.key === 'ArrowRight') nextIdx = (currentIdx + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIdx = 0;
    else if (event.key === 'End') nextIdx = TABS.length - 1;

    if (nextIdx !== null) {
      event.preventDefault();
      const targetTab = TABS[nextIdx].id;
      setActiveTab(targetTab);
      tabRefs.current[targetTab]?.focus();
    }
  }

  const activeImage = gallery[activeIndex] ?? null;

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line-strong bg-card p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="absolute right-4 top-4 rounded-xl border border-line bg-elevated p-2 text-muted transition-colors hover:border-accent/60 hover:text-ink"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-12">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg border border-accent/35 bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent-text">
                  {project.category}
                </span>
                {project.completion_date ? (
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted">
                    <Calendar className="h-3.5 w-3.5 text-accent-text" aria-hidden="true" />
                    {formatDisplayDate(project.completion_date)}
                  </span>
                ) : null}
              </div>

              <h3
                id={titleId}
                className="mt-4 font-display text-2xl font-bold text-ink sm:text-3xl"
              >
                {project.title}
              </h3>
            </div>

            {/* Accessible Tab Bar */}
            <div
              role="tablist"
              aria-label="Project details sections"
              className="mt-6 flex flex-wrap gap-2 border-b border-line pb-4"
            >
              {TABS.map((tab, idx) => {
                const selected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[tab.id] = el;
                    }}
                    id={`${panelIdPrefix}-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`${panelIdPrefix}-panel-${tab.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`rounded-xl border px-4 py-2 font-mono text-xs font-medium transition-colors ${
                      selected
                        ? 'border-accent-btn bg-accent-btn text-white'
                        : 'border-line bg-elevated text-muted hover:border-accent/55 hover:text-ink'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab Panel */}
            <div className="mt-6 min-h-[12rem]">
              {activeTab === 'overview' ? (
                <div
                  id={`${panelIdPrefix}-panel-overview`}
                  role="tabpanel"
                  aria-labelledby={`${panelIdPrefix}-tab-overview`}
                  className="space-y-6"
                >
                  {activeImage ? (
                    <div>
                      <div className="relative aspect-video overflow-hidden rounded-xl border border-line bg-elevated">
                        <img
                          src={activeImage}
                          alt={`${project.title} screenshot ${activeIndex + 1}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                        />

                        {gallery.length > 1 ? (
                          <>
                            <button
                              type="button"
                              aria-label="Previous screenshot"
                              onClick={() =>
                                setActiveIndex(
                                  (prev) => (prev - 1 + gallery.length) % gallery.length,
                                )
                              }
                              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-xl border border-line-strong bg-card/90 p-2 text-ink transition hover:border-accent"
                            >
                              <ChevronLeft className="h-5 w-5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Next screenshot"
                              onClick={() =>
                                setActiveIndex((prev) => (prev + 1) % gallery.length)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-xl border border-line-strong bg-card/90 p-2 text-ink transition hover:border-accent"
                            >
                              <ChevronRight className="h-5 w-5" />
                            </button>
                          </>
                        ) : null}
                      </div>

                      {gallery.length > 1 ? (
                        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                          {gallery.map((url, idx) => (
                            <button
                              key={url}
                              type="button"
                              aria-label={`View screenshot ${idx + 1}`}
                              onClick={() => setActiveIndex(idx)}
                              className={`h-14 w-24 shrink-0 overflow-hidden rounded-lg border transition ${
                                idx === activeIndex
                                  ? 'border-accent'
                                  : 'border-line opacity-65 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={url}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  <p className="max-w-[65ch] whitespace-pre-line text-sm leading-relaxed text-ink-body sm:text-base">
                    {project.description}
                  </p>

                  {project.key_finding ? (
                    <div className="rounded-xl border border-line bg-elevated p-4">
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent-text">
                        Key Finding
                      </p>
                      <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-ink">
                        {project.key_finding}
                      </p>
                    </div>
                  ) : null}

                  {project.technologies.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-line bg-elevated px-3 py-1 font-mono text-xs text-ink-body"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}

              {activeTab === 'problem' ? (
                <div
                  id={`${panelIdPrefix}-panel-problem`}
                  role="tabpanel"
                  aria-labelledby={`${panelIdPrefix}-tab-problem`}
                  className="space-y-4"
                >
                  <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-accent-text">
                    Problem Statement
                  </h4>
                  <p className="max-w-[65ch] whitespace-pre-line text-sm leading-relaxed text-ink-body sm:text-base">
                    {project.description}
                  </p>
                </div>
              ) : null}

              {activeTab === 'approach' ? (
                <div
                  id={`${panelIdPrefix}-panel-approach`}
                  role="tabpanel"
                  aria-labelledby={`${panelIdPrefix}-tab-approach`}
                  className="space-y-6"
                >
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-accent-text">
                    <Layers className="h-4 w-4" aria-hidden="true" />
                    <span>Tools &amp; Structure</span>
                  </div>

                  <dl className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-line bg-elevated p-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        Category
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-ink">{project.category}</dd>
                    </div>
                    <div className="rounded-xl border border-line bg-elevated p-4">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        Completion Date
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-ink">
                        {project.completion_date
                          ? formatDisplayDate(project.completion_date)
                          : 'Not specified'}
                      </dd>
                    </div>
                  </dl>

                  {project.technologies.length > 0 ? (
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                        Technologies Used
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-lg border border-line bg-elevated px-3 py-1.5 font-mono text-xs text-ink"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {project.github_url ? (
                    <p className="max-w-[65ch] text-sm text-muted">
                      Explore the full implementation, queries, and project documentation in the{' '}
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-accent-text underline-offset-4 hover:underline"
                      >
                        GitHub repository
                      </a>
                      .
                    </p>
                  ) : null}
                </div>
              ) : null}

              {activeTab === 'results' ? (
                <div
                  id={`${panelIdPrefix}-panel-results`}
                  role="tabpanel"
                  aria-labelledby={`${panelIdPrefix}-tab-results`}
                  className="space-y-4"
                >
                  <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-accent-text">
                    Verified Results
                  </h4>
                  {project.key_finding ? (
                    <div className="rounded-xl border border-accent/30 bg-accent/10 p-6">
                      <p className="max-w-[65ch] whitespace-pre-line text-sm leading-relaxed text-ink sm:text-base">
                        {project.key_finding}
                      </p>
                    </div>
                  ) : (
                    <p className="max-w-[65ch] rounded-xl border border-line bg-elevated p-6 text-sm text-muted">
                      No separate results summary has been added for this project yet.
                    </p>
                  )}
                </div>
              ) : null}
            </div>

            {project.github_url || project.live_url ? (
              <div className="mt-8 flex flex-wrap gap-4 border-t border-line pt-6">
                {project.github_url ? (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-elevated px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
                  >
                    <GitHubIcon className="h-4 w-4 text-accent-text" />
                    <span>GitHub Repository</span>
                  </a>
                ) : null}
                {project.live_url ? (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-accent-btn px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-btn-hover"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Live Project</span>
                  </a>
                ) : null}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
