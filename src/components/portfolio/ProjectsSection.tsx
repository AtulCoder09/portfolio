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

export function ProjectsSection({ projects, loading, error }: ProjectsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Use published Supabase projects when available; silently fall back to the exact verified content if Supabase is unavailable or not yet seeded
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

  // Bento layout on large screens: first card is a full-width feature; if the last row
  // would be incomplete, the final card stretches to fill it.
  const showFeatured = selectedCategory === 'All' && !searchQuery.trim() && filteredProjects.length > 1;
  const gridRemainder = showFeatured ? (filteredProjects.length - 1) % 3 : 0;

  return (
    <section id="projects" className="border-t border-slate-800/80 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll>
          <SectionHeader
            index="01"
            eyebrow="Projects"
            title="Selected Analytics & Engineering Work"
            subtitle="End-to-end work across SQL warehousing, Power BI & Tableau dashboards, Python ETL pipelines, and IoT & AI builds."
          />

          {/* Search & Category Filter Bar */}
          {resolvedProjects.length > 0 && (
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => {
                  const active = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      onClick={() => setSelectedCategory(category)}
                      className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
                        active
                          ? 'bg-[#8B5CF6] text-white'
                          : 'border border-slate-800 bg-[#151515] text-slate-300 hover:border-slate-600 hover:text-white'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by title or tool..."
                  aria-label="Search projects"
                  className="w-full rounded-md border border-slate-800 bg-[#151515] py-2 pl-9 pr-3 text-sm text-[#F5F5F5] placeholder-slate-400 focus:border-[#8B5CF6] focus:outline-none"
                />
              </div>
            </div>
          )}

          {isSupabaseConfigured && loading ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="surface-card h-80 animate-pulse rounded-lg" />
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="surface-card rounded-lg p-8 text-center">
              <p className="text-sm text-slate-300">
                No projects match your current filter or search.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-3 font-mono text-xs font-semibold text-[#A78BFA] hover:text-white"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, idx) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={idx}
                  featured={
                    showFeatured &&
                    (idx === 0 || (idx === filteredProjects.length - 1 && gridRemainder === 1))
                  }
                  wide={
                    showFeatured &&
                    idx === filteredProjects.length - 1 &&
                    idx > 0 &&
                    gridRemainder === 2
                  }
                  onSelect={setSelectedProject}
                />
              ))}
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
