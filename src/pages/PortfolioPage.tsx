import { AboutSection } from '../components/portfolio/AboutSection';
import { ContactSection } from '../components/portfolio/ContactSection';
import { ExperienceEducationSection } from '../components/portfolio/ExperienceEducationSection';
import { HeroSection } from '../components/portfolio/HeroSection';
import { ProjectsSection } from '../components/portfolio/ProjectsSection';
import { SkillsSection } from '../components/portfolio/SkillsSection';
import { BackToTop } from '../components/ui/BackToTop';
import { CursorGlow } from '../components/ui/CursorGlow';
import { Footer } from '../components/ui/Footer';
import { Navbar } from '../components/ui/Navbar';
import {
  useEducationList,
  useExperiences,
  useSkillCategories,
} from '../hooks/usePortfolioSections';
import { useProjects } from '../hooks/useProjects';
import { useSiteProfile } from '../hooks/useSiteProfile';
import { isSupabaseConfigured } from '../lib/supabase';

export function PortfolioPage() {
  const { projects, loading, error } = useProjects({
    mode: 'public',
    enabled: true,
  });
  const { profile } = useSiteProfile('public');
  const skillCategories = useSkillCategories('public');
  const experiences = useExperiences('public');
  const educationList = useEducationList('public');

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
    <div className="bg-editorial-grid min-h-screen text-[#F5F5F5]">
      <CursorGlow />
      <Navbar profile={profile} />
      <main>
        <HeroSection profile={profile} />
        <ProjectsSection projects={projects} loading={loading} error={error} />
        <SkillsSection skillGroups={resolvedSkills} />
        <ExperienceEducationSection
          experiences={resolvedExperiences}
          educationList={resolvedEducation}
        />
        <AboutSection profile={profile} />
        <ContactSection profile={profile} />
      </main>
      <Footer profile={profile} />
      <BackToTop />
    </div>
  );
}
