import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ImagePlus, Loader2, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  validateImageFile,
  validateProjectForm,
  type ProjectValidationErrors,
} from '../../lib/validation';
import type { Project, ProjectFormInput, ProjectStatus } from '../../types/portfolio';

interface ProjectFormModalProps {
  open: boolean;
  editingProject: Project | null;
  onClose: () => void;
  onSave: (input: ProjectFormInput, editingId?: string) => Promise<void>;
  uploadMediaFile: (file: File, folder: 'thumbnails' | 'screenshots') => Promise<string>;
}

const SUGGESTED_TECH = [
  'MySQL',
  'Python',
  'Pandas',
  'Power BI',
  'DAX',
  'Tableau',
  'Excel',
  'Star Schema',
  'Parquet',
  'Azure',
];

function getInitialForm(editingProject: Project | null): ProjectFormInput {
  if (editingProject) {
    return {
      title: editingProject.title,
      description: editingProject.description,
      key_finding: editingProject.key_finding ?? '',
      category: editingProject.category,
      technologies: [...editingProject.technologies],
      github_url: editingProject.github_url ?? '',
      live_url: editingProject.live_url ?? '',
      thumbnail_url: editingProject.thumbnail_url ?? '',
      screenshots: [...editingProject.screenshots],
      completion_date: editingProject.completion_date ?? '',
      status: editingProject.status,
    };
  }

  return {
    title: '',
    description: '',
    key_finding: '',
    category: 'Business Intelligence',
    technologies: [],
    github_url: '',
    live_url: '',
    thumbnail_url: '',
    screenshots: [],
    completion_date: '',
    status: 'draft',
  };
}

export function ProjectFormModal({
  open,
  editingProject,
  onClose,
  onSave,
  uploadMediaFile,
}: ProjectFormModalProps) {
  const [form, setForm] = useState<ProjectFormInput>(() => getInitialForm(editingProject));
  const [techInput, setTechInput] = useState('');
  const [errors, setErrors] = useState<ProjectValidationErrors>({});
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingScreenshots, setUploadingScreenshots] = useState(false);
  const [saving, setSaving] = useState(false);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();

  const busy = saving || uploadingThumb || uploadingScreenshots;

  useEffect(() => {
    if (!open) return;

    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && !busy) {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]):not(.hidden), textarea:not([disabled]), select:not([disabled]), a[href], label[tabindex="0"], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      openerRef.current?.focus();
    };
  }, [open, busy, onClose]);

  function addTechnology(raw: string) {
    const cleaned = raw.trim();
    if (!cleaned) return;
    setForm((prev) => {
      if (prev.technologies.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
        return prev;
      }
      return { ...prev, technologies: [...prev.technologies, cleaned] };
    });
    setTechInput('');
    setErrors((prev) => ({ ...prev, technologies: undefined }));
  }

  function handleTechKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      addTechnology(techInput);
    }
  }

  function removeTechnology(tech: string) {
    setForm((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== tech),
    }));
  }

  async function handleThumbnailUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationMsg = validateImageFile(file);
    if (validationMsg) {
      setUploadError(validationMsg);
      return;
    }

    setUploadError(null);
    setUploadingThumb(true);
    try {
      const publicUrl = await uploadMediaFile(file, 'thumbnails');
      setForm((prev) => ({ ...prev, thumbnail_url: publicUrl }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Thumbnail upload failed.');
    } finally {
      setUploadingThumb(false);
    }
  }

  async function handleScreenshotsUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (files.length === 0) return;

    for (const file of files) {
      const validationMsg = validateImageFile(file);
      if (validationMsg) {
        setUploadError(validationMsg);
        return;
      }
    }

    setUploadError(null);
    setUploadingScreenshots(true);
    try {
      const uploadedUrls = await Promise.all(
        files.map((file) => uploadMediaFile(file, 'screenshots')),
      );
      setForm((prev) => ({
        ...prev,
        screenshots: [...prev.screenshots, ...uploadedUrls],
      }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Screenshots upload failed.');
    } finally {
      setUploadingScreenshots(false);
    }
  }

  function removeScreenshot(url: string) {
    setForm((prev) => ({
      ...prev,
      screenshots: prev.screenshots.filter((item) => item !== url),
    }));
  }

  async function handleSubmit(event: FormEvent, forcedStatus?: ProjectStatus) {
    event.preventDefault();
    setSubmitError(null);

    const payload: ProjectFormInput = {
      ...form,
      status: forcedStatus ?? form.status,
    };

    const validationErrors = validateProjectForm(payload);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);
    try {
      await onSave(payload, editingProject?.id);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  }

  const inputClasses =
    'mt-2 w-full rounded-xl border border-line bg-elevated px-4 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={() => {
            if (!busy) onClose();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line-strong bg-card p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <h2 id={titleId} className="font-display text-xl font-bold text-ink">
                  {editingProject ? 'Edit Project' : 'Add New Project'}
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Changes persist directly in Supabase PostgreSQL &amp; Storage.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                aria-label="Close modal"
                className="rounded-xl border border-line bg-elevated p-2 text-muted transition-colors hover:border-accent/60 hover:text-ink disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={(e) => handleSubmit(e)} noValidate className="mt-6 space-y-5">
              {/* Title & Category */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-title"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                  >
                    Project Title *
                  </label>
                  <input
                    ref={titleInputRef}
                    id="proj-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g., HR Workforce & Attrition Analytics"
                    className={inputClasses}
                  />
                  {errors.title ? (
                    <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                      {errors.title}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="proj-category"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                  >
                    Category *
                  </label>
                  <select
                    id="proj-category"
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    className={inputClasses}
                  >
                    {PROJECT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-card text-ink">
                        {cat}
                      </option>
                    ))}
                  </select>
                  {errors.category ? (
                    <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                      {errors.category}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="proj-desc"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                >
                  Summary / Description *
                </label>
                <textarea
                  id="proj-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Explain the dataset, scope, and deliverables..."
                  className={inputClasses}
                />
                {errors.description ? (
                  <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                    {errors.description}
                  </p>
                ) : null}
              </div>

              {/* Key Finding */}
              <div>
                <label
                  htmlFor="proj-finding"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                >
                  Key Finding / Results
                </label>
                <textarea
                  id="proj-finding"
                  rows={2}
                  value={form.key_finding}
                  onChange={(e) => setForm((p) => ({ ...p, key_finding: e.target.value }))}
                  placeholder="Verified key outcome or metric..."
                  className={inputClasses}
                />
              </div>

              {/* Technologies Used */}
              <div>
                <label
                  htmlFor="proj-tech"
                  className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                >
                  Technologies Used *
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="proj-tech"
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={handleTechKeyDown}
                    placeholder="Type a technology and press Enter (e.g., Power BI)"
                    className="flex-1 rounded-xl border border-line bg-elevated px-4 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />
                  <button
                    type="button"
                    onClick={() => addTechnology(techInput)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-accent/35 bg-accent/10 px-4 py-2.5 text-xs font-semibold text-accent-text transition-colors hover:bg-accent/20"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add</span>
                  </button>
                </div>

                {/* Quick-add pills */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SUGGESTED_TECH.filter(
                    (item) =>
                      !form.technologies.some((t) => t.toLowerCase() === item.toLowerCase()),
                  ).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => addTechnology(item)}
                      className="rounded-lg border border-line bg-elevated px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-accent/55 hover:text-accent-text"
                    >
                      + {item}
                    </button>
                  ))}
                </div>

                {form.technologies.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {form.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-accent/35 bg-accent/10 px-3 py-1 font-mono text-xs text-accent-text"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() => removeTechnology(tech)}
                          aria-label={`Remove ${tech}`}
                          className="rounded text-accent-text transition-opacity hover:opacity-70"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
                {errors.technologies ? (
                  <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                    {errors.technologies}
                  </p>
                ) : null}
              </div>

              {/* URLs */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-github"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                  >
                    GitHub Repository URL
                  </label>
                  <input
                    id="proj-github"
                    type="url"
                    value={form.github_url}
                    onChange={(e) => setForm((p) => ({ ...p, github_url: e.target.value }))}
                    placeholder="https://github.com/username/repo"
                    className={inputClasses}
                  />
                  {errors.github_url ? (
                    <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                      {errors.github_url}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="proj-live"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                  >
                    Live Project URL
                  </label>
                  <input
                    id="proj-live"
                    type="url"
                    value={form.live_url}
                    onChange={(e) => setForm((p) => ({ ...p, live_url: e.target.value }))}
                    placeholder="https://my-project.vercel.app"
                    className={inputClasses}
                  />
                  {errors.live_url ? (
                    <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                      {errors.live_url}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Completion Date & Visibility Status */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proj-date"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                  >
                    Completion Date
                  </label>
                  <input
                    id="proj-date"
                    type="date"
                    value={form.completion_date}
                    onChange={(e) => setForm((p) => ({ ...p, completion_date: e.target.value }))}
                    className={inputClasses}
                  />
                  {errors.completion_date ? (
                    <p className="mt-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                      {errors.completion_date}
                    </p>
                  ) : null}
                </div>

                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                    Visibility Status
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2.5">
                    {(['published', 'draft'] as const).map((statusOption) => {
                      const selected = form.status === statusOption;
                      return (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => setForm((p) => ({ ...p, status: statusOption }))}
                          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold capitalize transition-colors ${
                            selected
                              ? statusOption === 'published'
                                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              : 'border-line bg-elevated text-muted hover:text-ink'
                          }`}
                        >
                          {statusOption}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Thumbnail Upload */}
              <div className="rounded-xl border border-line bg-elevated p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink">
                      Project Thumbnail
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      PNG, JPG, WebP, or GIF up to 5 MB.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-accent/35 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent-text transition-colors hover:bg-accent/20">
                    {uploadingThumb ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>{uploadingThumb ? 'Uploading...' : 'Upload Thumbnail'}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleThumbnailUpload}
                      disabled={uploadingThumb}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.thumbnail_url ? (
                  <div className="mt-4 flex items-center gap-4">
                    <img
                      src={form.thumbnail_url}
                      alt="Thumbnail preview"
                      className="h-20 w-36 rounded-lg border border-line-strong object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, thumbnail_url: '' }))}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : null}
              </div>

              {/* Screenshots Upload */}
              <div className="rounded-xl border border-line bg-elevated p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink">
                      Project Screenshots
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      Upload one or multiple screenshots for the detail gallery.
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-accent/35 bg-accent/10 px-4 py-2 text-xs font-semibold text-accent-text transition-colors hover:bg-accent/20">
                    {uploadingScreenshots ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImagePlus className="h-4 w-4" />
                    )}
                    <span>{uploadingScreenshots ? 'Uploading...' : 'Add Screenshots'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={handleScreenshotsUpload}
                      disabled={uploadingScreenshots}
                      className="hidden"
                    />
                  </label>
                </div>

                {form.screenshots.length > 0 ? (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {form.screenshots.map((url) => (
                      <div
                        key={url}
                        className="group relative aspect-video overflow-hidden rounded-lg border border-line-strong bg-card"
                      >
                        <img src={url} alt="Screenshot" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeScreenshot(url)}
                          aria-label="Remove screenshot"
                          className="absolute right-1.5 top-1.5 rounded-full bg-black/75 p-1 text-rose-300 opacity-90 transition hover:bg-rose-600 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {uploadError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-800 dark:text-rose-200"
                >
                  {uploadError}
                </div>
              ) : null}

              {submitError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-800 dark:text-rose-200"
                >
                  {submitError}
                </div>
              ) : null}

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={busy}
                  className="rounded-xl border border-line-strong bg-elevated px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-accent/60 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={(e) => handleSubmit(e, 'draft')}
                  className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-200"
                >
                  Save as Draft
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={(e) => handleSubmit(e, 'published')}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent-btn px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-btn-hover disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  <span>{editingProject ? 'Save & Publish' : 'Publish Project'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
