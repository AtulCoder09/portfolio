import { Loader2 } from 'lucide-react';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminLogin } from '../components/admin/AdminLogin';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../hooks/useTheme';

export function AdminPage() {
  const { user, isAdmin, loading } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  if (loading) {
    return (
      <div className="bg-editorial-grid flex min-h-screen flex-col items-center justify-center text-muted">
        <Loader2 className="h-7 w-7 animate-spin text-accent-text" />
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.14em]">
          Verifying admin session...
        </p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <AdminLogin isDark={isDark} onToggleTheme={toggleTheme} />;
  }

  return <AdminDashboard isDark={isDark} onToggleTheme={toggleTheme} />;
}
