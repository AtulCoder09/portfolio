import { useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react';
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

  if (!open) return null;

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

  const busy = saving || uploadingThumb || uploadingScreenshots;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={editingProject ? 'Edit Project' : 'Add New Project'}
    >
      <div className="surface-card-elevated relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg p-6 shadow-2xl sm:p-8">
        <div className="flex items-center justify-between border-b border-blue-500/15 pb-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              {editingProject ? 'Edit Project' : 'Add New Project'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Changes persist directly in Supabase PostgreSQL &amp; Storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close modal"
            className="rounded-lg border border-blue-500/20 bg-navy-900 p-2 text-slate-300 transition hover:text-white disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={(e) => handleSubmit(e)} noValidate className="mt-6 space-y-5">
          {/* Title & Category */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-title"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Project Title *
              </label>
              <input
                id="proj-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., Cloud Task Manager"
                className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              {errors.title && <p className="mt-1 text-xs text-rose-400">{errors.title}</p>}
            </div>

            <div>
              <label
                htmlFor="proj-category"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Category *
              </label>
              <select
                id="proj-category"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#081028] text-white">
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && <p className="mt-1 text-xs text-rose-400">{errors.category}</p>}
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="proj-desc"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Summary / Description *
            </label>
            <textarea
              id="proj-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Explain the dataset, scope, and deliverables..."
              className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-rose-400">{errors.description}</p>
            )}
          </div>

          {/* Key Finding */}
          <div>
            <label
              htmlFor="proj-finding"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
            >
              Key Finding
            </label>
            <textarea
              id="proj-finding"
              rows={2}
              value={form.key_finding}
              onChange={(e) => setForm((p) => ({ ...p, key_finding: e.target.value }))}
              placeholder="e.g., Employees below 0.85 compa-ratio left at about twice the rate..."
              className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* Technologies Used */}
          <div>
            <label
              htmlFor="proj-tech"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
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
                placeholder="Type a technology and press Enter (e.g., React)"
                className="flex-1 rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              <button
                type="button"
                onClick={() => addTechnology(techInput)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-500/35 bg-blue-600/20 px-4 py-2.5 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/35"
              >
                <Plus className="h-4 w-4" />
                Add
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
                  className="rounded-md border border-slate-700/80 bg-navy-900/80 px-2 py-0.5 text-[11px] text-slate-400 transition hover:border-blue-400/50 hover:text-blue-200"
                >
                  + {item}
                </button>
              ))}
            </div>

            {form.technologies.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {form.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/30 bg-blue-500/15 px-3 py-1 font-mono text-xs text-blue-200"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => removeTechnology(tech)}
                      aria-label={`Remove ${tech}`}
                      className="text-blue-300 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            {errors.technologies && (
              <p className="mt-1 text-xs text-rose-400">{errors.technologies}</p>
            )}
          </div>

          {/* URLs */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-github"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                GitHub Repository URL
              </label>
              <input
                id="proj-github"
                type="url"
                value={form.github_url}
                onChange={(e) => setForm((p) => ({ ...p, github_url: e.target.value }))}
                placeholder="https://github.com/username/repo"
                className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              {errors.github_url && (
                <p className="mt-1 text-xs text-rose-400">{errors.github_url}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="proj-live"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Live Project URL
              </label>
              <input
                id="proj-live"
                type="url"
                value={form.live_url}
                onChange={(e) => setForm((p) => ({ ...p, live_url: e.target.value }))}
                placeholder="https://my-project.vercel.app"
                className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              {errors.live_url && (
                <p className="mt-1 text-xs text-rose-400">{errors.live_url}</p>
              )}
            </div>
          </div>

          {/* Completion Date & Visibility Status */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-date"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-300"
              >
                Completion Date
              </label>
              <input
                id="proj-date"
                type="date"
                value={form.completion_date}
                onChange={(e) => setForm((p) => ({ ...p, completion_date: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-blue-500/25 bg-navy-950/85 px-4 py-2.5 text-sm text-white focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
              {errors.completion_date && (
                <p className="mt-1 text-xs text-rose-400">{errors.completion_date}</p>
              )}
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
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
                      className={`rounded-xl border px-4 py-2.5 text-xs font-semibold capitalize transition ${
                        selected
                          ? statusOption === 'published'
                            ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                            : 'border-amber-400/60 bg-amber-500/15 text-amber-300'
                          : 'border-blue-500/20 bg-navy-950/70 text-slate-400 hover:text-white'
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
          <div className="rounded-xl border border-blue-500/20 bg-navy-950/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Thumbnail
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  PNG, JPG, WebP, or GIF up to 5 MB.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-500/35 bg-blue-600/20 px-4 py-2 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/35">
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

            {form.thumbnail_url && (
              <div className="mt-4 flex items-center gap-4">
                <img
                  src={form.thumbnail_url}
                  alt="Thumbnail preview"
                  className="h-20 w-36 rounded-lg border border-blue-500/25 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, thumbnail_url: '' }))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            )}
          </div>

          {/* Screenshots Upload */}
          <div className="rounded-xl border border-blue-500/20 bg-navy-950/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Project Screenshots
                </p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Upload one or multiple screenshots for the detail gallery.
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-blue-500/35 bg-blue-600/20 px-4 py-2 text-xs font-semibold text-blue-200 transition hover:bg-blue-600/35">
                {uploadingScreenshots ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                <span>
                  {uploadingScreenshots ? 'Uploading...' : 'Add Screenshots'}
                </span>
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

            {form.screenshots.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.screenshots.map((url) => (
                  <div
                    key={url}
                    className="group relative aspect-video overflow-hidden rounded-lg border border-blue-500/25 bg-navy-900"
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
            )}
          </div>

          {uploadError && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
              {uploadError}
            </div>
          )}

          {submitError && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 text-xs text-rose-200">
              {submitError}
            </div>
          )}

          {/* Action Footer */}
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-blue-500/15 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-xl border border-slate-700 bg-navy-900 px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-navy-800 hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={(e) => handleSubmit(e, 'draft')}
              className="rounded-xl border border-amber-500/35 bg-amber-500/15 px-4 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/25 disabled:opacity-50"
            >
              Save as Draft
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={(e) => handleSubmit(e, 'published')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-500 disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingProject ? 'Save & Publish' : 'Publish Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
