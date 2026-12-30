import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { AboutSection } from '../components/portfolio/AboutSection';
import { ContactSection } from '../components/portfolio/ContactSection';
import { ExperienceEducationSection } from '../components/portfolio/ExperienceEducationSection';
import { HeroSection } from '../components/portfolio/HeroSection';
import { PortfolioChatbot } from '../components/portfolio/PortfolioChatbot';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { SkillsSection } from '../components/portfolio/SkillsSection';
import { TechMarquee } from '../components/portfolio/TechMarquee';
import { BackToTop } from '../components/ui/BackToTop';
import { CommandPalette } from '../components/ui/CommandPalette';
import { CursorGlow } from '../components/ui/CursorGlow';
import { Footer } from '../components/ui/Footer';
import { Navbar } from '../components/ui/Navbar';
import { SectionDots, type SectionDotItem } from '../components/ui/SectionDots';
import { Toast, type ToastMessage } from '../components/ui/Toast';
import {
  useEducationList,
  useExperiences,
  useSkillCategories,
} from '../hooks/usePortfolioSections';
import { useProjects } from '../hooks/useProjects';
import { useSiteProfile } from '../hooks/useSiteProfile';
import { useTheme } from '../hooks/useTheme';
import { FALLBACK_PROJECTS } from '../config/profile';
import { isSupabaseConfigured } from '../lib/supabase';

const SECTION_DOTS: SectionDotItem[] = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'background', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export function PortfolioPage() {
  const { projects, loading, error } = useProjects({
    mode: 'public',
    enabled: true,
  });
  const { profile } = useSiteProfile('public');
  const skillCategories = useSkillCategories('public');
  const experiences = useExperiences('public');
  const educationList = useEducationList('public');
  const { isDark, toggleTheme } = useTheme();
  const prefersReduced = useReducedMotion();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Soft scroll parallax on top ambient violet glow
  const { scrollY } = useScroll();
  const glowY = useTransform(scrollY, [0, 900], [0, 160]);
  const glowOpacity = useTransform(scrollY, [0, 900], [1, 0.3]);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  const handleCopyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      showToast(`Copied ${profile.email} to clipboard`, 'success');
    } catch {
      showToast('Could not copy automatically. Please copy the address manually.', 'error');
    }
  }, [profile.email, showToast]);

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const resolvedProjects =
    isSupabaseConfigured && !error && projects.length > 0 ? projects : FALLBACK_PROJECTS;

  const resolvedSkills =
    isSupabaseConfigured && skillCategories.items.length > 0
      ? skillCategories.items
      : profile.skillGroups;

  const resolvedExperiences =
    isSupabaseConfigured && experiences.items.length > 0
      ? experiences.items
      : profile.experience;

  const resolvedEducation =
    isSupabaseConfigured && educationList.items.length > 0
      ? educationList.items
      : profile.education;

  return (
    <div className="bg-editorial-grid relative min-h-screen overflow-x-clip text-ink-body">
      {/* Skip-to-content link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-accent-btn focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      {/* Soft parallax background glow */}
      <motion.div
        aria-hidden="true"
        style={prefersReduced ? undefined : { y: glowY, opacity: glowOpacity }}
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[520px] bg-[radial-gradient(ellipse_72%_62%_at_50%_-8%,var(--radial-glow),transparent_72%)]"
      />

      <CursorGlow />

      <div className="relative z-10">
        <Navbar
          profile={profile}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenPalette={() => setPaletteOpen(true)}
        />
        <main id="main-content">
          <HeroSection profile={profile} />
          <TechMarquee skillGroups={resolvedSkills} />
          <ProjectsSection projects={projects} loading={loading} error={error} />
          <SkillsSection skillGroups={resolvedSkills} />
          <ExperienceEducationSection
            experiences={resolvedExperiences}
            educationList={resolvedEducation}
          />
          <AboutSection profile={profile} />
          <ContactSection profile={profile} onNotify={showToast} />
        </main>
        <Footer profile={profile} />
      </div>

      <SectionDots sections={SECTION_DOTS} />
      <BackToTop />

      <PortfolioChatbot
        profile={profile}
        projects={resolvedProjects}
        skillGroups={resolvedSkills}
        experiences={resolvedExperiences}
        educationList={resolvedEducation}
        onCopyEmail={handleCopyEmail}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        profile={profile}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        onCopyEmail={handleCopyEmail}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
