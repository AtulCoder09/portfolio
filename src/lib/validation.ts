import type { ProjectFormInput } from '../types/portfolio';

export const PROJECT_CATEGORIES = [
  'Business Intelligence',
  'Data Analytics',
  'ETL & Data Engineering',
  'SQL & Data Modeling',
  'Python & EDA',
  'Full-Stack',
  'Frontend',
  'Other',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function isValidHttpUrl(value: string): boolean {
  if (!value.trim()) return true; // Optional URL fields may be blank
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `"${file.name}" must be a JPEG, PNG, WebP, or GIF image.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 5 MB file size limit.`;
  }
  return null;
}

export function validatePdfFile(file: File): string | null {
  if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    return `"${file.name}" must be a PDF file.`;
  }
  if (file.size > MAX_PDF_SIZE_BYTES) {
    return `"${file.name}" exceeds the 10 MB PDF size limit.`;
  }
  return null;
}

export interface ProjectValidationErrors {
  title?: string;
  description?: string;
  category?: string;
  technologies?: string;
  github_url?: string;
  live_url?: string;
  completion_date?: string;
}

export function validateProjectForm(input: ProjectFormInput): ProjectValidationErrors {
  const errors: ProjectValidationErrors = {};

  if (input.title.trim().length < 2) {
    errors.title = 'Project title must be at least 2 characters.';
  } else if (input.title.trim().length > 120) {
    errors.title = 'Project title must be under 120 characters.';
  }

  if (input.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }

  if (!input.category.trim()) {
    errors.category = 'Please select or enter a project category.';
  }

  if (input.technologies.length === 0) {
    errors.technologies = 'Add at least one technology used in this project.';
  }

  if (input.github_url.trim() && !isValidHttpUrl(input.github_url)) {
    errors.github_url = 'Enter a valid GitHub URL starting with https:// or http://.';
  }

  if (input.live_url.trim() && !isValidHttpUrl(input.live_url)) {
    errors.live_url = 'Enter a valid Live URL starting with https:// or http://.';
  }

  if (input.completion_date.trim()) {
    const timestamp = Date.parse(input.completion_date);
    if (Number.isNaN(timestamp)) {
      errors.completion_date = 'Enter a valid completion date.';
    }
  }

  return errors;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export function validateContactForm(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): ContactValidationErrors {
  const errors: ContactValidationErrors = {};

  if (data.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(data.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (data.subject.trim().length < 2) {
    errors.subject = 'Please enter a subject.';
  }

  if (data.message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters.';
  }

  return errors;
}

export function formatDisplayDate(dateStr: string | null): string {
  if (!dateStr) return 'Ongoing / Unspecified';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
