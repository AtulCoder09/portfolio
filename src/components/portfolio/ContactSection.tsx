import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { validateContactForm, type ContactValidationErrors } from '../../lib/validation';
import type { ProfileConfig } from '../../types/portfolio';
import { GitHubIcon, LinkedInIcon } from '../ui/BrandIcons';
import { RevealOnScroll } from '../ui/RevealOnScroll';
import { SectionHeader } from '../ui/SectionHeader';
import { SpotlightCard } from '../ui/SpotlightCard';

interface ContactSectionProps {
  profile?: ProfileConfig;
  onNotify?: (message: string, tone?: 'success' | 'error') => void;
}

export function ContactSection({ profile = PROFILE_CONFIG, onNotify }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function revalidateField(
    field: keyof ContactValidationErrors,
    next: { name: string; email: string; subject: string; message: string },
  ) {
    if (!hasSubmittedOnce && !errors[field]) return;
    const validationErrors = validateContactForm(next);
    setErrors((prev) => ({ ...prev, [field]: validationErrors[field] }));
  }

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      onNotify?.(`Copied ${profile.email} to clipboard`, 'success');
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      onNotify?.('Could not copy automatically. Please copy the address manually.', 'error');
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setHasSubmittedOnce(true);
    setSubmitError(null);
    setSubmitted(false);

    const validationErrors = validateContactForm({ name, email, subject, message });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    if (!isSupabaseConfigured || !supabase) {
      setSubmitError(`Reach me directly at ${profile.email}.`);
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('contact_messages').insert({
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });
    setSubmitting(false);

    if (error) {
      setSubmitError(error.message);
      return;
    }

    setSubmitted(true);
    setHasSubmittedOnce(false);
    setErrors({});
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  }

  const fieldClasses = (hasError?: string) =>
    `mt-2 w-full rounded-xl border bg-elevated px-4 py-2.5 text-sm text-ink placeholder:text-muted transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
      hasError ? 'border-rose-500/70 focus:border-rose-500' : 'border-line focus:border-accent'
    }`;

  return (
    <section id="contact" className="border-t border-line py-16 sm:py-24">
      <div className="container-luxury">
        <RevealOnScroll>
          <SectionHeader
            index="05"
            eyebrow="Contact"
            title="Have a problem worth solving? Let's connect."
            subtitle="Open to entry-level Data Analyst, BI Developer, and Junior Data Science roles."
          />

          <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch">
            {/* Direct Contact & Resume */}
            <div className="min-w-0 space-y-6 lg:col-span-5">
              <SpotlightCard className="p-6">
                <div className="relative z-10">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-accent-text">
                    Direct Contact
                  </p>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-elevated p-3 text-sm">
                      <a
                        href={`mailto:${profile.email}`}
                        className="flex min-w-0 items-center gap-2.5 text-ink transition-colors hover:text-accent-text"
                      >
                        <Mail className="h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
                        <span className="truncate">{profile.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        aria-label="Copy email address"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line-strong bg-card px-2.5 py-1.5 font-mono text-[11px] font-medium text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
                      >
                        {copiedEmail ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center gap-2.5 rounded-xl border border-line bg-elevated p-3 text-sm text-ink-body">
                      <MapPin className="h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
                      <span>{profile.location}</span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <a
                      href={profile.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-elevated px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
                    >
                      <LinkedInIcon className="h-4 w-4 text-accent-text" />
                      <span>LinkedIn</span>
                    </a>
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-elevated px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
                    >
                      <GitHubIcon className="h-4 w-4 text-accent-text" />
                      <span>GitHub</span>
                    </a>
                  </div>
                </div>
              </SpotlightCard>

              <SpotlightCard className="p-6">
                <div className="relative z-10">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                    Resume
                  </p>
                  <p className="mt-2 text-sm text-ink-body">
                    Download a PDF copy of my Data Analyst resume.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a
                      href={profile.resumeUrl}
                      download="Atul-Kankal-Resume.pdf"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-accent-btn px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-accent-btn-hover"
                    >
                      <Download className="h-4 w-4" />
                      <span>Download Resume</span>
                    </a>
                    <a
                      href={profile.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-elevated px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-accent/60 hover:text-accent-text"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-accent-text" />
                      <span>View</span>
                    </a>
                  </div>
                </div>
              </SpotlightCard>
            </div>

            {/* Contact Form */}
            <SpotlightCard spotlight={false} className="min-w-0 p-6 sm:p-8 lg:col-span-7">
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      onChange={(e) => {
                        const value = e.target.value;
                        setName(value);
                        revalidateField('name', { name: value, email, subject, message });
                      }}
                      placeholder="Your name"
                      className={fieldClasses(errors.name)}
                    />
                    {errors.name ? (
                      <p
                        id="contact-name-error"
                        className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                      >
                        {errors.name}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      onChange={(e) => {
                        const value = e.target.value;
                        setEmail(value);
                        revalidateField('email', { name, email: value, subject, message });
                      }}
                      placeholder="you@company.com"
                      className={fieldClasses(errors.email)}
                    />
                    {errors.email ? (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                      >
                        {errors.email}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSubject(value);
                      revalidateField('subject', { name, email, subject: value, message });
                    }}
                    placeholder="Data Analyst opportunity or project inquiry"
                    className={fieldClasses(errors.subject)}
                  />
                  {errors.subject ? (
                    <p
                      id="contact-subject-error"
                      className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                    >
                      {errors.subject}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'contact-message-error' : undefined}
                    onChange={(e) => {
                      const value = e.target.value;
                      setMessage(value);
                      revalidateField('message', { name, email, subject, message: value });
                    }}
                    placeholder="Tell me about the role or analytics problem..."
                    className={fieldClasses(errors.message)}
                  />
                  {errors.message ? (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-300"
                    >
                      {errors.message}
                    </p>
                  ) : null}
                </div>

                {submitError ? (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-800 dark:text-rose-200"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <span>{submitError}</span>
                  </div>
                ) : null}

                {submitted ? (
                  <div
                    role="status"
                    className="flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>Message sent successfully. Thank you for reaching out.</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent-btn px-6 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent-btn-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            </SpotlightCard>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
