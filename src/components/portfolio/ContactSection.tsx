import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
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

export function ContactSection({ profile = PROFILE_CONFIG }: { profile?: ProfileConfig }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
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
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  }

  return (
    <section id="contact" className="border-t border-slate-800/80 py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RevealOnScroll>
          <SectionHeader
            index="05"
            eyebrow="Contact"
            title="Have a problem worth solving? Let's connect."
            subtitle="Open to entry-level Data Analyst, BI Developer, and Junior Data Science roles."
          />

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Direct Details & Resume */}
            <div className="min-w-0 space-y-4 lg:col-span-5">
              <div className="surface-card rounded-2xl p-5">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#A78BFA]">
                  Direct Contact
                </p>

                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 rounded-md border border-slate-800 bg-[#0A0A0A] p-3 text-sm">
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex min-w-0 items-center gap-2.5 text-slate-200 transition-colors hover:text-[#A78BFA]"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-[#8B5CF6]" />
                      <span className="truncate">{profile.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-700 bg-[#151515] px-2 py-1 font-mono text-[11px] text-slate-200 transition hover:border-[#8B5CF6]"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5 rounded-md border border-slate-800 bg-[#0A0A0A] p-3 text-sm text-slate-200">
                    <MapPin className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                    <span>{profile.location}</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-800 bg-[#0A0A0A] px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#8B5CF6] hover:text-white"
                  >
                    <LinkedInIcon className="h-4 w-4 text-[#A78BFA]" />
                    LinkedIn
                  </a>
                  <a
                    href={profile.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-800 bg-[#0A0A0A] px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#8B5CF6] hover:text-white"
                  >
                    <GitHubIcon className="h-4 w-4 text-[#8B5CF6]" />
                    GitHub
                  </a>
                </div>
              </div>

              <div className="surface-card rounded-2xl p-5">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate-300">
                  Resume
                </p>
                <p className="mt-1.5 text-sm text-slate-300">
                  Download a PDF copy of my Data Analyst resume.
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2.5">
                  <motion.a
                    whileHover={{ y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    href={profile.resumeUrl}
                    download="Atul-Kankal-Resume.pdf"
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-[#8B5CF6] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#7C3AED]"
                  >
                    <Download className="h-4 w-4" />
                    Download Resume
                  </motion.a>
                  <a
                    href={profile.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-[#0A0A0A] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-[#8B5CF6]"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-[#A78BFA]" />
                    View
                  </a>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="surface-card min-w-0 rounded-lg p-5 sm:p-6 lg:col-span-7">
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
                    />
                    {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-400">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Data Analyst Opportunity or Project Inquiry"
                    className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-rose-400">{errors.subject}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[11px] uppercase tracking-wider text-slate-300"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about the role or analytics problem..."
                    className="mt-1.5 w-full rounded-md border border-slate-800 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder-slate-500 focus:border-[#8B5CF6] focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-rose-400">{errors.message}</p>
                  )}
                </div>

                {submitError && (
                  <div className="rounded-md border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {submitError}
                  </div>
                )}

                {submitted && (
                  <div className="flex items-center gap-2.5 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                    <span>Message sent successfully. Thank you for reaching out.</span>
                  </div>
                )}

                <motion.button
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#8B5CF6] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#7C3AED] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending...' : 'Send Message'}
                </motion.button>
              </form>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
