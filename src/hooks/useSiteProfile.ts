import { useCallback, useEffect, useState } from 'react';
import { PROFILE_CONFIG } from '../config/profile';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ProfileConfig, PublishStatus } from '../types/portfolio';

function mergeProfile(raw: unknown): ProfileConfig {
  if (!raw || typeof raw !== 'object') return PROFILE_CONFIG;
  const obj = raw as Partial<ProfileConfig>;
  return {
    ...PROFILE_CONFIG,
    ...obj,
    headlineBadges: Array.isArray(obj.headlineBadges)
      ? obj.headlineBadges
      : PROFILE_CONFIG.headlineBadges,
    aboutParagraphs: Array.isArray(obj.aboutParagraphs)
      ? obj.aboutParagraphs
      : PROFILE_CONFIG.aboutParagraphs,
    aims: Array.isArray(obj.aims) ? obj.aims : PROFILE_CONFIG.aims,
    experience: Array.isArray(obj.experience) ? obj.experience : PROFILE_CONFIG.experience,
    skillGroups: Array.isArray(obj.skillGroups) ? obj.skillGroups : PROFILE_CONFIG.skillGroups,
    education: Array.isArray(obj.education) ? obj.education : PROFILE_CONFIG.education,
    certifications: Array.isArray(obj.certifications)
      ? obj.certifications
      : PROFILE_CONFIG.certifications,
  };
}

export function useSiteProfile(mode: 'public' | 'admin' = 'public') {
  const [profile, setProfile] = useState<ProfileConfig>(PROFILE_CONFIG);
  const [profileStatus, setProfileStatus] = useState<PublishStatus>('published');
  const [hasRemoteRecord, setHasRemoteRecord] = useState(false);
  const [loading, setLoading] = useState<boolean>(
    () => Boolean(isSupabaseConfigured && supabase),
  );
  const [error, setError] = useState<string | null>(null);

  const queryProfile = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        data: null as { data: unknown; status?: PublishStatus } | null,
        errorMessage: null as string | null,
      };
    }

    let query = supabase.from('site_profile').select('data, status').eq('id', 'main');
    if (mode === 'public') {
      query = query.eq('status', 'published');
    }

    const { data, error: fetchError } = await query.maybeSingle();
    if (fetchError) {
      return { data: null, errorMessage: fetchError.message };
    }
    return {
      data: data as { data: unknown; status?: PublishStatus } | null,
      errorMessage: null,
    };
  }, [mode]);

  const fetchProfile = useCallback(async () => {
    const { data, errorMessage } = await queryProfile();
    if (errorMessage) {
      setError(errorMessage);
      setLoading(false);
      return;
    }

    if (data?.data) {
      setProfile(mergeProfile(data.data));
      setProfileStatus(data.status === 'draft' ? 'draft' : 'published');
      setHasRemoteRecord(true);
    } else {
      setProfile(PROFILE_CONFIG);
      setHasRemoteRecord(false);
    }
    setError(null);
    setLoading(false);
  }, [queryProfile]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    queryProfile().then(({ data, errorMessage }) => {
      if (!active) return;
      if (errorMessage) {
        setError(errorMessage);
      } else if (data?.data) {
        setProfile(mergeProfile(data.data));
        setProfileStatus(data.status === 'draft' ? 'draft' : 'published');
        setHasRemoteRecord(true);
      }
      setLoading(false);
    });

    const channel = supabase
      .channel(`site-profile-sync-${mode}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_profile' },
        () => {
          fetchProfile();
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase?.removeChannel(channel);
    };
  }, [fetchProfile, mode, queryProfile]);

  const saveProfile = useCallback(
    async (nextProfile: ProfileConfig, status: PublishStatus = 'published') => {
      if (!supabase) throw new Error('Supabase is not configured.');

      const { error: upsertError } = await supabase
        .from('site_profile')
        .upsert({ id: 'main', data: nextProfile, status }, { onConflict: 'id' });

      if (upsertError) {
        throw new Error(upsertError.message);
      }

      setProfile(nextProfile);
      setProfileStatus(status);
      setHasRemoteRecord(true);
    },
    [],
  );

  return {
    profile,
    profileStatus,
    hasRemoteRecord,
    loading,
    error,
    saveProfile,
    refetch: fetchProfile,
  };
}
