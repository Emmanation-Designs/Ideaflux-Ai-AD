import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Search, 
  Calendar, 
  ShieldCheck, 
  User as UserIcon,
  Loader2,
  Filter,
  RefreshCw,
  Crown,
  Clock,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { cn, formatDate } from '../lib/utils';

interface UserProfile {
  id: string;
  name: string | null;
  is_admin: boolean;
  plan: 'free' | 'pro';
  subscription_expires_at: string | null;
  usage_count_today: number;
  last_reset_date: string | null;
  created_at: string;
}

export default function UserList() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch profiles with correct column names
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select(`
          id,
          name,
          is_admin,
          plan,
          subscription_expires_at,
          usage_count_today,
          last_reset_date,
          created_at
        `)
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      
      setUsers(data || []);
    } catch (err: any) {
      console.error('Error fetching users:', err);
      const msg = err.message || 'Failed to fetch users. Check your permissions.';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filteredUsers = users.filter(u => {
    return (u.name?.toLowerCase().includes(searchQuery.toLowerCase())) ||
           (u.id.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  const getPlanBadge = (plan: string) => {
    if (plan === 'pro') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase tracking-widest">
          <Crown size={10} />
          Pro
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-800 text-zinc-400 border border-zinc-700 uppercase tracking-widest">
        Free
      </span>
    );
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Users</h2>
          <p className="text-zinc-500 mt-1">
            {loading ? 'Fetching user directory...' : `Manage ${users.length} registered users.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchUsers}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-all text-sm text-zinc-400 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={cn(loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </header>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 flex flex-col items-center text-center gap-4">
          <AlertCircle className="text-red-500" size={32} />
          <div>
            <h3 className="text-lg font-bold text-white">Connection Error</h3>
            <p className="text-zinc-400 text-sm max-w-md mx-auto mt-1">
              {error}. This usually happens if Row Level Security (RLS) policies are not configured to allow admins to list all profiles.
            </p>
          </div>
          <button 
            onClick={fetchUsers}
            className="px-4 py-2 bg-white text-black text-sm font-bold rounded-lg hover:bg-zinc-200 transition-all"
          >
            Try Again
          </button>
        </div>
      )}

      {!error && (
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl">
          <div className="p-4 border-b border-zinc-900 flex flex-col sm:flex-row gap-4 items-center justify-between bg-zinc-900/20">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
              <input 
                type="text"
                placeholder="Search by name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 font-medium px-3 py-1.5 bg-zinc-900 rounded-lg border border-zinc-800">
                {filteredUsers.length} Results
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-900/30 text-zinc-500 text-[10px] uppercase tracking-widest font-black">
                  <th className="px-6 py-5 border-b border-zinc-900">User Profile</th>
                  <th className="px-6 py-5 border-b border-zinc-900">Plan</th>
                  <th className="px-6 py-5 border-b border-zinc-900">Role</th>
                  <th className="px-6 py-5 border-b border-zinc-900">Usage Today</th>
                  <th className="px-6 py-5 border-b border-zinc-900">Subscription Expires At</th>
                  <th className="px-6 py-5 border-b border-zinc-900 text-right">Joined At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {loading && users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-32 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <Loader2 className="w-10 h-10 animate-spin text-white/20" />
                        <p className="text-zinc-600 text-sm font-medium animate-pulse">Synchronizing user data...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-zinc-900/40 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center border border-zinc-800 group-hover:border-zinc-700 transition-colors">
                            <UserIcon size={18} className="text-zinc-500" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-white group-hover:text-white transition-colors">
                              {user.name || 'Anonymous User'}
                            </span>
                            <span className="text-xs text-zinc-500 flex items-center gap-1.5">
                              <Clock size={12} className="text-zinc-700" />
                              ID: {user.id.substring(0, 8)}...
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        {getPlanBadge(user.plan)}
                      </td>
                      <td className="px-6 py-5">
                        {user.is_admin ? (
                          <div className="flex items-center gap-2 text-[10px] font-black text-white uppercase tracking-widest">
                            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                            Admin
                          </div>
                        ) : (
                          <span className="text-[10px] text-zinc-600 uppercase tracking-widest font-bold">User</span>
                        )}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-white">{user.usage_count_today || 0}</span>
                          <span className="text-[10px] text-zinc-600 uppercase font-bold">
                            Reset: {user.last_reset_date ? new Date(user.last_reset_date).toLocaleDateString() : 'Never'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        {user.subscription_expires_at ? (
                          <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <Clock size={14} className="text-zinc-600" />
                            {formatDate(user.subscription_expires_at)}
                          </div>
                        ) : (
                          <span className="text-zinc-800 text-[10px] uppercase font-bold">Lifetime / None</span>
                        )}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-xs text-zinc-300 font-medium">
                            {formatDate(user.created_at)}
                          </span>
                          <span className="text-[10px] text-zinc-600 uppercase font-bold">
                            {new Date(user.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-32 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <Search className="text-zinc-800" size={48} />
                        <p className="text-zinc-600 text-sm font-medium">
                          {searchQuery ? `No users found matching "${searchQuery}"` : 'The user directory is currently empty.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
