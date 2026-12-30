import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type { ProfileConfig } from '../../types/portfolio';
import { ThemeToggle } from './ThemeToggle';

const NAV_ITEMS = [
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'background', label: 'Experience', href: '#background' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

interface NavbarProps {
  profile?: ProfileConfig;
  isDark: boolean;
  onToggleTheme: () => void;
  onOpenPalette: () => void;
}

export function Navbar({
  profile = PROFILE_CONFIG,
  isDark,
  onToggleTheme,
  onOpenPalette,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);

      const offset = window.scrollY + 160;
      let current = '';
      for (const item of NAV_ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.offsetTop <= offset) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'border-b border-line bg-[var(--bg-nav)] backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      {/* Thin violet scroll-progress bar */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-accent"
      />

      <div className="container-luxury flex items-center justify-between gap-4 py-4">
        <a
          href="#home"
          className="group flex min-w-0 items-center gap-2 text-sm font-semibold text-ink"
        >
          <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-line-strong bg-elevated transition-colors group-hover:border-accent">
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              width={32}
              height={32}
              decoding="async"
              className="h-full w-full object-cover object-top"
            />
          </span>
          <span className="truncate font-display font-semibold tracking-tight text-ink">
            {profile.fullName}
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-2xl border border-line bg-card/80 p-1 backdrop-blur-md lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition-colors duration-200 ${
                  active
                    ? 'bg-accent/15 text-accent-text'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open command palette (Ctrl+K)"
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-line bg-card px-2.5 text-xs font-medium text-muted transition-colors duration-200 hover:border-accent/60 hover:text-ink sm:px-3"
          >
            <Search className="h-3.5 w-3.5 text-accent-text" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted md:inline">
              Ctrl K
            </kbd>
          </button>

          <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />

          <a
            href="#contact"
            className="hidden items-center rounded-xl bg-accent-btn px-4 py-2 text-xs font-semibold text-white transition-colors duration-200 hover:bg-accent-btn-hover sm:inline-flex"
          >
            Contact
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-card text-ink transition-colors hover:border-accent/60 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-line bg-canvas/95 py-4 backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="container-luxury flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = activeId === item.id;
                return (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-accent/15 text-accent-text'
                        : 'text-ink-body hover:bg-elevated hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
