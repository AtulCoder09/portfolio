import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  Copy,
  Download,
  ExternalLink,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import type {
  EducationItem,
  ExperienceItem,
  ProfileConfig,
  Project,
  SkillGroup,
} from '../../types/portfolio';

interface ChatAction {
  label: string;
  href?: string;
  external?: boolean;
  download?: string;
  scrollTo?: string;
  copyEmail?: boolean;
}

interface ChatMessage {
  id: number;
  sender: 'bot' | 'user';
  text: string;
  actions?: ChatAction[];
}

interface PortfolioChatbotProps {
  profile: ProfileConfig;
  projects: Project[];
  skillGroups: SkillGroup[];
  experiences: ExperienceItem[];
  educationList: EducationItem[];
  onCopyEmail: () => void;
}

const QUICK_PROMPTS = [
  'Show projects',
  'Skills & tools',
  'Experience',
  'Education',
  'Resume',
  'Contact',
] as const;

function buildReply(
  query: string,
  profile: ProfileConfig,
  projects: Project[],
  skillGroups: SkillGroup[],
  experiences: ExperienceItem[],
  educationList: EducationItem[],
): { text: string; actions?: ChatAction[] } {
  const q = query.trim().toLowerCase();

  // Specific project lookups first
  const matchedProject = projects.find((project) => {
    const title = project.title.toLowerCase();
    const firstWord = title.split(/[\s–-]+/)[0];
    if (q.includes('hr') || q.includes('attrition') || q.includes('proxima')) {
      return title.includes('hr') || title.includes('attrition');
    }
    if (q.includes('churn') || q.includes('telecom')) {
      return title.includes('churn');
    }
    if (q.includes('olist') || q.includes('azure') || q.includes('migration') || q.includes('etl') || q.includes('parquet')) {
      return title.includes('azure') || title.includes('migration');
    }
    if (q.includes('solidguard')) {
      return title.includes('solidguard');
    }
    if (q.includes('aqi') || q.includes('air quality') || q.includes('esp32')) {
      return title.includes('aqi') || title.includes('air quality');
    }
    if (q.includes('stress')) {
      return title.includes('stress');
    }
    return firstWord.length >= 4 && q.includes(firstWord);
  });

  if (matchedProject && !q.includes('all projects') && !q.includes('show projects') && !q.includes('list projects')) {
    const lines = [
      `${matchedProject.title} (${matchedProject.category})`,
      '',
      matchedProject.description,
    ];
    if (matchedProject.key_finding?.trim()) {
      lines.push('', `Key Finding: ${matchedProject.key_finding.trim()}`);
    }
    if (matchedProject.technologies.length > 0) {
      lines.push('', `Tools: ${matchedProject.technologies.join(', ')}`);
    }
    const actions: ChatAction[] = [];
    if (matchedProject.github_url) {
      actions.push({ label: 'GitHub Repo', href: matchedProject.github_url, external: true });
    }
    if (matchedProject.live_url) {
      actions.push({ label: 'Live Demo', href: matchedProject.live_url, external: true });
    }
    actions.push({ label: 'View Projects Section', scrollTo: 'projects' });
    return { text: lines.join('\n'), actions };
  }

  // Projects overview
  if (/(project|portfolio|work|build|dashboard|case stud|github repo)/.test(q)) {
    const summary = projects
      .map((p, idx) => `${idx + 1}. ${p.title} (${p.category})`)
      .join('\n');
    return {
      text: `${profile.fullName} has ${projects.length} featured projects:\n\n${summary}\n\nAsk about any project by name (e.g., "HR Attrition", "Customer Churn", "Azure ETL", or "SolidGuard") for details.`,
      actions: [
        { label: 'Jump to Projects', scrollTo: 'projects' },
        { label: 'GitHub Profile', href: profile.githubUrl, external: true },
      ],
    };
  }

  // Resume / CV
  if (/(resume|cv|pdf|download)/.test(q)) {
    return {
      text: `You can view or download ${profile.fullName}'s Data Analyst Resume (PDF) directly below.`,
      actions: [
        {
          label: 'Download Resume',
          href: profile.resumeUrl,
          download: 'Atul-Kankal-Resume.pdf',
        },
        { label: 'Open PDF', href: profile.resumeUrl, external: true },
      ],
    };
  }

  // Contact / hiring / availability
  if (/(contact|email|mail|phone|call|linkedin|github|reach|hire|hiring|job|role|open to|available|relocat|remote|location|where|pune)/.test(q)) {
    return {
      text: `${profile.fullName} is based in ${profile.location} and open to Data Analyst, BI Developer, and Junior Data Science roles.\n\nEmail: ${profile.email}\nPhone: ${profile.phone}`,
      actions: [
        { label: 'Copy Email', copyEmail: true },
        { label: 'Contact Form', scrollTo: 'contact' },
        { label: 'LinkedIn', href: profile.linkedinUrl, external: true },
        { label: 'GitHub', href: profile.githubUrl, external: true },
      ],
    };
  }

  // Skills & tools
  if (/(skill|tool|tech|stack|sql|mysql|python|pandas|numpy|power bi|dax|tableau|excel|stat|cloud|azure|databricks)/.test(q)) {
    const matchedGroup = skillGroups.find((g) => q.includes(g.title.toLowerCase()));
    if (matchedGroup) {
      return {
        text: `${matchedGroup.title}: ${matchedGroup.description}\n\nTools & topics: ${matchedGroup.skills.join(', ')}.`,
        actions: [{ label: 'Jump to Skills', scrollTo: 'skills' }],
      };
    }

    const lines = skillGroups.map((g) => `• ${g.title}: ${g.skills.join(', ')}`).join('\n');
    return {
      text: `Here is ${profile.fullName}'s verified technical toolkit:\n\n${lines}`,
      actions: [{ label: 'Jump to Skills', scrollTo: 'skills' }],
    };
  }

  // Experience
  if (/(experience|intern|trainee|excelr|sanjeev|quality|company|career)/.test(q)) {
    const lines = experiences
      .map((exp) => {
        const periodPart = exp.period ? ` (${exp.period})` : '';
        const topHighlight = exp.highlights[0] ? `\n  ${exp.highlights[0]}` : '';
        return `• ${exp.role} — ${exp.organization}${exp.location ? `, ${exp.location}` : ''}${periodPart}${topHighlight}`;
      })
      .join('\n\n');
    return {
      text: `Experience & training:\n\n${lines}`,
      actions: [{ label: 'View Timeline', scrollTo: 'background' }],
    };
  }

  // Education
  if (/(education|degree|college|university|cgpa|grade|graduate|graduation|b\.?e\.?|mechanical|chikhli|2026)/.test(q)) {
    const lines = educationList
      .map((edu) => {
        const extras = edu.highlights.length > 0 ? ` — ${edu.highlights.join(', ')}` : '';
        return `• ${edu.degree}\n  ${edu.institution}${edu.location ? `, ${edu.location}` : ''}\n  ${edu.period}${extras}`;
      })
      .join('\n\n');
    return {
      text: `Education:\n\n${lines}`,
      actions: [{ label: 'View Education', scrollTo: 'background' }],
    };
  }

  // About / goals / summary
  if (/(about|who|bio|summary|intro|goal|aim|story|background)/.test(q)) {
    return {
      text: `${profile.aboutParagraphs[0]}\n\nGoals: ${profile.goalsSummary}`,
      actions: [
        { label: 'Jump to About', scrollTo: 'about' },
        { label: 'Download Resume', href: profile.resumeUrl, download: 'Atul-Kankal-Resume.pdf' },
      ],
    };
  }

  // Greetings
  if (/^(hi|hello|hey|yo|namaste|good\s+(morning|afternoon|evening)|help)\b/.test(q)) {
    return {
      text: `Hi! I'm ${profile.fullName}'s portfolio assistant. I answer strictly from verified portfolio data — ask me about projects, skills, experience, education, resume, or contact info.`,
      actions: [
        { label: 'View Projects', scrollTo: 'projects' },
        { label: 'Contact Form', scrollTo: 'contact' },
      ],
    };
  }

  // Honest fallback for out-of-scope questions
  return {
    text: `I can only share verified details from ${profile.fullName}'s portfolio (projects, skills, experience, education, resume, and contact info). For anything else, please send a direct message below.`,
    actions: [
      { label: 'Copy Email', copyEmail: true },
      { label: 'Contact Form', scrollTo: 'contact' },
    ],
  };
}

export function PortfolioChatbot({
  profile,
  projects,
  skillGroups,
  experiences,
  educationList,
  onCopyEmail,
}: PortfolioChatbotProps) {
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const nextIdRef = useRef(2);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const makeWelcomeMessage = (): ChatMessage => ({
    id: 1,
    sender: 'bot',
    text: `Hi! Ask me about ${profile.fullName}'s projects, SQL/Python/BI skills, experience, education, resume, or how to get in touch.`,
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeWelcomeMessage()]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [messages, open, prefersReduced]);

  function askQuestion(question: string) {
    const trimmed = question.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: nextIdRef.current++,
      sender: 'user',
      text: trimmed,
    };
    const reply = buildReply(
      trimmed,
      profile,
      projects,
      skillGroups,
      experiences,
      educationList,
    );
    const botMsg: ChatMessage = {
      id: nextIdRef.current++,
      sender: 'bot',
      text: reply.text,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    askQuestion(input);
  }

  function handleAction(action: ChatAction) {
    if (action.copyEmail) {
      onCopyEmail();
      return;
    }
    if (action.scrollTo) {
      const target = document.getElementById(action.scrollTo);
      if (target) {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
      if (window.innerWidth < 640) {
        setOpen(false);
      }
    }
  }

  function handleReset() {
    setMessages([makeWelcomeMessage()]);
    inputRef.current?.focus();
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      <AnimatePresence>
        {open ? (
          <motion.section
            role="dialog"
            aria-modal="false"
            aria-label="Portfolio assistant chat"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[min(520px,calc(100svh-7.5rem))] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-line-strong bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-line bg-elevated/80 px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  width={36}
                  height={36}
                  className="h-9 w-9 shrink-0 rounded-full border border-accent/45 bg-card object-cover object-top"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-ink">
                    Ask about {profile.fullName.split(' ')[0]}
                  </p>
                  <p className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-accent-text">
                    Portfolio Assistant
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset chat"
                  title="Reset chat"
                  className="rounded-lg p-1.5 text-muted transition-colors hover:bg-card hover:text-ink"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    toggleBtnRef.current?.focus();
                  }}
                  aria-label="Close chat"
                  className="rounded-lg p-1.5 text-muted transition-colors hover:bg-card hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Message History */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                      msg.sender === 'user'
                        ? 'rounded-br-sm bg-accent-btn text-white'
                        : 'rounded-bl-sm border border-line bg-elevated text-ink-body'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.actions && msg.actions.length > 0 ? (
                    <div className="mt-2 flex max-w-[92%] flex-wrap gap-1.5">
                      {msg.actions.map((action) =>
                        action.href ? (
                          <a
                            key={action.label}
                            href={action.href}
                            target={action.external ? '_blank' : undefined}
                            rel={action.external ? 'noreferrer' : undefined}
                            download={action.download}
                            className="inline-flex items-center gap-1 rounded-lg border border-accent/35 bg-accent/10 px-2.5 py-1 font-mono text-[11px] font-medium text-accent-text transition-colors hover:bg-accent/20"
                          >
                            {action.download ? (
                              <Download className="h-3 w-3" />
                            ) : (
                              <ExternalLink className="h-3 w-3" />
                            )}
                            <span>{action.label}</span>
                          </a>
                        ) : (
                          <button
                            key={action.label}
                            type="button"
                            onClick={() => handleAction(action)}
                            className="inline-flex items-center gap-1 rounded-lg border border-accent/35 bg-accent/10 px-2.5 py-1 font-mono text-[11px] font-medium text-accent-text transition-colors hover:bg-accent/20"
                          >
                            {action.copyEmail ? (
                              <Copy className="h-3 w-3" />
                            ) : (
                              <ArrowDownRight className="h-3 w-3" />
                            )}
                            <span>{action.label}</span>
                          </button>
                        ),
                      )}
                    </div>
                  ) : null}
                </div>
              ))}
              <div ref={scrollEndRef} />
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex gap-1.5 overflow-x-auto border-t border-line bg-card/70 px-3 py-2">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => askQuestion(prompt)}
                  className="shrink-0 rounded-full border border-line bg-elevated px-2.5 py-1 font-mono text-[11px] text-ink-body transition-colors hover:border-accent/60 hover:text-accent-text"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-line bg-elevated/50 px-3 py-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about projects, skills, resume..."
                aria-label="Ask the portfolio assistant"
                className="min-w-0 flex-1 rounded-xl border border-line bg-card px-3 py-2 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-sm"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-btn text-white transition-colors hover:bg-accent-btn-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        ref={toggleBtnRef}
        type="button"
        whileHover={prefersReduced ? undefined : { y: -2 }}
        whileTap={prefersReduced ? undefined : { scale: 0.96 }}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={open}
        className="inline-flex h-12 items-center gap-2 rounded-full border border-accent/45 bg-accent-btn px-4 text-xs font-semibold text-white shadow-[0_12px_30px_-10px_rgba(124,58,237,0.75)] transition-colors hover:bg-accent-btn-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {open ? (
          <X className="h-4 w-4" />
        ) : (
          <MessageSquare className="h-4 w-4" />
        )}
        <span className="hidden sm:inline">{open ? 'Close' : 'Chat'}</span>
      </motion.button>
    </div>
  );
}
