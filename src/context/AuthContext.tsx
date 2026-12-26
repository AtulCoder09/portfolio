import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { AuthContext } from './useAuth';

const ALLOWED_ADMIN_EMAIL = 'atulkankal57@gmail.com';

async function checkIsAdminUser(userId: string, email?: string): Promise<boolean> {
  if (!supabase) return false;
  if (email && email.toLowerCase() !== ALLOWED_ADMIN_EMAIL) {
    return false;
  }

  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id, email')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    console.error('Admin verification failed:', error.message);
    return false;
  }
  return Boolean(
    data?.user_id && String(data.email ?? '').toLowerCase() === ALLOWED_ADMIN_EMAIL,
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(() => Boolean(isSupabaseConfigured && supabase));
  const [authError, setAuthError] = useState<string | null>(null);

  const syncSession = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    setUser(nextSession?.user ?? null);

    if (nextSession?.user) {
      const adminOk = await checkIsAdminUser(nextSession.user.id, nextSession.user.email);
      setIsAdmin(adminOk);
      if (!adminOk) {
        setAuthError(
          'This account is signed in, but it is not registered in the Supabase admin_users table.',
        );
      } else {
        setAuthError(null);
      }
    } else {
      setIsAdmin(false);
      setAuthError(null);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          setAuthError(error.message);
          setLoading(false);
          return;
        }
        await syncSession(data.session);
        if (isMounted) setLoading(false);
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        setAuthError(err instanceof Error ? err.message : 'Failed to initialize auth.');
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      syncSession(nextSession).catch(() => {
        // Handled via authError state
      });
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [syncSession]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error: string | null }> => {
      if (!supabase) {
        return { error: 'Supabase is not configured. Check your .env environment variables.' };
      }
      setAuthError(null);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthError(error.message);
        return { error: error.message };
      }

      if (data.user) {
        const adminOk = await checkIsAdminUser(data.user.id, data.user.email);
        if (!adminOk) {
          await supabase.auth.signOut();
          const msg =
            'Access denied: this account is not authorized as an admin in public.admin_users.';
          setAuthError(msg);
          setIsAdmin(false);
          return { error: msg };
        }
        setIsAdmin(true);
      }

      return { error: null };
    },
    [],
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setIsAdmin(false);
    setAuthError(null);
  }, []);

  const refreshAdminStatus = useCallback(async () => {
    if (!user) {
      setIsAdmin(false);
      return;
    }
    const adminOk = await checkIsAdminUser(user.id, user.email);
    setIsAdmin(adminOk);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isAdmin,
        loading,
        authError,
        signIn,
        signOut,
        refreshAdminStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
