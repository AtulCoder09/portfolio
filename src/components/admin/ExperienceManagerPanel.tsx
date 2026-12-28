import { useState, type FormEvent } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type {
  ExperienceInput,
  ExperienceRecord,
  PublishStatus,
} from '../../types/portfolio';
import { SectionItemControls } from './SectionItemControls';

interface ExperienceManagerPanelProps {
  items: ExperienceRecord[];
  loading: boolean;
  error: string | null;
  onCreate: (input: ExperienceInput) => Promise<ExperienceRecord>;
  onUpdate: (id: string, input: Partial<ExperienceInput>) => Promise<ExperienceRecord>;
  onDelete: (id: string) => Promise<void>;
  onReorder: (id: string, dir: 'up' | 'down') => Promise<void>;
  onToggleStatus: (item: ExperienceRecord) => Promise<ExperienceRecord>;
  onToast: (msg: string) => void;
}

export function ExperienceManagerPanel({
  items,
  loading,
  error,
  onCreate,
  onUpdate,
  onDelete,
  onReorder,
  onToggleStatus,
  onToast,
}: ExperienceManagerPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [role, setRole] = useState('');
  const [organization, setOrganization] = useState('');
  const [location, setLocation] = useState('');
  const [period, setPeriod] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [status, setStatus] = useState<PublishStatus>('published');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setRole('');
    setOrganization('');
    setLocation('');
    setPeriod('');
    setHighlightsText('');
    setStatus('published');
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(item: ExperienceRecord) {
    setEditingId(item.id);
    setRole(item.role);
    setOrganization(item.organization);
    setLocation(item.location);
    setPeriod(item.period);
    setHighlightsText(item.highlights.join('\n'));
    setStatus(item.status);
    setFormError(null);
    setFormOpen(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);

    if (role.trim().length < 2 || organization.trim().length < 2 || period.trim().length < 2) {
      setFormError('Role, organization, and period are required.');
      return;
    }

    const highlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    setBusy(true);
    try {
      const payload: ExperienceInput = {
        role: role.trim(),
        organization: organization.trim(),
        location: location.trim(),
        period: period.trim(),
        highlights,
        status,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
        onToast('Experience updated.');
      } else {
        await onCreate(payload);
        onToast('Experience added.');
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save experience.');
    } finally {
      setBusy(false);
    }
  }

  async function handleImportDefaults() {
    setBusy(true);
    try {
      for (const exp of PROFILE_CONFIG.experience) {
        await onCreate({
          role: exp.role,
          organization: exp.organization,
          location: exp.location,
          period: exp.period,
          highlights: exp.highlights,
          status: 'published',
        });
      }
      onToast('Imported experience into Supabase.');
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
          <h2 className="text-lg font-bold text-[#F5F5F5]">Experience &amp; Training</h2>
          <p className="mt-1 text-xs text-slate-400">
            Create, edit, delete, reorder, and control Draft/Published visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#7C3AED]"
        >
          <Plus className="h-4 w-4" />
          Add Experience
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 rounded-lg border border-slate-800 bg-[#0A0A0A] p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F5F5F5]">
              {editingId ? 'Edit Experience' : 'New Experience'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-slate-400 hover:text-white"
              aria-label="Close experience form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Role / Title *
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Data Analyst Trainee"
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Organization *
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="ExcelR Solutions"
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Pune, Maharashtra"
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Period *
              </label>
              <input
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="July 2026 – Present"
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Key Highlights (one bullet per line)
              </label>
              <textarea
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder="Delivered 3 end-to-end analytics projects..."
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
              {editingId ? 'Save Changes' : 'Add Experience'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 space-y-3">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading experience...</p>
        ) : error ? (
          <p className="rounded-md border border-rose-500/35 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-[#0A0A0A] p-8 text-center">
            <p className="text-sm text-slate-300">No experience entries in Supabase yet.</p>
            <button
              type="button"
              disabled={busy}
              onClick={handleImportDefaults}
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-[#8B5CF6]/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Import Resume Experience
            </button>
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-slate-800 bg-[#0A0A0A] p-4 lg:flex-row lg:items-start"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-[#8B5CF6]">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-semibold text-[#F5F5F5]">{item.role}</h3>
                  <span className="text-xs text-violet-300">{item.organization}</span>
                  <span className="font-mono text-[11px] text-slate-400">({item.period})</span>
                </div>
                {item.highlights.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-slate-400">
                    {item.highlights.map((h, i) => (
                      <li key={i}>&bull; {h}</li>
                    ))}
                  </ul>
                )}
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
                  if (!window.confirm(`Delete "${item.role}" at "${item.organization}"?`)) return;
                  await onDelete(item.id);
                  onToast('Experience deleted.');
                }}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
