import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { FALLBACK_PROJECTS } from '../../config/profile';
import { isSupabaseConfigured } from '../../lib/supabase';
import type { Project } from '../../types/portfolio';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';
import { ProjectCard } from './ProjectCard';
import { ProjectDetailModal } from './ProjectDetailModal';

interface ProjectsSectionProps {
  projects: Project[];
  loading: boolean;
  error: string | null;
}

function ProjectCardSkeleton({ featured = false }: { featured?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`bento-card flex min-w-0 flex-col overflow-hidden ${
        featured ? 'lg:col-span-3 lg:flex-row' : ''
      }`}
    >
      <div
        className={`skeleton-shimmer w-full ${
          featured ? 'aspect-[16/9] lg:aspect-auto lg:min-h-[20rem] lg:w-1/2 lg:shrink-0' : 'aspect-[16/9]'
        }`}
      />
      <div
        className={`flex flex-1 flex-col justify-between gap-4 border-t border-line p-6 ${
          featured ? 'lg:border-l lg:border-t-0 lg:p-8' : ''
        }`}
      >
        <div className="space-y-4">
          <div className="skeleton-shimmer h-5 w-28 rounded-lg" />
          <div className={`skeleton-shimmer rounded-lg ${featured ? 'h-8 w-4/5' : 'h-6 w-3/4'}`} />
          <div className="flex flex-wrap gap-2">
            <div className="skeleton-shimmer h-6 w-16 rounded-lg" />
            <div className="skeleton-shimmer h-6 w-20 rounded-lg" />
            <div className="skeleton-shimmer h-6 w-14 rounded-lg" />
          </div>
          <div className="space-y-2">
            <div className="skeleton-shimmer h-4 w-full rounded" />
            <div className="skeleton-shimmer h-4 w-5/6 rounded" />
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-line pt-4">
          <div className="skeleton-shimmer h-4 w-20 rounded" />
          <div className="skeleton-shimmer h-4 w-16 rounded" />
        </div>
      </div>
    </div>
  );
}

export function ProjectsSection({ projects, loading, error }: ProjectsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Use published Supabase projects when available; fall back to verified content otherwise
  const resolvedProjects =
    isSupabaseConfigured && !error && projects.length > 0 ? projects : FALLBACK_PROJECTS;

  const categories = useMemo(() => {
    const unique = Array.from(new Set(resolvedProjects.map((p) => p.category))).sort();
    return ['All', ...unique];
  }, [resolvedProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return resolvedProjects.filter((project) => {
      const matchesCategory =
        selectedCategory === 'All' || project.category === selectedCategory;
      const matchesSearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        (project.key_finding ?? '').toLowerCase().includes(q) ||
        project.technologies.some((tech) => tech.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [resolvedProjects, searchQuery, selectedCategory]);

  // Bento grid: first card is full-width featured; stretch final card if last row is incomplete
  const showFeatured =
    selectedCategory === 'All' && !searchQuery.trim() && filteredProjects.length > 1;
  const gridRemainder = showFeatured ? (filteredProjects.length - 1) % 3 : 0;

  return (
    <section id="projects" className="border-t border-line py-16 sm:py-24">
      <div className="container-luxury">
        <RevealOnScroll>
          <SectionHeader
            index="01"
            eyebrow="Projects"
            title="Selected Analytics & Engineering Work"
            subtitle="End-to-end work across SQL warehousing, Power BI & Tableau dashboards, Python ETL pipelines, and IoT & AI builds."
          />

          {/* Filter & Search Bar */}
          {resolvedProjects.length > 0 ? (
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
                {categories.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-xl border px-3.5 py-2 font-mono text-xs font-medium transition-colors duration-200 ${
                        active
                          ? 'border-accent-btn bg-accent-btn text-white shadow-[0_8px_20px_-10px_rgba(124,58,237,0.65)]'
                          : 'border-line bg-card text-muted hover:border-accent/55 hover:text-ink'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-64">
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by title or tool..."
                  aria-label="Search projects"
                  className="w-full rounded-xl border border-line bg-card py-2 pl-9 pr-3 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                />
              </div>
            </div>
          ) : null}

          {isSupabaseConfigured && loading ? (
            <div aria-busy="true" className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <span className="sr-only">Loading projects...</span>
              <ProjectCardSkeleton featured />
              <ProjectCardSkeleton />
              <ProjectCardSkeleton />
              <ProjectCardSkeleton />
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="bento-card p-8 text-center">
              <p className="text-sm text-muted">
                No projects match your current filter or search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 font-mono text-xs font-semibold text-accent-text hover:underline"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, idx) => {
                const isFeaturedLead = showFeatured && idx === 0;
                const stretchFull =
                  showFeatured &&
                  (idx === 0 || (idx === filteredProjects.length - 1 && gridRemainder === 1));
                const stretchWide =
                  showFeatured &&
                  idx === filteredProjects.length - 1 &&
                  idx > 0 &&
                  gridRemainder === 2;

                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={idx}
                    featured={stretchFull}
                    showFeaturedBadge={isFeaturedLead}
                    wide={stretchWide}
                    onSelect={setSelectedProject}
                  />
                );
              })}
            </div>
          )}
        </RevealOnScroll>
      </div>

      <ProjectDetailModal
        key={selectedProject?.id ?? 'closed'}
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
