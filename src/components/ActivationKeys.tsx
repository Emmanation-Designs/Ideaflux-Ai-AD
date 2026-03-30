import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Plus, 
  RefreshCw, 
  Copy, 
  Check, 
  Search,
  Filter,
  MoreVertical,
  Calendar,
  Clock,
  User,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { cn, formatDate } from '../lib/utils';

interface ActivationKey {
  key: string;
  created_at: string;
  expires_at: string;
  used_by: string | null;
}

export default function ActivationKeys() {
  const [keys, setKeys] = useState<ActivationKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [newlyGeneratedKey, setNewlyGeneratedKey] = useState<string | null>(null);

  const getCalculatedStatus = (key: ActivationKey) => {
    if (key.used_by) return 'used';
    if (new Date(key.expires_at) < new Date()) return 'expired';
    return 'active';
  };

  const fetchKeys = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from('activation_keys')
        .select('key, created_at, expires_at, used_by')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;
      setKeys(data || []);
    } catch (err: any) {
      console.error('Error fetching keys:', err);
      setError(err.message || 'Failed to load activation keys. Please check your connection.');
      toast.error('Failed to load activation keys');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKeys();
  }, []);

  const generateKey = async () => {
    if (generating) return;
    
    setGenerating(true);
    setNewlyGeneratedKey(null);
    const loadingToast = toast.loading('Generating new activation key...');
    
    try {
      // Simple client-side key generation for robustness
      const newKey = Math.random().toString(36).substring(2, 10).toUpperCase() + '-' + 
                     Math.random().toString(36).substring(2, 6).toUpperCase();
      
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + 1); // Default 1 month expiry
      
      const { data, error: insertError } = await supabase
        .from('activation_keys')
        .insert([
          { 
            key: newKey, 
            expires_at: expiresAt.toISOString()
          }
        ])
        .select('key, created_at, expires_at, used_by')
        .single();

      if (insertError) {
        console.error('Database Insert Error:', insertError);
        throw insertError;
      }

      toast.success('Key generated successfully', { id: loadingToast });
      setNewlyGeneratedKey(data.key);
      await fetchKeys();
      
    } catch (err: any) {
      console.error('Error generating key:', err);
      let errorMessage = 'Failed to generate key';
      
      if (err.message) {
        errorMessage = err.message;
      }
      
      toast.error(errorMessage, { id: loadingToast });
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = (key: string) => {
    navigator.clipboard.writeText(key);
    setCopiedKey(key);
    toast.success('Key copied to clipboard');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const filteredKeys = keys.filter(k => 
    k.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (k.used_by && k.used_by.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getStatusColor = (key: ActivationKey) => {
    const status = getCalculatedStatus(key);
    if (status === 'used') return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
    if (status === 'expired') return 'bg-red-500/10 text-red-400 border-red-500/20';
    return 'bg-green-500/10 text-green-400 border-green-500/20';
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Activation Keys</h2>
          <p className="text-zinc-500 mt-1">
            {loading ? 'Fetching system keys...' : `Manage ${keys.length} system access keys.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchKeys}
            disabled={loading || generating}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-all text-sm text-zinc-400 hover:text-white disabled:opacity-50"
          >
            <RefreshCw size={16} className={cn((loading || generating) && "animate-spin")} />
            Refresh
          </button>
          <button 
            onClick={generateKey}
            disabled={generating || loading}
            className="flex items-center gap-2 px-6 py-2 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all disabled:opacity-50 shadow-lg shadow-white/5"
          >
            {generating ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            Generate New Key
          </button>
        </div>
      </header>

      {newlyGeneratedKey && (
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center">
              <Check className="text-green-500" size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">New Key Generated</h3>
              <p className="text-zinc-400 text-sm">Copy and share this key with the user.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-black/40 p-2 rounded-xl border border-zinc-800 w-full md:w-auto">
            <code className="px-4 py-2 text-xl font-mono font-bold text-white tracking-wider">
              {newlyGeneratedKey}
            </code>
            <button 
              onClick={() => handleCopy(newlyGeneratedKey)}
              className="p-3 bg-white text-black rounded-lg hover:bg-zinc-200 transition-all flex items-center gap-2 font-bold text-sm"
            >
              {copiedKey === newlyGeneratedKey ? <Check size={18} /> : <Copy size={18} />}
              {copiedKey === newlyGeneratedKey ? 'Copied' : 'Copy Key'}
            </button>
          </div>
        </div>
      )}

      {error ? (
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-12 flex flex-col items-center text-center gap-6">
          <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
            <RefreshCw className="text-red-500" size={32} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Failed to load keys</h3>
            <p className="text-zinc-400 text-sm max-w-md mx-auto">
              {error}
            </p>
          </div>
          <button 
            onClick={fetchKeys}
            className="px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-zinc-200 transition-all"
          >
            Retry Connection
          </button>
        </div>
      ) : (
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-zinc-900 flex flex-col sm:flex-row gap-4 items-center justify-between bg-zinc-900/20">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" size={18} />
            <input 
              type="text"
              placeholder="Search keys or users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-white/10"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-400 hover:text-white transition-all">
              <Filter size={14} />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-900/30 text-zinc-500 text-xs uppercase tracking-wider font-bold">
                <th className="px-6 py-4 border-b border-zinc-900">Key</th>
                <th className="px-6 py-4 border-b border-zinc-900">Status</th>
                <th className="px-6 py-4 border-b border-zinc-900">Created At</th>
                <th className="px-6 py-4 border-b border-zinc-900">Expires At</th>
                <th className="px-6 py-4 border-b border-zinc-900">Used By</th>
                <th className="px-6 py-4 border-b border-zinc-900 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {loading && keys.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <Loader2 className="w-8 h-8 animate-spin text-zinc-700 mx-auto mb-4" />
                    <p className="text-zinc-600 text-sm">Loading activation keys...</p>
                  </td>
                </tr>
              ) : filteredKeys.length > 0 ? (
                filteredKeys.map((k) => {
                  const status = getCalculatedStatus(k);

                  return (
                    <tr key={k.key} className="hover:bg-zinc-900/20 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <code className="bg-zinc-900 px-2 py-1 rounded text-zinc-300 font-mono text-sm border border-zinc-800">
                            {k.key}
                          </code>
                          <button 
                            onClick={() => handleCopy(k.key)}
                            className="text-zinc-600 hover:text-white transition-colors p-1"
                          >
                            {copiedKey === k.key ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border",
                          getStatusColor(k)
                        )}>
                          {status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                          <Calendar size={14} className="text-zinc-600" />
                          {formatDate(k.created_at)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                          <Clock size={14} className="text-zinc-600" />
                          {formatDate(k.expires_at)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {k.used_by ? (
                          <div className="flex items-center gap-2 text-sm text-zinc-300">
                            <User size={14} className="text-zinc-600" />
                            {k.used_by}
                          </div>
                        ) : (
                          <span className="text-zinc-700 text-xs italic">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 text-zinc-600 hover:text-white hover:bg-zinc-900 rounded-lg transition-all">
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-zinc-600 italic text-sm">
                    No activation keys found.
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
