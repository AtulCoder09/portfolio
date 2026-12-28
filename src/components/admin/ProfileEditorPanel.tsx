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

  return (
    <div className="surface-card rounded-lg p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-lg font-bold text-[#F5F5F5]">
            About Text, Portraits &amp; Resume PDF
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Persists to Supabase (<code className="font-mono">site_profile</code>) and Storage
            buckets (<code className="font-mono">project-media</code>,{' '}
            <code className="font-mono">resume-files</code>).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase text-slate-400">Visibility:</span>
          {(['published', 'draft'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setStatus(option)}
              className={`rounded-md border px-3 py-1.5 font-mono text-xs capitalize transition ${
                status === option
                  ? option === 'published'
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                  : 'border-slate-800 bg-[#0A0A0A] text-slate-400'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-name"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Full Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-availability"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Availability Status
            </label>
            <input
              id="prof-availability"
              type="text"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-role"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Hero Subtitle / Role Line
            </label>
            <input
              id="prof-role"
              type="text"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-headline"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Hero Headline
            </label>
            <input
              id="prof-headline"
              type="text"
              value={heroHeadline}
              onChange={(e) => setHeroHeadline(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="prof-tagline"
            className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
          >
            Hero Introduction
          </label>
          <textarea
            id="prof-tagline"
            rows={2}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prof-about"
            className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
          >
            About Text (separate paragraphs with a blank line)
          </label>
          <textarea
            id="prof-about"
            rows={5}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="prof-goals"
            className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
          >
            Goals Summary (2–3 short lines)
          </label>
          <textarea
            id="prof-goals"
            rows={2}
            value={goalsSummary}
            onChange={(e) => setGoalsSummary(e.target.value)}
            className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
          />
        </div>

        {/* Image & Resume PDF Uploads with Live Preview */}
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Portrait Image Uploads */}
          <div className="space-y-4 rounded-lg border border-slate-800 bg-[#0A0A0A] p-4">
            <p className="font-mono text-xs uppercase tracking-wider text-violet-300">
              Profile Photographs (Supabase Storage)
            </p>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={avatarUrl}
                  alt="Primary portrait preview"
                  className="h-14 w-14 rounded-md border border-slate-700 object-cover object-top"
                />
                <div>
                  <p className="text-xs font-semibold text-white">About / Navbar Photo</p>
                  <p className="max-w-[180px] truncate font-mono text-[11px] text-slate-400">
                    {avatarUrl}
                  </p>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#111111] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#8B5CF6]">
                {uploadingAvatar ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-[#8B5CF6]" />
                )}
                Upload
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => handleImageUpload(e, 'avatar')}
                  disabled={uploadingAvatar}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-slate-800/80 pt-4">
              <div className="flex items-center gap-3">
                <img
                  src={aimsAvatarUrl}
                  alt="Vision and aims portrait preview"
                  className="h-14 w-14 rounded-md border border-slate-700 object-cover object-top"
                />
                <div>
                  <p className="text-xs font-semibold text-white">Vision &amp; Aims Photo</p>
                  <p className="max-w-[180px] truncate font-mono text-[11px] text-slate-400">
                    {aimsAvatarUrl}
                  </p>
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-[#111111] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-[#8B5CF6]">
                {uploadingAims ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-[#8B5CF6]" />
                )}
                Upload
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

          {/* Resume PDF Upload & Live Preview */}
          <div className="space-y-3 rounded-lg border border-slate-800 bg-[#0A0A0A] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-violet-400" />
                <p className="font-mono text-xs uppercase tracking-wider text-violet-300">
                  Resume PDF (Storage + Preview)
                </p>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#8B5CF6] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#7C3AED]">
                {uploadingResume ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {uploadingResume ? 'Uploading...' : 'Upload PDF'}
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleResumeUpload}
                  disabled={uploadingResume}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                aria-label="Resume PDF URL"
                className="w-full rounded-md border border-slate-800 bg-[#111111] px-3 py-1.5 font-mono text-xs text-slate-200 focus:border-[#8B5CF6] focus:outline-none"
              />
              {resumeUrl && (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-700 bg-[#111111] px-2.5 py-1.5 text-xs text-violet-300 hover:border-[#8B5CF6]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open
                </a>
              )}
            </div>

            {resumeUrl && (
              <div className="overflow-hidden rounded-md border border-slate-800 bg-[#111111]">
                <iframe
                  src={resumeUrl}
                  title="Resume PDF Preview"
                  className="h-44 w-full"
                />
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="prof-email"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Public Email
            </label>
            <input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-phone"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Phone
            </label>
            <input
              id="prof-phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-location"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Location
            </label>
            <input
              id="prof-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-github"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              GitHub URL
            </label>
            <input
              id="prof-github"
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-linkedin"
              className="block font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              LinkedIn URL
            </label>
            <input
              id="prof-linkedin"
              type="url"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className="mt-2 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-4 py-2.5 text-sm text-white focus:border-[#8B5CF6] focus:outline-none"
            />
          </div>
        </div>

        {uploadError && (
          <div className="rounded-md border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {uploadError}
          </div>
        )}

        {error && (
          <div className="rounded-md border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        {saved && (
          <div className="flex items-center gap-2 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>Profile, media, and visibility saved to Supabase.</span>
          </div>
        )}

        <div className="flex justify-end border-t border-slate-800/80 pt-5">
          <button
            type="submit"
            disabled={saving || uploadingAvatar || uploadingAims || uploadingResume}
            className="inline-flex items-center gap-2 rounded-md bg-[#8B5CF6] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
