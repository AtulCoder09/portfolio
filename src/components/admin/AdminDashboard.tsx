import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Code2,
  ExternalLink,
  Eye,
  EyeOff,
  FolderGit2,
  GraduationCap,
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
import { ThemeToggle } from '../ui/ThemeToggle';
import { Toast, type ToastMessage } from '../ui/Toast';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { EducationManagerPanel } from './EducationManagerPanel';
import { ExperienceManagerPanel } from './ExperienceManagerPanel';
import { MessagesPanel } from './MessagesPanel';
import { ProfileEditorPanel } from './ProfileEditorPanel';
import { ProjectFormModal } from './ProjectFormModal';
import { SkillsManagerPanel } from './SkillsManagerPanel';

type AdminTab = 'projects' | 'skills' | 'experience' | 'education' | 'profile' | 'messages';

interface PendingDelete {
  title: string;
  itemName: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}

interface AdminDashboardProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function AdminDashboard({ isDark, onToggleTheme }: AdminDashboardProps) {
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
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [importingSeed, setImportingSeed] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState<string | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), message, tone });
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
      showToast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    } finally {
      setTogglingId(null);
    }
  }

  async function handleReorderProject(id: string, direction: 'up' | 'down') {
    try {
      await reorderProject(id, direction);
      showToast('Project display order updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not reorder project.', 'error');
    }
  }

  function requestDelete(config: PendingDelete) {
    setDeleteError(null);
    setPendingDelete(config);
  }

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await pendingDelete.onConfirm();
      setPendingDelete(null);
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Delete operation failed.');
    } finally {
      setDeleting(false);
    }
  }

  async function handleImportSeedProjects() {
    setImportingSeed(true);
    try {
      for (const [idx, seed] of RESUME_PROJECTS_SEED.entries()) {
        await createProject({ ...seed, sort_order: idx });
      }
      showToast(`Imported ${RESUME_PROJECTS_SEED.length} portfolio projects into Supabase.`);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to import starter projects.',
        'error',
      );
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

    if (updateError) {
      showToast(updateError.message || 'Could not update message status.', 'error');
      return;
    }

    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, is_read: !msg.is_read } : m)),
    );
  }

  async function handleDeleteMessage(msg: ContactMessage) {
    requestDelete({
      title: 'Delete Message',
      itemName: msg.subject,
      description: `This permanently deletes the message from ${msg.name}.`,
      confirmLabel: 'Delete Message',
      onConfirm: async () => {
        if (!supabase) throw new Error('Supabase is not configured.');
        const { error: deleteErr } = await supabase
          .from('contact_messages')
          .delete()
          .eq('id', msg.id);
        if (deleteErr) throw new Error(deleteErr.message);
        setMessages((prev) => prev.filter((m) => m.id !== msg.id));
        showToast('Message deleted.');
      },
    });
  }

  const canReorderProjects =
    statusFilter === 'all' && categoryFilter === 'All' && !searchQuery.trim();

  const tabs = [
    { id: 'projects' as const, label: `Projects (${projects.length})`, icon: FolderGit2 },
    { id: 'skills' as const, label: `Skills (${skillCategories.items.length})`, icon: Code2 },
    {
      id: 'experience' as const,
      label: `Experience (${experiences.items.length})`,
      icon: Briefcase,
    },
    {
      id: 'education' as const,
      label: `Education (${educationList.items.length})`,
      icon: GraduationCap,
    },
    { id: 'profile' as const, label: 'About & Media', icon: UserCog },
    { id: 'messages' as const, label: 'Inbox', icon: Mail },
  ];

  return (
    <div className="bg-editorial-grid relative min-h-screen pb-16 text-ink-body">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[360px] bg-[radial-gradient(ellipse_70%_58%_at_50%_-10%,var(--radial-glow),transparent_72%)]"
      />

      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-[var(--bg-nav)] backdrop-blur-xl">
        <div className="container-luxury flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              width={40}
              height={40}
              decoding="async"
              className="h-10 w-10 shrink-0 rounded-full border border-accent/45 bg-elevated object-cover object-top"
            />
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold text-ink">
                Portfolio Admin
              </h1>
              <p className="truncate font-mono text-[11px] text-muted">
                Signed in as {user?.email}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-card px-3.5 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
            >
              <ExternalLink className="h-3.5 w-3.5 text-accent-text" />
              <span className="hidden sm:inline">Public Portfolio</span>
              <span className="sm:hidden">Site</span>
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-500/20 dark:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container-luxury relative z-10 pt-8">
        {/* Stats Bento Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="bento-card p-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              Total Projects
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-ink">{stats.total}</p>
          </div>
          <div className="bento-card p-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-300">
              Published
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-emerald-700 dark:text-emerald-300">
              {stats.published}
            </p>
          </div>
          <div className="bento-card p-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-700 dark:text-amber-300">
              Drafts
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-amber-700 dark:text-amber-300">
              {stats.drafts}
            </p>
          </div>
          <div className="bento-card p-6">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-text">
              Unread Messages
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-accent-text">
              {stats.unreadMessages}
            </p>
          </div>
        </div>

        {/* Tab Navigation + Add Project CTA */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Admin sections"
            className="flex max-w-full flex-wrap gap-1 rounded-2xl border border-line bg-card p-1"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-accent-btn text-white'
                      : 'text-muted hover:bg-elevated hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                  {tab.id === 'messages' && stats.unreadMessages > 0 ? (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-accent/15 text-accent-text'
                      }`}
                    >
                      {stats.unreadMessages}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {activeTab === 'projects' ? (
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-accent-btn px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-btn-hover"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Project</span>
            </button>
          ) : null}
        </div>

        <div className="mt-6">
          {activeTab === 'skills' ? (
            <SkillsManagerPanel
              items={skillCategories.items}
              loading={skillCategories.loading}
              error={skillCategories.error}
              onCreate={skillCategories.createItem}
              onUpdate={skillCategories.updateItem}
              onRequestDelete={(item) =>
                requestDelete({
                  title: 'Delete Skill Category',
                  itemName: item.title,
                  description: 'This removes the category and its skills from Supabase.',
                  confirmLabel: 'Delete Category',
                  onConfirm: async () => {
                    await skillCategories.deleteItem(item.id);
                    showToast('Skill category deleted.');
                  },
                })
              }
              onReorder={skillCategories.reorderItem}
              onToggleStatus={skillCategories.toggleStatus}
              onToast={showToast}
            />
          ) : null}

          {activeTab === 'experience' ? (
            <ExperienceManagerPanel
              items={experiences.items}
              loading={experiences.loading}
              error={experiences.error}
              onCreate={experiences.createItem}
              onUpdate={experiences.updateItem}
              onRequestDelete={(item) =>
                requestDelete({
                  title: 'Delete Experience',
                  itemName: `${item.role} at ${item.organization}`,
                  description: 'This removes the entry from Supabase and your public timeline.',
                  confirmLabel: 'Delete Experience',
                  onConfirm: async () => {
                    await experiences.deleteItem(item.id);
                    showToast('Experience deleted.');
                  },
                })
              }
              onReorder={experiences.reorderItem}
              onToggleStatus={experiences.toggleStatus}
              onToast={showToast}
            />
          ) : null}

          {activeTab === 'education' ? (
            <EducationManagerPanel
              items={educationList.items}
              loading={educationList.loading}
              error={educationList.error}
              onCreate={educationList.createItem}
              onUpdate={educationList.updateItem}
              onRequestDelete={(item) =>
                requestDelete({
                  title: 'Delete Education',
                  itemName: item.degree,
                  description: 'This removes the entry from Supabase and your public timeline.',
                  confirmLabel: 'Delete Education',
                  onConfirm: async () => {
                    await educationList.deleteItem(item.id);
                    showToast('Education entry deleted.');
                  },
                })
              }
              onReorder={educationList.reorderItem}
              onToggleStatus={educationList.toggleStatus}
              onToast={showToast}
            />
          ) : null}

          {activeTab === 'profile' ? (
            <ProfileEditorPanel
              key={profile.email + profile.roleTitle + profileStatus}
              profile={profile}
              profileStatus={profileStatus}
              onSave={async (updated, status) => {
                await saveProfile(updated, status);
                showToast('About text, portraits, and resume saved.');
              }}
            />
          ) : null}

          {activeTab === 'messages' ? (
            <MessagesPanel
              messages={messages}
              loading={messagesLoading}
              error={messagesError}
              onRefresh={fetchMessages}
              onToggleRead={handleToggleMessageRead}
              onDelete={handleDeleteMessage}
            />
          ) : null}

          {activeTab === 'projects' ? (
            <div className="space-y-6">
              {/* Search & Filter Controls */}
              <div className="bento-card flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative flex-1">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search projects by title, description, or technology..."
                    aria-label="Search admin projects"
                    className="w-full rounded-xl border border-line bg-elevated py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as 'all' | 'published' | 'draft')
                    }
                    className="rounded-xl border border-line bg-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="all" className="bg-card text-ink">
                      All Statuses
                    </option>
                    <option value="published" className="bg-card text-ink">
                      Published Only
                    </option>
                    <option value="draft" className="bg-card text-ink">
                      Drafts Only
                    </option>
                  </select>

                  <select
                    aria-label="Filter by category"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="rounded-xl border border-line bg-elevated px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat} className="bg-card text-ink">
                        {cat === 'All' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Projects Management Table */}
              <div className="bento-card overflow-hidden">
                {loading ? (
                  <div className="space-y-4 p-6" aria-busy="true">
                    <span className="sr-only">Loading projects from Supabase...</span>
                    {[1, 2, 3].map((row) => (
                      <div key={row} className="skeleton-shimmer h-16 w-full rounded-xl" />
                    ))}
                  </div>
                ) : error ? (
                  <div className="p-8 text-center">
                    <p className="text-sm font-medium text-rose-700 dark:text-rose-300">{error}</p>
                    <button
                      type="button"
                      onClick={refetch}
                      className="mt-4 rounded-xl bg-accent-btn px-4 py-2 text-xs font-semibold text-white hover:bg-accent-btn-hover"
                    >
                      Retry
                    </button>
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="p-12 text-center">
                    <FolderGit2 className="mx-auto h-10 w-10 text-muted" />
                    <h3 className="mt-3 font-display text-base font-bold text-ink">
                      {projects.length === 0
                        ? 'No projects added yet'
                        : 'No projects match your current filters'}
                    </h3>
                    <p className="mt-1 text-sm text-muted">
                      {projects.length === 0
                        ? `Click "Add New Project" or import the ${RESUME_PROJECTS_SEED.length} starter projects into Supabase.`
                        : 'Try clearing the search bar or changing the status/category filters.'}
                    </p>
                    {projects.length === 0 ? (
                      <button
                        type="button"
                        disabled={importingSeed}
                        onClick={handleImportSeedProjects}
                        className="mt-5 inline-flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-5 py-2.5 text-xs font-semibold text-accent-text transition-colors hover:bg-accent/20 disabled:opacity-60"
                      >
                        <Sparkles className="h-4 w-4" />
                        <span>
                          {importingSeed
                            ? 'Importing...'
                            : `Import ${RESUME_PROJECTS_SEED.length} Starter Projects to Supabase`}
                        </span>
                      </button>
                    ) : null}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                      <thead className="border-b border-line bg-elevated/70 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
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
                      <tbody className="divide-y divide-line">
                        {filteredProjects.map((project, idx) => (
                          <tr
                            key={project.id}
                            className="transition-colors hover:bg-elevated/50"
                          >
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
                                  className="rounded-lg border border-line bg-card p-1 text-ink-body hover:border-accent/60 hover:text-accent-text disabled:cursor-not-allowed disabled:opacity-35"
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
                                  className="rounded-lg border border-line bg-card p-1 text-ink-body hover:border-accent/60 hover:text-accent-text disabled:cursor-not-allowed disabled:opacity-35"
                                >
                                  <ArrowDown className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                {project.thumbnail_url ? (
                                  <img
                                    src={project.thumbnail_url}
                                    alt={project.title}
                                    loading="lazy"
                                    className="h-12 w-20 shrink-0 rounded-lg border border-line object-cover"
                                  />
                                ) : (
                                  <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-line bg-elevated text-muted">
                                    <FolderGit2 className="h-5 w-5" />
                                  </div>
                                )}
                                <div className="min-w-0 max-w-xs">
                                  <p className="truncate font-semibold text-ink">{project.title}</p>
                                  <p className="truncate text-xs text-muted">
                                    {project.description}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4">
                              <span className="rounded-lg border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent-text">
                                {project.category}
                              </span>
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex max-w-[180px] flex-wrap gap-1">
                                {project.technologies.slice(0, 3).map((tech) => (
                                  <span
                                    key={tech}
                                    className="rounded-md border border-line bg-elevated px-2 py-0.5 font-mono text-[11px] text-ink-body"
                                  >
                                    {tech}
                                  </span>
                                ))}
                                {project.technologies.length > 3 ? (
                                  <span className="font-mono text-[11px] text-muted">
                                    +{project.technologies.length - 3}
                                  </span>
                                ) : null}
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 font-mono text-xs text-muted">
                              {formatDisplayDate(project.completion_date)}
                            </td>

                            <td className="px-4 py-4">
                              <button
                                type="button"
                                disabled={togglingId === project.id}
                                onClick={() => handleToggleStatus(project)}
                                title="Click to toggle Published / Draft"
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                  project.status === 'published'
                                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300'
                                    : 'border-amber-500/35 bg-amber-500/10 text-amber-800 hover:bg-amber-500/20 dark:text-amber-300'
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
                                {project.github_url ? (
                                  <a
                                    href={project.github_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="GitHub repository"
                                    className="rounded-lg border border-line bg-elevated p-1.5 text-ink-body hover:border-accent/60 hover:text-accent-text"
                                  >
                                    <GitHubIcon className="h-3.5 w-3.5" />
                                  </a>
                                ) : null}
                                {project.live_url ? (
                                  <a
                                    href={project.live_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="Live URL"
                                    className="rounded-lg border border-line bg-elevated p-1.5 text-accent-text hover:border-accent/60"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                ) : null}
                                {!project.github_url && !project.live_url ? (
                                  <span className="text-xs text-muted">—</span>
                                ) : null}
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
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
                                >
                                  <Pencil className="h-3.5 w-3.5 text-accent-text" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    requestDelete({
                                      title: 'Delete Project',
                                      itemName: project.title,
                                      description:
                                        'This removes it from Supabase and your public portfolio immediately.',
                                      confirmLabel: 'Delete Project',
                                      onConfirm: async () => {
                                        await deleteProject(project);
                                        showToast(`Deleted "${project.title}".`);
                                      },
                                    })
                                  }
                                  aria-label={`Delete ${project.title}`}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-500/20 dark:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Delete</span>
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
          ) : null}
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
        open={Boolean(pendingDelete)}
        title={pendingDelete?.title}
        itemName={pendingDelete?.itemName ?? ''}
        description={pendingDelete?.description}
        confirmLabel={pendingDelete?.confirmLabel}
        deleting={deleting}
        error={deleteError}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
