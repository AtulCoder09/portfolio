import { Loader2 } from 'lucide-react';
import { AdminDashboard } from '../components/admin/AdminDashboard';
import { AdminLogin } from '../components/admin/AdminLogin';
import { useAuth } from '../context/useAuth';

export function AdminPage() {
  const { user, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0A0A0A] text-slate-300">
        <Loader2 className="h-8 w-8 animate-spin text-[#8B5CF6]" />
        <p className="mt-3 font-mono text-xs uppercase tracking-wider">Verifying admin session...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <AdminLogin />;
  }

  return <AdminDashboard />;
}
