import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
  Layers,
  LogOut,
  Mail,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCog,
} from 'lucide-react';
import { RESUME_PROJECTS_SEED } from '../../config/profile';
import { useAuth } from '../../context/useAuth';
import {
  useEducationList,
  useExperiences,
  useSkillCategories,
} from '../../hooks/usePortfolioSections';
import { useProjects } from '../../hooks/useProjects';
import { useSiteProfile } from '../../hooks/useSiteProfile';
import { supabase } from '../../lib/supabase';
import { formatDisplayDate } from '../../lib/validation';
import type { ContactMessage, Project, ProjectFormInput } from '../../types/portfolio';
import { GitHubIcon } from '../ui/BrandIcons';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { EducationManagerPanel } from './EducationManagerPanel';
import { ExperienceManagerPanel } from './ExperienceManagerPanel';
import { MessagesPanel } from './MessagesPanel';
import { ProfileEditorPanel } from './ProfileEditorPanel';
import { ProjectFormModal } from './ProjectFormModal';
import { SkillsManagerPanel } from './SkillsManagerPanel';

type AdminTab = 'projects' | 'skills' | 'experience' | 'education' | 'profile' | 'messages';

export function AdminDashboard() {
  const { user, signOut } = useAuth();
  const {
    projects,
    loading,
    error,
    refetch,
    uploadMediaFile,
    createProject,
    updateProject,
    toggleProjectStatus,
    reorderProject,
    deleteProject,
  } = useProjects({ mode: 'admin', enabled: true });

  const skillCategories = useSkillCategories('admin');
  const experiences = useExperiences('admin');
  const educationList = useEducationList('admin');
  const { profile, profileStatus, saveProfile } = useSiteProfile('admin');

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [importingSeed, setImportingSeed] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3500);
  }, []);

  const fetchMessages = useCallback(async () => {
    if (!supabase) return;
    setMessagesLoading(true);
    setMessagesError(null);
    const { data, error: msgError } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (msgError) {
      setMessagesError(msgError.message);
      setMessagesLoading(false);
      return;
    }

    setMessages((data ?? []) as ContactMessage[]);
    setMessagesLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadInitialMessages() {
      if (!supabase) {
        if (active) setMessagesLoading(false);
        return;
      }
      const { data, error: msgError } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });

      if (!active) return;
      if (msgError) {
        setMessagesError(msgError.message);
      } else {
        setMessages((data ?? []) as ContactMessage[]);
      }
      setMessagesLoading(false);
    }
    loadInitialMessages();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category))).sort();
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || project.category === categoryFilter;
      const matchesSearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q));
      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [projects, searchQuery, statusFilter, categoryFilter]);

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.status === 'published').length;
    const drafts = projects.length - published;
    const unreadMessages = messages.filter((m) => !m.is_read).length;
    return { total: projects.length, published, drafts, unreadMessages };
  }, [projects, messages]);

  async function handleSaveProject(input: ProjectFormInput, editingId?: string) {
    if (editingId) {
      await updateProject(editingId, input);
      showToast('Project updated successfully.');
    } else {
      await createProject(input);
      showToast(
        input.status === 'published'
          ? 'Project created and published.'
          : 'Project saved as draft.',
      );
    }
  }

  async function handleToggleStatus(project: Project) {
    setTogglingId(project.id);
    try {
      const updated = await toggleProjectStatus(project);
      showToast(
        updated.status === 'published'
          ? `"${updated.title}" is now published.`
          : `"${updated.title}" moved to drafts.`,
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed.');
    } finally {
      setTogglingId(null);
    }
  }

  async function handleReorderProject(id: string, direction: 'up' | 'down') {
    try {
      await reorderProject(id, direction);
      showToast('Project display order updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not reorder project.');
    }
  }

  async function handleConfirmDelete() {
    if (!projectToDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteProject(projectToDelete);
      showToast(`Deleted "${projectToDelete.title}".`);
      setProjectToDelete(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  }

  async function handleImportResumeProjects() {
    setImportingSeed(true);
    try {
      for (const [idx, seed] of RESUME_PROJECTS_SEED.entries()) {
        await createProject({ ...seed, sort_order: idx });
      }
      showToast('Imported your 3 resume projects into Supabase!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to import resume projects.');
    } finally {
      setImportingSeed(false);
    }
  }

  async function handleToggleMessageRead(msg: ContactMessage) {
    if (!supabase) return;
    const { error: updateError } = await supabase
      .from('contact_messages')
      .update({ is_read: !msg.is_read })
      .eq('id', msg.id);

    if (!updateError) {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: !msg.is_read } : m)),
      );
    }
  }

  async function handleDeleteMessage(id: string) {
    if (!supabase) return;
    const { error: deleteErr } = await supabase.from('contact_messages').delete().eq('id', id);

    if (!deleteErr) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast('Message deleted.');
    }
  }

  const canReorderProjects =
    statusFilter === 'all' && categoryFilter === 'All' && !searchQuery.trim();

  return (
    <div className="bg-editorial-grid min-h-screen pb-16 text-[#F5F5F5]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0A0A0A]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-800 bg-[#111111] text-[#8B5CF6]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#F5F5F5]">Portfolio Admin Dashboard</h1>
              <p className="font-mono text-[11px] text-slate-400">
                Signed in as {user?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#8B5CF6] hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5 text-violet-400" />
              Public Portfolio
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        {toast && (
          <div className="mb-6 flex items-center gap-2.5 rounded-md border border-emerald-500/35 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="surface-card rounded-lg p-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Total Projects
            </p>
            <p className="mt-2 text-3xl font-bold text-[#F5F5F5]">{stats.total}</p>
          </div>
          <div className="surface-card rounded-lg p-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
              Published
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-300">{stats.published}</p>
          </div>
          <div className="surface-card rounded-lg p-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300/80">
              Drafts
            </p>
            <p className="mt-2 text-3xl font-bold text-amber-300">{stats.drafts}</p>
          </div>
          <div className="surface-card rounded-lg p-5">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-violet-300/80">
              Unread Messages
            </p>
            <p className="mt-2 text-3xl font-bold text-violet-300">{stats.unreadMessages}</p>
          </div>
        </div>

        {/* Navigation Tabs + Add Project CTA */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1.5 rounded-lg border border-slate-800 bg-[#111111] p-1">
            {(
              [
                { id: 'projects', label: `Projects (${projects.length})`, icon: FolderGit2 },
                { id: 'skills', label: `Skills (${skillCategories.items.length})`, icon: Code2 },
                {
                  id: 'experience',
                  label: `Experience (${experiences.items.length})`,
                  icon: Briefcase,
                },
                {
                  id: 'education',
                  label: `Education (${educationList.items.length})`,
                  icon: GraduationCap,
                },
                { id: 'profile', label: 'About & Media', icon: UserCog },
                { id: 'messages', label: 'Inbox', icon: Mail },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#8B5CF6] text-white'
                      : 'text-slate-300 hover:bg-[#1B1B1B] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {tab.id === 'messages' && stats.unreadMessages > 0 && (
                    <span className="rounded-full bg-violet-400/20 px-1.5 py-0.5 font-mono text-[10px] text-violet-200">
                      {stats.unreadMessages}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {activeTab === 'projects' && (
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#7C3AED]"
            >
              <Plus className="h-4 w-4" />
              Add New Project
            </button>
          )}
        </div>

        <div className="mt-6">
          {activeTab === 'skills' && (
            <SkillsManagerPanel
              items={skillCategories.items}
              loading={skillCategories.loading}
              error={skillCategories.error}
              onCreate={skillCategories.createItem}
              onUpdate={skillCategories.updateItem}
              onDelete={skillCategories.deleteItem}
              onReorder={skillCategories.reorderItem}
              onToggleStatus={skillCategories.toggleStatus}
              onToast={showToast}
            />
          )}

          {activeTab === 'experience' && (
            <ExperienceManagerPanel
              items={experiences.items}
              loading={experiences.loading}
              error={experiences.error}
              onCreate={experiences.createItem}
              onUpdate={experiences.updateItem}
              onDelete={experiences.deleteItem}
              onReorder={experiences.reorderItem}
              onToggleStatus={experiences.toggleStatus}
              onToast={showToast}
            />
          )}

          {activeTab === 'education' && (
            <EducationManagerPanel
              items={educationList.items}
              loading={educationList.loading}
              error={educationList.error}
              onCreate={educationList.createItem}
              onUpdate={educationList.updateItem}
              onDelete={educationList.deleteItem}
              onReorder={educationList.reorderItem}
              onToggleStatus={educationList.toggleStatus}
              onToast={showToast}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileEditorPanel
              key={profile.email + profile.roleTitle + profileStatus}
              profile={profile}
              profileStatus={profileStatus}
              onSave={async (updated, status) => {
                await saveProfile(updated, status);
                showToast('About text, portraits, and resume saved.');
              }}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesPanel
              messages={messages}
              loading={messagesLoading}
              error={messagesError}
              onRefresh={fetchMessages}
              onToggleRead={handleToggleMessageRead}
              onDelete={handleDeleteMessage}
            />
          )}

          {activeTab === 'projects' && (
            <div className="space-y-5">
              {/* Search & Filter Controls */}
              <div className="surface-card flex flex-col gap-4 rounded-lg p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search projects by title, description, or technology..."
                    className="w-full rounded-md border border-slate-800 bg-[#0A0A0A] py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as 'all' | 'published' | 'draft')
                    }
                    className="rounded-md border border-slate-800 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
                  >
                    <option value="all">All Statuses</option>
                    <option value="published">Published Only</option>
                    <option value="draft">Drafts Only</option>
                  </select>

                  <select
                    aria-label="Filter by category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-md border border-slate-800 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'All' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Projects Management Table */}
              <div className="surface-card overflow-hidden rounded-lg">
                {loading ? (
                  <div className="p-12 text-center text-sm text-slate-400">
                    Loading projects from Supabase...
                  </div>
                ) : error ? (
                  <div className="p-8 text-center">
                    <p className="text-sm text-rose-300">{error}</p>
                    <button
                      type="button"
                      onClick={refetch}
                      className="mt-4 rounded-md bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Retry
                    </button>
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="p-12 text-center">
                    <FolderGit2 className="mx-auto h-10 w-10 text-slate-500" />
                    <h3 className="mt-3 text-base font-semibold text-white">
                      {projects.length === 0
                        ? 'No projects added yet'
                        : 'No projects match your current filters'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {projects.length === 0
                        ? 'Click "Add New Project" or import your 3 resume projects into Supabase.'
                        : 'Try clearing the search bar or changing the status/category filters.'}
                    </p>
                    {projects.length === 0 && (
                      <button
                        type="button"
                        disabled={importingSeed}
                        onClick={handleImportResumeProjects}
                        className="mt-5 inline-flex items-center gap-2 rounded-md border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-5 py-2.5 text-xs font-semibold text-violet-200 transition hover:bg-[#8B5CF6]/25 disabled:opacity-60"
                      >
                        <Sparkles className="h-4 w-4 text-violet-300" />
                        {importingSeed ? 'Importing...' : 'Import 3 Resume Projects to Supabase'}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                      <thead className="border-b border-slate-800 bg-[#0A0A0A] font-mono text-[11px] uppercase tracking-wider text-slate-400">
                        <tr>
                          <th className="px-4 py-4">Order</th>
                          <th className="px-4 py-4">Project</th>
                          <th className="px-4 py-4">Category</th>
                          <th className="px-4 py-4">Technologies</th>
                          <th className="px-4 py-4">Completed</th>
                          <th className="px-4 py-4">Status</th>
                          <th className="px-4 py-4">Links</th>
                          <th className="px-5 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {filteredProjects.map((project, idx) => (
                          <tr key={project.id} className="transition-colors hover:bg-[#1B1B1B]">
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={!canReorderProjects || idx === 0}
                                  onClick={() => handleReorderProject(project.id, 'up')}
                                  aria-label={`Move ${project.title} up`}
                                  title={
                                    canReorderProjects
                                      ? 'Move up'
                                      : 'Clear search/filters to reorder'
                                  }
                                  className="rounded border border-slate-800 bg-[#0A0A0A] p-1 text-slate-300 hover:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                  <ArrowUp className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    !canReorderProjects || idx === filteredProjects.length - 1
                                  }
                                  onClick={() => handleReorderProject(project.id, 'down')}
                                  aria-label={`Move ${project.title} down`}
                                  title={
                                    canReorderProjects
                                      ? 'Move down'
                                      : 'Clear search/filters to reorder'
                                  }
                                  className="rounded border border-slate-800 bg-[#0A0A0A] p-1 text-slate-300 hover:border-[#8B5CF6] disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3.5">
                                {project.thumbnail_url ? (
                                  <img
                                    src={project.thumbnail_url}
                                    alt={project.title}
                                    className="h-12 w-20 shrink-0 rounded border border-slate-800 object-cover"
                                  />
                                ) : (
                                  <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded border border-slate-800 bg-[#0A0A0A] text-slate-600">
                                    <FolderGit2 className="h-5 w-5" />
                                  </div>
                                )}
                                <div className="min-w-0 max-w-xs">
                                  <p className="truncate font-semibold text-[#F5F5F5]">
                                    {project.title}
                                  </p>
                                  <p className="truncate text-xs text-slate-400">
                                    {project.description}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <span className="rounded border border-slate-800 bg-[#0A0A0A] px-2.5 py-1 font-mono text-xs text-violet-300">
                                {project.category}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex max-w-[180px] flex-wrap gap-1">
                                {project.technologies.slice(0, 3).map((tech) => (
                                  <span
                                    key={tech}
                                    className="rounded border border-slate-800 bg-[#0A0A0A] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                                  >
                                    {tech}
                                  </span>
                                ))}
                                {project.technologies.length > 3 && (
                                  <span className="text-[11px] text-slate-400">
                                    +{project.technologies.length - 3}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-slate-300">
                              {formatDisplayDate(project.completion_date)}
                            </td>

                            <td className="px-4 py-4">
                              <button
                                type="button"
                                disabled={togglingId === project.id}
                                onClick={() => handleToggleStatus(project)}
                                title="Click to toggle Published / Draft"
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                                  project.status === 'published'
                                    ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                                    : 'border-amber-500/35 bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                                }`}
                              >
                                {project.status === 'published' ? (
                                  <Eye className="h-3.5 w-3.5" />
                                ) : (
                                  <EyeOff className="h-3.5 w-3.5" />
                                )}
                                <span className="capitalize">{project.status}</span>
                              </button>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                {project.github_url && (
                                  <a
                                    href={project.github_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="GitHub repository"
                                    className="rounded border border-slate-800 bg-[#0A0A0A] p-1.5 text-slate-300 hover:border-[#8B5CF6] hover:text-white"
                                  >
                                    <GitHubIcon className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                {project.live_url && (
                                  <a
                                    href={project.live_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="Live URL"
                                    className="rounded border border-slate-800 bg-[#0A0A0A] p-1.5 text-violet-300 hover:border-[#8B5CF6] hover:text-white"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                )}
                                {!project.github_url && !project.live_url && (
                                  <span className="text-xs text-slate-500">—</span>
                                )}
                              </div>
                            </td>

                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProject(project);
                                    setFormOpen(true);
                                  }}
                                  aria-label={`Edit ${project.title}`}
                                  className="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0A0A0A] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#8B5CF6] hover:text-white"
                                >
                                  <Pencil className="h-3.5 w-3.5 text-[#8B5CF6]" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDeleteError(null);
                                    setProjectToDelete(project);
                                  }}
                                  aria-label={`Delete ${project.title}`}
                                  className="inline-flex items-center gap-1 rounded border border-rose-500/25 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <ProjectFormModal
        key={editingProject?.id ?? (formOpen ? 'new' : 'closed')}
        open={formOpen}
        editingProject={editingProject}
        onClose={() => {
          setFormOpen(false);
          setEditingProject(null);
        }}
        onSave={handleSaveProject}
        uploadMediaFile={uploadMediaFile}
      />

      <DeleteConfirmModal
        project={projectToDelete}
        deleting={deleting}
        error={deleteError}
        onCancel={() => {
          if (!deleting) setProjectToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
