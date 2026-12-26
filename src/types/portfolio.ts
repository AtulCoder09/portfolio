export type PublishStatus = 'draft' | 'published';
export type ProjectStatus = PublishStatus;

export interface Project {
  id: string;
  title: string;
  description: string;
  key_finding: string | null;
  category: string;
  technologies: string[];
  github_url: string | null;
  live_url: string | null;
  thumbnail_url: string | null;
  screenshots: string[];
  completion_date: string | null;
  sort_order: number;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
}

export interface ProjectFormInput {
  title: string;
  description: string;
  key_finding: string;
  category: string;
  technologies: string[];
  github_url: string;
  live_url: string;
  thumbnail_url: string;
  screenshots: string[];
  completion_date: string;
  sort_order?: number;
  status: ProjectStatus;
}

export interface SkillCategoryRecord {
  id: string;
  title: string;
  description: string;
  skills: string[];
  sort_order: number;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
}

export interface SkillCategoryInput {
  title: string;
  description: string;
  skills: string[];
  sort_order?: number;
  status: PublishStatus;
}

export interface ExperienceRecord {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
  sort_order: number;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
}

export interface ExperienceInput {
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
  sort_order?: number;
  status: PublishStatus;
}

export interface EducationRecord {
  id: string;
  degree: string;
  institution: string;
  period: string;
  location: string;
  highlights: string[];
  sort_order: number;
  status: PublishStatus;
  created_at: string;
  updated_at: string;
}

export interface EducationInput {
  degree: string;
  institution: string;
  period: string;
  location: string;
  highlights: string[];
  sort_order?: number;
  status: PublishStatus;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface SkillGroup {
  id?: string;
  title: string;
  description: string;
  skills: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  location?: string;
  highlights: string[];
  isPlaceholder?: boolean;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  isPlaceholder?: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface AimItem {
  code: string;
  horizon: string;
  title: string;
  description: string;
  focusTags: string[];
}

export interface ProfileConfig {
  fullName: string;
  roleTitle: string;
  heroHeadline: string;
  avatarUrl: string;
  aimsAvatarUrl: string;
  headlineBadges: string[];
  tagline: string;
  location: string;
  email: string;
  phone: string;
  availability: string;
  aboutParagraphs: string[];
  goalsSummary: string;
  aims: AimItem[];
  experience: ExperienceItem[];
  githubUrl: string;
  linkedinUrl: string;
  resumeUrl: string;
  resumeUpdatedAt: string;
  skillGroups: SkillGroup[];
  education: EducationItem[];
  certifications: CertificationItem[];
}
