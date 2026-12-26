import { useCallback, useEffect, useState } from 'react';
import { deleteBucketFilesByUrls, uploadFileToBucket } from '../lib/storage';
import { isSupabaseConfigured, PROJECT_MEDIA_BUCKET, supabase } from '../lib/supabase';
import type { Project, ProjectFormInput, ProjectStatus } from '../types/portfolio';

interface UseProjectsOptions {
  mode: 'public' | 'admin';
  enabled?: boolean;
}

function normalizeProject(row: Record<string, unknown>): Project {
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    key_finding: row.key_finding ? String(row.key_finding) : null,
    category: String(row.category ?? 'Other'),
    technologies: Array.isArray(row.technologies) ? row.technologies.map(String) : [],
    github_url: row.github_url ? String(row.github_url) : null,
    live_url: row.live_url ? String(row.live_url) : null,
    thumbnail_url: row.thumbnail_url ? String(row.thumbnail_url) : null,
    screenshots: Array.isArray(row.screenshots) ? row.screenshots.map(String) : [],
    completion_date: row.completion_date ? String(row.completion_date) : null,
    sort_order: typeof row.sort_order === 'number' ? row.sort_order : 0,
    status: row.status === 'published' ? 'published' : 'draft',
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  };
}

export function useProjects({ mode, enabled = true }: UseProjectsOptions) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(
    () => Boolean(enabled && isSupabaseConfigured && supabase),
  );
  const [error, setError] = useState<string | null>(null);

  const queryProjects = useCallback(async () => {
    if (!enabled || !isSupabaseConfigured || !supabase) {
      return { items: [] as Project[], errorMessage: null as string | null };
    }

    let query = supabase
      .from('projects')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('completion_date', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false });

    if (mode === 'public') {
      query = query.eq('status', 'published');
    }

    const { data, error: fetchError } = await query;

    if (fetchError) {
      return { items: [] as Project[], errorMessage: fetchError.message };
    }

    return {
      items: (data ?? []).map((row) => normalizeProject(row as Record<string, unknown>)),
      errorMessage: null as string | null,
    };
  }, [enabled, mode]);

  const fetchProjects = useCallback(async () => {
    if (!enabled || !isSupabaseConfigured || !supabase) {
      setProjects([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const { items, errorMessage } = await queryProjects();
    if (errorMessage) {
      setError(errorMessage);
    } else {
      setProjects(items);
    }
    setLoading(false);
  }, [enabled, queryProjects]);

  useEffect(() => {
    if (!enabled || !isSupabaseConfigured || !supabase) return;
    let active = true;

    queryProjects().then(({ items, errorMessage }) => {
      if (!active) return;
      if (errorMessage) {
        setError(errorMessage);
      } else {
        setProjects(items);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [enabled, queryProjects]);

  useEffect(() => {
    if (!enabled || !isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel(`projects-changes-${mode}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'projects' },
        () => {
          fetchProjects();
        },
      )
      .subscribe();

    return () => {
      supabase?.removeChannel(channel);
    };
  }, [enabled, fetchProjects, mode]);

  const uploadMediaFile = useCallback(async (file: File, folder: 'thumbnails' | 'screenshots') => {
    return uploadFileToBucket(file, PROJECT_MEDIA_BUCKET, folder, 'png');
  }, []);

  const createProject = useCallback(
    async (input: ProjectFormInput): Promise<Project> => {
      if (!supabase) throw new Error('Supabase is not configured.');

      const nextOrder =
        typeof input.sort_order === 'number'
          ? input.sort_order
          : projects.reduce((max, item) => Math.max(max, item.sort_order), -1) + 1;

      const payload = {
        title: input.title.trim(),
        description: input.description.trim(),
        key_finding: input.key_finding.trim() || null,
        category: input.category.trim(),
        technologies: input.technologies,
        github_url: input.github_url.trim() || null,
        live_url: input.live_url.trim() || null,
        thumbnail_url: input.thumbnail_url.trim() || null,
        screenshots: input.screenshots,
        completion_date: input.completion_date.trim() || null,
        sort_order: nextOrder,
        status: input.status,
      };

      const { data, error: insertError } = await supabase
        .from('projects')
        .insert(payload)
        .select('*')
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      const created = normalizeProject(data as Record<string, unknown>);
      setProjects((prev) => [...prev, created]);
      return created;
    },
    [projects],
  );

  const updateProject = useCallback(
    async (id: string, input: ProjectFormInput): Promise<Project> => {
      if (!supabase) throw new Error('Supabase is not configured.');

      const payload = {
        title: input.title.trim(),
        description: input.description.trim(),
        key_finding: input.key_finding.trim() || null,
        category: input.category.trim(),
        technologies: input.technologies,
        github_url: input.github_url.trim() || null,
        live_url: input.live_url.trim() || null,
        thumbnail_url: input.thumbnail_url.trim() || null,
        screenshots: input.screenshots,
        completion_date: input.completion_date.trim() || null,
        status: input.status,
      };

      const { data, error: updateError } = await supabase
        .from('projects')
        .update(payload)
        .eq('id', id)
        .select('*')
        .single();

      if (updateError) {
        throw new Error(updateError.message);
      }

      const updated = normalizeProject(data as Record<string, unknown>);
      setProjects((prev) => prev.map((item) => (item.id === id ? updated : item)));
      return updated;
    },
    [],
  );

  const toggleProjectStatus = useCallback(async (project: Project): Promise<Project> => {
    if (!supabase) throw new Error('Supabase is not configured.');
    const nextStatus: ProjectStatus = project.status === 'published' ? 'draft' : 'published';

    const { data, error: updateError } = await supabase
      .from('projects')
      .update({ status: nextStatus })
      .eq('id', project.id)
      .select('*')
      .single();

    if (updateError) {
      throw new Error(updateError.message);
    }

    const updated = normalizeProject(data as Record<string, unknown>);
    setProjects((prev) => prev.map((item) => (item.id === project.id ? updated : item)));
    return updated;
  }, []);

  const reorderProject = useCallback(
    async (id: string, direction: 'up' | 'down'): Promise<void> => {
      if (!supabase) throw new Error('Supabase is not configured.');

      const index = projects.findIndex((item) => item.id === id);
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (index === -1 || targetIndex < 0 || targetIndex >= projects.length) return;

      const reordered = [...projects];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);

      // Persist clean sequential sort_order values
      const updates = reordered.map((item, idx) =>
        supabase!.from('projects').update({ sort_order: idx }).eq('id', item.id),
      );
      const results = await Promise.all(updates);
      const failed = results.find((res) => res.error);
      if (failed?.error) {
        throw new Error(failed.error.message);
      }

      setProjects(reordered.map((item, idx) => ({ ...item, sort_order: idx })));
    },
    [projects],
  );

  const deleteProject = useCallback(async (project: Project): Promise<void> => {
    if (!supabase) throw new Error('Supabase is not configured.');

    const { error: deleteError } = await supabase.from('projects').delete().eq('id', project.id);

    if (deleteError) {
      throw new Error(deleteError.message);
    }

    const mediaToClean = [
      ...(project.thumbnail_url ? [project.thumbnail_url] : []),
      ...project.screenshots,
    ];
    await deleteBucketFilesByUrls(mediaToClean, PROJECT_MEDIA_BUCKET);

    setProjects((prev) => prev.filter((item) => item.id !== project.id));
  }, []);

  return {
    projects,
    loading,
    error,
    refetch: fetchProjects,
    uploadMediaFile,
    createProject,
    updateProject,
    toggleProjectStatus,
    reorderProject,
    deleteProject,
  };
}
