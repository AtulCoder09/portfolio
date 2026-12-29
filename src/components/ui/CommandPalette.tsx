import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type { ProfileConfig } from '../../types/portfolio';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';

interface CommandAction {
  id: string;
  label: string;
  group: 'Navigate' | 'Links' | 'Actions';
  keywords: string;
  shortcut?: string;
  icon: typeof ArrowDownRight;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  profile: ProfileConfig;
  isDark: boolean;
  onToggleTheme: () => void;
  onCopyEmail: () => void;
}

export function CommandPalette({
  open,
  onClose,
  profile,
  isDark,
  onToggleTheme,
  onCopyEmail,
}: CommandPaletteProps) {
  const prefersReduced = useReducedMotion();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const jump = (id: string) => () => {
      onClose();
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    };

    const openExternal = (url: string) => () => {
      onClose();
      window.open(url, '_blank', 'noopener,noreferrer');
    };

    const downloadResume = () => {
      onClose();
      const link = document.createElement('a');
      link.href = profile.resumeUrl;
      link.download = 'Atul-Kankal-Resume.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    return [
      { id: 'sec-home', label: 'Home', group: 'Navigate', keywords: 'top hero intro start', icon: ArrowDownRight, run: jump('home') },
      { id: 'sec-projects', label: 'Projects', group: 'Navigate', keywords: 'work portfolio case studies sql bi', icon: ArrowDownRight, run: jump('projects') },
      { id: 'sec-skills', label: 'Skills', group: 'Navigate', keywords: 'toolkit tools python power bi tableau excel', icon: ArrowDownRight, run: jump('skills') },
      { id: 'sec-background', label: 'Experience & Education', group: 'Navigate', keywords: 'timeline career college degree excelr', icon: ArrowDownRight, run: jump('background') },
      { id: 'sec-about', label: 'About', group: 'Navigate', keywords: 'bio story stats goals photo', icon: ArrowDownRight, run: jump('about') },
      { id: 'sec-contact', label: 'Contact', group: 'Navigate', keywords: 'email form message hire', icon: ArrowDownRight, run: jump('contact') },
      { id: 'link-resume-view', label: 'Open Resume (PDF)', group: 'Links', keywords: 'cv resume pdf view', shortcut: 'PDF', icon: FileText, run: openExternal(profile.resumeUrl) },
      { id: 'link-resume-dl', label: 'Download Resume', group: 'Links', keywords: 'cv save download pdf', icon: Download, run: downloadResume },
      { id: 'link-github', label: 'Open GitHub', group: 'Links', keywords: 'code repos source AtulCoder09', shortcut: 'Ext', icon: GitHubIcon as typeof ArrowDownRight, run: openExternal(profile.githubUrl) },
      { id: 'link-linkedin', label: 'Open LinkedIn', group: 'Links', keywords: 'profile network social atulkankal09', shortcut: 'Ext', icon: LinkedInIcon as typeof ArrowDownRight, run: openExternal(profile.linkedinUrl) },
      {
        id: 'act-copy-email',
        label: `Copy Email (${profile.email})`,
        group: 'Actions',
        keywords: 'mail clipboard copy address',
        icon: Copy,
        run: () => {
          onClose();
          onCopyEmail();
        },
      },
      {
        id: 'act-theme',
        label: isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        group: 'Actions',
        keywords: 'theme dark light appearance toggle',
        icon: isDark ? Sun : Moon,
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
    ];
  }, [isDark, onClose, onCopyEmail, onToggleTheme, prefersReduced, profile]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (action) =>
        action.label.toLowerCase().includes(q) ||
        action.group.toLowerCase().includes(q) ||
        action.keywords.toLowerCase().includes(q),
    );
  }, [actions, query]);

  useEffect(() => {
    if (!open) return;

    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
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
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      setQuery('');
      setActiveIndex(0);
      openerRef.current?.focus();
    };
  }, [open, onClose]);

  const safeActiveIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (filtered.length > 0) setActiveIndex((prev) => (prev + 1) % filtered.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      }
    } else if (event.key === 'Enter' && filtered[safeActiveIndex]) {
      event.preventDefault();
      filtered[safeActiveIndex].run();
    }
  }

  const groups: CommandAction['group'][] = ['Navigate', 'Links', 'Actions'];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-sm sm:pt-[15vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-line-strong bg-card shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-accent-text" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                placeholder="Jump to section or open link..."
                aria-label="Search commands"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="rounded-lg border border-line bg-elevated p-1.5 text-muted transition-colors hover:border-accent/60 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-[70vh] overflow-y-auto p-2" role="listbox" aria-label="Commands">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted">
                  No matching commands for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                groups.map((group) => {
                  const items = filtered.filter((item) => item.group === group);
                  if (items.length === 0) return null;
                  return (
                    <div key={group} className="mb-2 last:mb-0">
                      <p className="px-3 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                        {group}
                      </p>
                      {items.map((item) => {
                        const globalIdx = filtered.findIndex((f) => f.id === item.id);
                        const selected = globalIdx === safeActiveIndex;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onMouseEnter={() => setActiveIndex(globalIdx)}
                            onClick={item.run}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                              selected
                                ? 'bg-accent/15 text-ink'
                                : 'text-ink-body hover:bg-elevated hover:text-ink'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <Icon
                                className={`h-4 w-4 shrink-0 ${
                                  selected ? 'text-accent-text' : 'text-muted'
                                }`}
                              />
                              <span className="truncate font-medium">{item.label}</span>
                            </span>
                            {item.shortcut ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted">
                                {item.shortcut === 'Ext' ? (
                                  <ExternalLink className="h-2.5 w-2.5" />
                                ) : null}
                                {item.shortcut}
                              </span>
                            ) : null}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-line bg-elevated/60 px-4 py-2 font-mono text-[11px] text-muted">
              <span>↑↓ Navigate · ↵ Open</span>
              <span>Esc to close</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
