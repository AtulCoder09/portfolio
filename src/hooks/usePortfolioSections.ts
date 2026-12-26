import { useCallback } from 'react';
import type {
  EducationInput,
  EducationRecord,
  ExperienceInput,
  ExperienceRecord,
  SkillCategoryInput,
  SkillCategoryRecord,
} from '../types/portfolio';
import { useOrderedTable } from './useOrderedTable';

function toStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

export function useSkillCategories(mode: 'public' | 'admin') {
  const normalize = useCallback((row: Record<string, unknown>): SkillCategoryRecord => {
    return {
      id: String(row.id),
      title: String(row.title ?? ''),
      description: String(row.description ?? ''),
      skills: toStringArray(row.skills),
      sort_order: typeof row.sort_order === 'number' ? row.sort_order : 0,
      status: row.status === 'published' ? 'published' : 'draft',
      created_at: String(row.created_at ?? ''),
      updated_at: String(row.updated_at ?? ''),
    };
  }, []);

  return useOrderedTable<SkillCategoryRecord, SkillCategoryInput>({
    table: 'skill_categories',
    mode,
    normalize,
  });
}

export function useExperiences(mode: 'public' | 'admin') {
  const normalize = useCallback((row: Record<string, unknown>): ExperienceRecord => {
    return {
      id: String(row.id),
      role: String(row.role ?? ''),
      organization: String(row.organization ?? ''),
      location: String(row.location ?? ''),
      period: String(row.period ?? ''),
      highlights: toStringArray(row.highlights),
      sort_order: typeof row.sort_order === 'number' ? row.sort_order : 0,
      status: row.status === 'published' ? 'published' : 'draft',
      created_at: String(row.created_at ?? ''),
      updated_at: String(row.updated_at ?? ''),
    };
  }, []);

  return useOrderedTable<ExperienceRecord, ExperienceInput>({
    table: 'experiences',
    mode,
    normalize,
  });
}

export function useEducationList(mode: 'public' | 'admin') {
  const normalize = useCallback((row: Record<string, unknown>): EducationRecord => {
    return {
      id: String(row.id),
      degree: String(row.degree ?? ''),
      institution: String(row.institution ?? ''),
      period: String(row.period ?? ''),
      location: String(row.location ?? ''),
      highlights: toStringArray(row.highlights),
      sort_order: typeof row.sort_order === 'number' ? row.sort_order : 0,
      status: row.status === 'published' ? 'published' : 'draft',
      created_at: String(row.created_at ?? ''),
      updated_at: String(row.updated_at ?? ''),
    };
  }, []);

  return useOrderedTable<EducationRecord, EducationInput>({
    table: 'education',
    mode,
    normalize,
  });
}
