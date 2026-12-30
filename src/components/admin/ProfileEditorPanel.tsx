import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Loader2,
  Save,
  Upload,
} from 'lucide-react';
import { uploadFileToBucket } from '../../lib/storage';
import { PROJECT_MEDIA_BUCKET, RESUME_FILES_BUCKET } from '../../lib/supabase';
import { validateImageFile, validatePdfFile } from '../../lib/validation';
import type { ProfileConfig, PublishStatus } from '../../types/portfolio';

interface ProfileEditorPanelProps {
  profile: ProfileConfig;
  profileStatus: PublishStatus;
  onSave: (updated: ProfileConfig, status: PublishStatus) => Promise<void>;
}

export function ProfileEditorPanel({
  profile,
  profileStatus,
  onSave,
}: ProfileEditorPanelProps) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [heroHeadline, setHeroHeadline] = useState(profile.heroHeadline);
  const [tagline, setTagline] = useState(profile.tagline);
  const [availability, setAvailability] = useState(profile.availability);
  const [location, setLocation] = useState(profile.location);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  const [aimsAvatarUrl, setAimsAvatarUrl] = useState(profile.aimsAvatarUrl);
  const [resumeUrl, setResumeUrl] = useState(profile.resumeUrl);
  const [aboutText, setAboutText] = useState(profile.aboutParagraphs.join('\n\n'));
  const [goalsSummary, setGoalsSummary] = useState(profile.goalsSummary);
  const [status, setStatus] = useState<PublishStatus>(profileStatus);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingAims, setUploadingAims] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleImageUpload(
    event: ChangeEvent<HTMLInputElement>,
    target: 'avatar' | 'aims',
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationMsg = validateImageFile(file);
    if (validationMsg) {
      setUploadError(validationMsg);
      return;
    }

    setUploadError(null);
    if (target === 'avatar') setUploadingAvatar(true);
    else setUploadingAims(true);

    try {
      const publicUrl = await uploadFileToBucket(
        file,
        PROJECT_MEDIA_BUCKET,
        'portraits',
        'jpg',
      );
      if (target === 'avatar') setAvatarUrl(publicUrl);
      else setAimsAvatarUrl(publicUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      if (target === 'avatar') setUploadingAvatar(false);
      else setUploadingAims(false);
    }
  }

  async function handleResumeUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationMsg = validatePdfFile(file);
    if (validationMsg) {
      setUploadError(validationMsg);
      return;
    }

    setUploadError(null);
    setUploadingResume(true);
    try {
      const publicUrl = await uploadFileToBucket(
        file,
        RESUME_FILES_BUCKET,
        'resumes',
        'pdf',
      );
      setResumeUrl(publicUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Resume PDF upload failed.');
    } finally {
      setUploadingResume(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (!fullName.trim() || !roleTitle.trim() || !email.trim()) {
      setError('Full name, role title, and email are required.');
      return;
    }

    const paragraphs = aboutText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      await onSave(
        {
          ...profile,
          fullName: fullName.trim(),
          roleTitle: roleTitle.trim(),
          heroHeadline: heroHeadline.trim(),
          tagline: tagline.trim(),
          availability: availability.trim(),
          location: location.trim(),
          email: email.trim(),
          phone: phone.trim(),
          githubUrl: githubUrl.trim(),
          linkedinUrl: linkedinUrl.trim(),
          avatarUrl: avatarUrl.trim(),
          aimsAvatarUrl: aimsAvatarUrl.trim(),
          resumeUrl: resumeUrl.trim(),
          aboutParagraphs: paragraphs.length > 0 ? paragraphs : profile.aboutParagraphs,
          goalsSummary: goalsSummary.trim(),
        },
        status,
      );
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  }

  const inputClasses =
    'mt-2 w-full rounded-xl border border-line bg-elevated px-4 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent';

  return (
    <div className="bento-card p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            About Text, Portraits &amp; Resume PDF
          </h2>
          <p className="mt-1 text-xs text-muted">
            Persists to Supabase (<code className="font-mono">site_profile</code>) and Storage
            buckets (<code className="font-mono">project-media</code>,{' '}
            <code className="font-mono">resume-files</code>).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            Visibility:
          </span>
          {(['published', 'draft'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatus(option)}
              className={`rounded-xl border px-3 py-1.5 font-mono text-xs font-medium capitalize transition-colors ${
                status === option
                  ? option === 'published'
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'border-amber-500/45 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'border-line bg-elevated text-muted hover:text-ink'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-name"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="prof-availability"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Availability Status
            </label>
            <input
              id="prof-availability"
              type="text"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-role"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Hero Subtitle / Role Line
            </label>
            <input
              id="prof-role"
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="prof-headline"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Hero Headline
            </label>
            <input
              id="prof-headline"
              type="text"
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prof-tagline"
            className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
          >
            Hero Introduction
          </label>
          <textarea
            id="prof-tagline"
            rows={2}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div>
          <label
            htmlFor="prof-about"
            className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
          >
            About Text (separate paragraphs with a blank line)
          </label>
          <textarea
            id="prof-about"
            rows={5}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className={inputClasses}
          />
        </div>

        <div>
          <label
            htmlFor="prof-goals"
            className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
          >
            Goals Summary (2–3 short lines)
          </label>
          <textarea
            id="prof-goals"
            rows={2}
            value={goalsSummary}
            onChange={(e) => setGoalsSummary(e.target.value)}
            className={inputClasses}
          />
        </div>

        {/* Image & Resume PDF Uploads */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4 rounded-xl border border-line bg-elevated p-4">
            <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent-text">
              Profile Photographs (Supabase Storage)
            </p>

            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={avatarUrl}
                  alt="Primary portrait preview"
                  className="h-14 w-14 shrink-0 rounded-xl border border-line-strong object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">Navbar Photo</p>
                  <p className="max-w-[180px] truncate font-mono text-[11px] text-muted">
                    {avatarUrl}
                  </p>
                </div>
              </div>

              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-card px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent-text">
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-accent-text" />
                )}
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => handleImageUpload(e, 'avatar')}
                  disabled={uploadingAvatar}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={aimsAvatarUrl}
                  alt="About portrait preview"
                  className="h-14 w-14 shrink-0 rounded-xl border border-line-strong object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink">About Photo</p>
                  <p className="max-w-[180px] truncate font-mono text-[11px] text-muted">
                    {aimsAvatarUrl}
                  </p>
                </div>
              </div>

              <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-line-strong bg-card px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent-text">
                {uploadingAims ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-accent-text" />
                )}
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => handleImageUpload(e, 'aims')}
                  disabled={uploadingAims}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-line bg-elevated p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-accent-text" />
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-accent-text">
                  Resume PDF (Storage + Preview)
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-accent-btn px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-accent-btn-hover">
                {uploadingResume ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{uploadingResume ? 'Uploading...' : 'Upload PDF'}</span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleResumeUpload}
                  disabled={uploadingResume}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                aria-label="Resume PDF URL"
                className="w-full rounded-xl border border-line bg-card px-3 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none"
              />
              {resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-line-strong bg-card px-3 py-2 text-xs font-medium text-accent-text transition-colors hover:border-accent/60"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open</span>
                </a>
              ) : null}
            </div>

            {resumeUrl ? (
              <div className="overflow-hidden rounded-xl border border-line bg-card">
                <iframe src={resumeUrl} title="Resume PDF Preview" className="h-44 w-full" />
              </div>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="prof-email"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Public Email
            </label>
            <input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="prof-phone"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Phone
            </label>
            <input
              id="prof-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="prof-location"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              Location
            </label>
            <input
              id="prof-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-github"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              GitHub URL
            </label>
            <input
              id="prof-github"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className={inputClasses}
            />
          </div>

          <div>
            <label
              htmlFor="prof-linkedin"
              className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
            >
              LinkedIn URL
            </label>
            <input
              id="prof-linkedin"
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className={inputClasses}
            />
          </div>
        </div>

        {uploadError ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-800 dark:text-rose-200"
          >
            {uploadError}
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-800 dark:text-rose-200"
          >
            {error}
          </div>
        ) : null}

        {saved ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-200"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>Profile, media, and visibility saved to Supabase.</span>
          </div>
        ) : null}

        <div className="flex justify-end border-t border-line pt-6">
          <button
            type="submit"
            disabled={saving || uploadingAvatar || uploadingAims || uploadingResume}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-btn px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-btn-hover disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
