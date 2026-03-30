import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Users, 
  Key, 
  Activity, 
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDate } from '../lib/utils';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeKeys: 0,
    usedKeys: 0,
    expiredKeys: 0,
    totalUsageToday: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [usersData, keysData] = await Promise.all([
        supabase.from('profiles').select('id, plan, is_admin, usage_count_today', { count: 'exact' }),
        supabase.from('activation_keys').select('key, created_at, expires_at, used_by')
      ]);

      if (usersData.error) throw usersData.error;
      if (keysData.error) throw keysData.error;

      const users = usersData.data || [];
      const keys = keysData.data || [];
      const now = new Date();

      const totalUsageToday = users.reduce((acc, curr) => acc + (curr.usage_count_today || 0), 0);

      const getStatus = (k: any) => {
        if (k.used_by) return 'used';
        if (new Date(k.expires_at) < now) return 'expired';
        return 'active';
      };

      setStats({
        totalUsers: usersData.count || 0,
        activeKeys: keys.filter(k => getStatus(k) === 'active').length,
        usedKeys: keys.filter(k => getStatus(k) === 'used').length,
        expiredKeys: keys.filter(k => getStatus(k) === 'expired').length,
        totalUsageToday
      });

      // Show recent keys as activity
      setRecentActivity(keys.slice(0, 5).map(k => ({
        id: k.key,
        type: 'key_created',
        message: `Key ${k.key.substring(0, 8)}... (${getStatus(k)})`,
        time: k.created_at
      })));

    } catch (error: any) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to load dashboard statistics: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-blue-400' },
    { label: 'Active Keys', value: stats.activeKeys, icon: Key, color: 'text-green-400' },
    { label: 'Today\'s Usage', value: stats.totalUsageToday, icon: Activity, color: 'text-amber-400' },
    { label: 'Expired Keys', value: stats.expiredKeys, icon: AlertCircle, color: 'text-red-400' },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
        <p className="text-zinc-500 mt-1">Real-time system statistics and activity.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-zinc-950 border border-zinc-900 p-6 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-2 rounded-lg bg-zinc-900 ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <TrendingUp size={16} className="text-zinc-600" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-zinc-500">{stat.label}</p>
              <p className="text-3xl font-bold">{loading ? '...' : stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-zinc-950 border border-zinc-900 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Activity size={18} className="text-zinc-400" />
              Recent Activity
            </h3>
            <button onClick={fetchStats} className="text-xs text-zinc-500 hover:text-white transition-colors">
              Refresh
            </button>
          </div>
          
          <div className="space-y-6">
            {recentActivity.length > 0 ? recentActivity.map((activity) => (
              <div key={activity.id} className="flex gap-4">
                <div className="mt-1">
                  <div className="w-2 h-2 rounded-full bg-white ring-4 ring-zinc-900" />
                </div>
                <div className="flex-1 space-y-1">
                  <p className="text-sm text-zinc-300">{activity.message}</p>
                  <div className="flex items-center gap-2 text-xs text-zinc-600">
                    <Clock size={12} />
                    {formatDate(activity.time)}
                  </div>
                </div>
              </div>
            )) : (
              <p className="text-zinc-600 text-sm italic">No recent activity found.</p>
            )}
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6">
          <h3 className="text-lg font-bold mb-6">System Health</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-xl border border-zinc-900">
              <span className="text-sm text-zinc-400">Database</span>
              <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded">Operational</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-xl border border-zinc-900">
              <span className="text-sm text-zinc-400">Edge Functions</span>
              <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded">Operational</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-zinc-900/50 rounded-xl border border-zinc-900">
              <span className="text-sm text-zinc-400">Auth Service</span>
              <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded">Operational</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
