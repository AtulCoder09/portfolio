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
  onDelete: (id: string) => Promise<void>;
  onReorder: (id: string, dir: 'up' | 'down') => Promise<void>;
  onToggleStatus: (item: SkillCategoryRecord) => Promise<SkillCategoryRecord>;
  onToast: (msg: string) => void;
}

export function SkillsManagerPanel({
  items,
  loading,
  error,
  onCreate,
  onUpdate,
  onDelete,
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
      onToast('Imported your 5 skill categories into Supabase.');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Import failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="surface-card rounded-lg p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#F5F5F5]">Skills Management</h2>
          <p className="mt-1 text-xs text-slate-400">
            Create, edit, delete, reorder, and set Draft/Published status for skill categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#7C3AED]"
        >
          <Plus className="h-4 w-4" />
          Add Skill Category
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 rounded-lg border border-slate-800 bg-[#0A0A0A] p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F5F5F5]">
              {editingId ? 'Edit Skill Category' : 'New Skill Category'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-slate-400 hover:text-white"
              aria-label="Close skill form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Category Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Programming"
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as PublishStatus)}
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-slate-400">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary of this skill domain..."
              className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] uppercase text-slate-400">
              Skills (comma-separated) *
            </label>
            <input
              type="text"
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="Python, SQL, Pandas, NumPy"
              className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          {formError && <p className="text-xs text-rose-400">{formError}</p>}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-md border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#8B5CF6] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingId ? 'Save Changes' : 'Create Category'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 space-y-3">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading skills...</p>
        ) : error ? (
          <p className="rounded-md border border-rose-500/35 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-[#0A0A0A] p-8 text-center">
            <p className="text-sm text-slate-300">No skill categories in Supabase yet.</p>
            <button
              type="button"
              disabled={busy}
              onClick={handleImportDefaults}
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-[#8B5CF6]/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Import Default Skill Categories ({PROFILE_CONFIG.skillGroups.length})
            </button>
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-slate-800 bg-[#0A0A0A] p-4 lg:flex-row lg:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs text-[#8B5CF6]">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-semibold text-[#F5F5F5]">{item.title}</h3>
                </div>
                {item.description && (
                  <p className="mt-1 text-xs text-slate-400">{item.description}</p>
                )}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-slate-800 bg-[#111111] px-2 py-0.5 font-mono text-[11px] text-slate-300"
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
                onDelete={async () => {
                  if (!window.confirm(`Delete skill category "${item.title}"?`)) return;
                  await onDelete(item.id);
                  onToast('Skill category deleted.');
                }}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
