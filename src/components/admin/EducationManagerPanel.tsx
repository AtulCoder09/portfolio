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
  onRequestDelete: (item: EducationRecord) => void;
  onReorder: (id: string, dir: 'up' | 'down') => Promise<void>;
  onToggleStatus: (item: EducationRecord) => Promise<EducationRecord>;
  onToast: (msg: string, tone?: 'success' | 'error') => void;
}

export function EducationManagerPanel({
  items,
  loading,
  error,
  onCreate,
  onUpdate,
  onRequestDelete,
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
      onToast(`Imported ${PROFILE_CONFIG.education.length} education entry into Supabase.`);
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
          <h2 className="font-display text-lg font-bold text-ink">Education Management</h2>
          <p className="mt-1 text-xs text-muted">
            Create, edit, delete, reorder, and set Draft/Published status for education entries.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-accent-btn px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-btn-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Education</span>
        </button>
      </div>

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-xl border border-line bg-elevated p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-ink">
              {editingId ? 'Edit Education' : 'New Education Entry'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-muted transition-colors hover:bg-card hover:text-ink"
              aria-label="Close education form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edu-degree"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Degree / Program *
              </label>
              <input
                id="edu-degree"
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                placeholder="B.E. Mechanical Engineering"
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="edu-inst"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Institution *
              </label>
              <input
                id="edu-inst"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="Anuradha College of Engineering and Technology"
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="edu-loc"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                University / Location
              </label>
              <input
                id="edu-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Chikhli"
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="edu-period"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Period *
              </label>
              <input
                id="edu-period"
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="June 2022 – May 2026"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="edu-highlights"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Highlights / CGPA (one per line)
              </label>
              <textarea
                id="edu-highlights"
                rows={3}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder="CGPA: 8.0/10"
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="edu-status"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Status
              </label>
              <select
                id="edu-status"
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
              <span>{editingId ? 'Save Changes' : 'Add Education'}</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-6 space-y-3">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            <span className="sr-only">Loading education...</span>
            <div className="skeleton-shimmer h-20 w-full rounded-xl" />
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
            <p className="text-sm text-ink-body">No education entries in Supabase yet.</p>
            <button
              type="button"
              disabled={busy}
              onClick={handleImportDefaults}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent-text transition-colors hover:bg-accent/20 disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Import Resume Education</span>
            </button>
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-elevated p-4 lg:flex-row lg:items-start"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-accent-text">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-semibold text-ink">{item.degree}</h3>
                  <span className="font-mono text-[11px] text-accent-text">{item.period}</span>
                </div>
                <p className="mt-1 text-xs text-ink-body">
                  {item.institution}
                  {item.location ? ` · ${item.location}` : ''}
                </p>
                {item.highlights.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-xs text-muted">
                    {item.highlights.map((h, i) => (
                      <li key={i}>&bull; {h}</li>
                    ))}
                  </ul>
                ) : null}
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
