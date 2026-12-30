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
  onRequestDelete: (item: ExperienceRecord) => void;
  onReorder: (id: string, dir: 'up' | 'down') => Promise<void>;
  onToggleStatus: (item: ExperienceRecord) => Promise<ExperienceRecord>;
  onToast: (msg: string, tone?: 'success' | 'error') => void;
}

export function ExperienceManagerPanel({
  items,
  loading,
  error,
  onCreate,
  onUpdate,
  onRequestDelete,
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
      onToast(`Imported ${PROFILE_CONFIG.experience.length} experience entries into Supabase.`);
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
          <h2 className="font-display text-lg font-bold text-ink">Experience &amp; Training</h2>
          <p className="mt-1 text-xs text-muted">
            Create, edit, delete, reorder, and control Draft/Published visibility.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-accent-btn px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-btn-hover"
        >
          <Plus className="h-4 w-4" />
          <span>Add Experience</span>
        </button>
      </div>

      {formOpen ? (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-xl border border-line bg-elevated p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-ink">
              {editingId ? 'Edit Experience' : 'New Experience'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-lg p-1 text-muted transition-colors hover:bg-card hover:text-ink"
              aria-label="Close experience form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="exp-role"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Role / Title *
              </label>
              <input
                id="exp-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="Data Analyst Trainee"
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="exp-org"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Organization *
              </label>
              <input
                id="exp-org"
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="ExcelR Solutions"
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="exp-loc"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Location
              </label>
              <input
                id="exp-loc"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Pune, Maharashtra"
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="exp-period"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Period *
              </label>
              <input
                id="exp-period"
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="July 2026 – Present"
                className={inputClasses}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="exp-highlights"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Key Highlights (one bullet per line)
              </label>
              <textarea
                id="exp-highlights"
                rows={4}
                value={highlightsText}
                onChange={(e) => setHighlightsText(e.target.value)}
                placeholder="Delivered 3 end-to-end analytics projects..."
                className={inputClasses}
              />
            </div>
            <div>
              <label
                htmlFor="exp-status"
                className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
              >
                Status
              </label>
              <select
                id="exp-status"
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
              <span>{editingId ? 'Save Changes' : 'Add Experience'}</span>
            </button>
          </div>
        </form>
      ) : null}

      <div className="mt-6 space-y-3">
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            <span className="sr-only">Loading experience...</span>
            {[1, 2].map((row) => (
              <div key={row} className="skeleton-shimmer h-24 w-full rounded-xl" />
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
            <p className="text-sm text-ink-body">No experience entries in Supabase yet.</p>
            <button
              type="button"
              disabled={busy}
              onClick={handleImportDefaults}
              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent-text transition-colors hover:bg-accent/20 disabled:opacity-60"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Import Resume Experience</span>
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
                  <h3 className="font-semibold text-ink">{item.role}</h3>
                  <span className="text-xs font-medium text-accent-text">{item.organization}</span>
                  <span className="font-mono text-[11px] text-muted">({item.period})</span>
                </div>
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
