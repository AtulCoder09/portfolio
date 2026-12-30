import { useState, type FormEvent } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type {
  PublishStatus,
  SkillCategoryInput,
  SkillCategoryRecord,
} from '../../types/portfolio';
import { SectionItemControls } from './SectionItemControls';

interface SkillsManagerPanelProps {
  items: SkillCategoryRecord[];
  loading: boolean;
  error: string | null;
  onCreate: (input: SkillCategoryInput) => Promise<SkillCategoryRecord>;
  onUpdate: (id: string, input: Partial<SkillCategoryInput>) => Promise<SkillCategoryRecord>;
  onRequestDelete: (item: SkillCategoryRecord) => void;
  onReorder: (id: string, dir: 'up' | 'down') => Promise<void>;
  onToggleStatus: (item: SkillCategoryRecord) => Promise<SkillCategoryRecord>;
  onToast: (msg: string, tone?: 'success' | 'error') => void;
}

export function SkillsManagerPanel({
  items,
  loading,
  error,
  onCreate,
  onUpdate,
  onRequestDelete,
  onReorder,
  onToggleStatus,
  onToast,
}: SkillsManagerPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [status, setStatus] = useState<PublishStatus>('published');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setSkillsText('');
    setStatus('published');
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(item: SkillCategoryRecord) {
    setEditingId(item.id);
    setTitle(item.title);
    setDescription(item.description);
    setSkillsText(item.skills.join(', '));
    setStatus(item.status);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    const parsedSkills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (title.trim().length < 2) {
      setFormError('Category title must be at least 2 characters.');
      return;
    }
    if (parsedSkills.length === 0) {
      setFormError('Enter at least one skill separated by commas.');
      return;
    }

    setBusy(true);
    try {
      const payload: SkillCategoryInput = {
        title: title.trim(),
        description: description.trim(),
        skills: parsedSkills,
        status,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
        onToast('Skill category updated.');
      } else {
        await onCreate(payload);
        onToast('Skill category added.');
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save skill category.');
    } finally {
      setBusy(false);
    }
  }

  async function handleImportDefaults() {
    setBusy(true);
    try {
      for (const group of PROFILE_CONFIG.skillGroups) {
        await onCreate({
          title: group.title,
          description: group.description,
          skills: group.skills,
          status: 'published',
        });
      }
      onToast(`Imported ${PROFILE_CONFIG.skillGroups.length} skill categories into Supabase.`);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Import failed.', 'error');
    } finally {
      setBusy(false);
    }
  }

  const inputClasses =
    'mt-2 w-full rounded-xl border border-line bg-card px-4 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  return (
    <div className="bento-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">Skills Management</h2>
          <p className="mt-1 text-xs text-muted">
            Create, edit, delete, reorder, and set Draft/Published status for skill categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-accent-btn px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-btn-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Skill Category</span>
        </button>
      </div>

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-xl border border-line bg-elevated p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-ink">
              {editingId ? 'Edit Skill Category' : 'New Skill Category'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-muted transition-colors hover:bg-card hover:text-ink"
              aria-label="Close skill form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="skill-title"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Category Title *
              </label>
              <input
                id="skill-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., SQL"
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="skill-status"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Status
              </label>
              <select
                id="skill-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PublishStatus)}
                className={inputClasses}
              >
                <option value="published" className="bg-card text-ink">
                  Published
                </option>
                <option value="draft" className="bg-card text-ink">
                  Draft
                </option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="skill-desc"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Description
            </label>
            <input
              id="skill-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of this skill domain..."
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="skill-list"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Skills (comma-separated) *
            </label>
            <input
              id="skill-list"
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Python, SQL, Pandas, NumPy"
              className={inputClasses}
            />
          </div>

          {formError ? (
            <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-300">
              {formError}
            </p>
          ) : null}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-line-strong bg-card px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent/60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-btn px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-btn-hover disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>{editingId ? 'Save Changes' : 'Create Category'}</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-6 space-y-3">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            <span className="sr-only">Loading skills...</span>
            {[1, 2, 3].map((row) => (
              <div key={row} className="skeleton-shimmer h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-800 dark:text-rose-200"
          >
            {error}
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-line bg-elevated p-8 text-center">
            <p className="text-sm text-ink-body">No skill categories in Supabase yet.</p>
            <button
              type="button"
              disabled={busy}
              onClick={handleImportDefaults}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent-text transition-colors hover:bg-accent/20 disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>
                Import Default Skill Categories ({PROFILE_CONFIG.skillGroups.length})
              </span>
            </button>
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-elevated p-4 lg:flex-row lg:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs text-accent-text">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-semibold text-ink">{item.title}</h3>
                </div>
                {item.description ? (
                  <p className="mt-1 text-xs text-muted">{item.description}</p>
                ) : null}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg border border-line bg-card px-2 py-0.5 font-mono text-[11px] text-ink-body"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <SectionItemControls
                index={idx}
                total={items.length}
                status={item.status}
                busy={busy}
                onMoveUp={() => onReorder(item.id, 'up')}
                onMoveDown={() => onReorder(item.id, 'down')}
                onToggleStatus={() => onToggleStatus(item)}
                onEdit={() => openEdit(item)}
                onDelete={() => onRequestDelete(item)}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
