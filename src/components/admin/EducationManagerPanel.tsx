import { useState, type FormEvent } from 'react';
import { Loader2, Plus, Sparkles, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type {
  EducationInput,
  EducationRecord,
  PublishStatus,
} from '../../types/portfolio';
import { SectionItemControls } from './SectionItemControls';

interface EducationManagerPanelProps {
  items: EducationRecord[];
  loading: boolean;
  error: string | null;
  onCreate: (input: EducationInput) => Promise<EducationRecord>;
  onUpdate: (id: string, input: Partial<EducationInput>) => Promise<EducationRecord>;
  onDelete: (id: string) => Promise<void>;
  onReorder: (id: string, dir: 'up' | 'down') => Promise<void>;
  onToggleStatus: (item: EducationRecord) => Promise<EducationRecord>;
  onToast: (msg: string) => void;
}

export function EducationManagerPanel({
  items,
  loading,
  error,
  onCreate,
  onUpdate,
  onDelete,
  onReorder,
  onToggleStatus,
  onToast,
}: EducationManagerPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [degree, setDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [location, setLocation] = useState('');
  const [period, setPeriod] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [status, setStatus] = useState<PublishStatus>('published');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function openCreate() {
    setEditingId(null);
    setDegree('');
    setInstitution('');
    setLocation('');
    setPeriod('');
    setHighlightsText('');
    setStatus('published');
    setFormError(null);
    setFormOpen(true);
  }

  function openEdit(item: EducationRecord) {
    setEditingId(item.id);
    setDegree(item.degree);
    setInstitution(item.institution);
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

    if (degree.trim().length < 2 || institution.trim().length < 2 || period.trim().length < 2) {
      setFormError('Degree, institution, and period are required.');
      return;
    }

    const highlights = highlightsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    setBusy(true);
    try {
      const payload: EducationInput = {
        degree: degree.trim(),
        institution: institution.trim(),
        location: location.trim(),
        period: period.trim(),
        highlights,
        status,
      };
      if (editingId) {
        await onUpdate(editingId, payload);
        onToast('Education entry updated.');
      } else {
        await onCreate(payload);
        onToast('Education entry added.');
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save education entry.');
    } finally {
      setBusy(false);
    }
  }

  async function handleImportDefaults() {
    setBusy(true);
    try {
      for (const edu of PROFILE_CONFIG.education) {
        await onCreate({
          degree: edu.degree,
          institution: edu.institution,
          location: edu.location ?? '',
          period: edu.period,
          highlights: edu.highlights,
          status: 'published',
        });
      }
      onToast('Imported education into Supabase.');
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
          <h2 className="text-lg font-bold text-[#F5F5F5]">Education Management</h2>
          <p className="mt-1 text-xs text-slate-400">
            Create, edit, delete, reorder, and set Draft/Published status for education entries.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#7C3AED]"
        >
          <Plus className="h-4 w-4" />
          Add Education
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-4 rounded-lg border border-slate-800 bg-[#0A0A0A] p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F5F5F5]">
              {editingId ? 'Edit Education' : 'New Education Entry'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="text-slate-400 hover:text-white"
              aria-label="Close education form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Degree / Program *
              </label>
              <input
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="Bachelor of Engineering (2026 Graduate)"
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Institution *
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Anuradha College of Engineering and Technology"
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                University / Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Sant Gadge Baba Amravati University"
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
                placeholder="June 2022 – May 2026"
                className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#111111] px-3.5 py-2 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase text-slate-400">
                Highlights / CGPA (one per line)
              </label>
              <textarea
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder="Graduated May 2026 with CGPA: 8.0 / 10."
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
              {editingId ? 'Save Changes' : 'Add Education'}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 space-y-3">
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-400">Loading education...</p>
        ) : error ? (
          <p className="rounded-md border border-rose-500/35 bg-rose-500/10 p-4 text-sm text-rose-200">
            {error}
          </p>
        ) : items.length === 0 ? (
          <div className="rounded-lg border border-slate-800 bg-[#0A0A0A] p-8 text-center">
            <p className="text-sm text-slate-300">No education entries in Supabase yet.</p>
            <button
              type="button"
              disabled={busy}
              onClick={handleImportDefaults}
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-[#8B5CF6]/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Import Resume Education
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
                  <h3 className="font-semibold text-[#F5F5F5]">{item.degree}</h3>
                  <span className="font-mono text-[11px] text-violet-300">{item.period}</span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  {item.institution}
                  {item.location ? ` • ${item.location}` : ''}
                </p>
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
                  if (!window.confirm(`Delete education "${item.degree}"?`)) return;
                  await onDelete(item.id);
                  onToast('Education entry deleted.');
                }}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
