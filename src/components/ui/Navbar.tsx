import { useEffect, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { PROFILE_CONFIG } from '../../config/profile';
import type { ProfileConfig } from '../../types/portfolio';

const NAV_ITEMS = [
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'background', label: 'Experience & Education', href: '#background' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Navbar({ profile = PROFILE_CONFIG }: { profile?: ProfileConfig }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);

      const offset = window.scrollY + 140;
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
      className={`sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-slate-800/90 bg-[#0A0A0A]/85 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      {/* Thin scroll-progress bar */}
      <motion.div
        style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-[#8B5CF6]"
      />

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="#home"
          className="group flex min-w-0 items-center gap-2.5 text-sm font-semibold text-[#F5F5F5]"
        >
          <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full border border-slate-700 bg-[#151515] transition-colors group-hover:border-[#8B5CF6]">
            <img
              src={profile.avatarUrl}
              alt={profile.fullName}
              className="h-full w-full object-cover object-top"
            />
          </span>
          <span className="truncate font-semibold tracking-tight text-[#F5F5F5]">
            {profile.fullName}
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#151515] text-[#A78BFA]'
                    : 'text-slate-300 hover:text-[#F5F5F5]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="hidden items-center lg:flex">
          <motion.a
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.18 }}
            href="#contact"
            className="rounded-md bg-[#8B5CF6] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7C3AED]"
          >
            Contact
          </motion.a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-700 bg-[#151515] px-2.5 py-2 text-xs font-semibold text-[#F5F5F5] lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>Menu</span>
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-[#0A0A0A]/95 px-4 py-3.5 backdrop-blur-md lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#151515] text-[#A78BFA]'
                      : 'text-slate-200 hover:bg-[#151515] hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
