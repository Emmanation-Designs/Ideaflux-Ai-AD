/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Toaster, toast } from 'sonner';
import { supabase } from './lib/supabase';
import { 
  LayoutDashboard, 
  Key, 
  Users, 
  LogOut, 
  Menu, 
  X,
  ShieldAlert,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

// Components
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ActivationKeys from './components/ActivationKeys';
import UserList from './components/UserList';
import AccessDenied from './components/AccessDenied';

type Page = 'dashboard' | 'keys' | 'users';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const mountedRef = React.useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    
    // Listen for auth changes - this handles both initial session and subsequent changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mountedRef.current) return;

      console.log('Auth event:', event, !!session);
      
      if (session) {
        setSession(session);
        setLoading(true);
        
        // Start admin check with a more generous timeout
        // 5s was sometimes too short for cold starts or slow networks
        const checkPromise = checkAdminStatus(session.user.id);
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Admin check timed out')), 10000)
        );

        try {
          await Promise.race([checkPromise, timeoutPromise]);
          console.log('Admin check completed successfully');
        } catch (err: any) {
          console.error('Admin check failed or timed out:', err);
          if (mountedRef.current) {
            setIsAdmin(false);
            setLoading(false);
            
            // Provide a more helpful message
            if (err.message === 'Admin check timed out') {
              toast.error('Admin verification timed out. Please check your connection and refresh.');
            } else {
              toast.error('Admin verification failed. Access restricted.');
            }
          }
        }
      } else {
        setSession(null);
        setIsAdmin(null);
        setLoading(false);
      }
    });

    return () => {
      mountedRef.current = false;
      subscription.unsubscribe();
    };
  }, []);

  const checkAdminStatus = async (userId: string) => {
    try {
      console.log('Checking admin status for:', userId);
      // Simplify query: just check is_admin from profiles
      const { data, error } = await supabase
        .from('profiles')
        .select('is_admin, name, plan, subscription_expires_at')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Admin check error:', error);
        throw error;
      }
      
      console.log('Admin status result:', data);
      
      if (mountedRef.current) {
        setIsAdmin(data?.is_admin === true);
        setUserProfile(data);
        setLoading(false);
      }
    } catch (err: any) {
      console.error('Admin check failed:', err);
      if (mountedRef.current) {
        setIsAdmin(false);
        setLoading(false);
        // Only show error if it's not a "not found" error which might happen if profile isn't created yet
        if (err.code !== 'PGRST116') {
          toast.error('Admin verification failed. Please try logging in again.');
        }
      }
      throw err;
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success('Signed out successfully');
  };

  const handleRetry = () => {
    if (session?.user?.id) {
      setLoading(true);
      checkAdminStatus(session.user.id);
    } else {
      window.location.reload();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
        <p className="text-zinc-500 text-sm animate-pulse">Verifying credentials...</p>
        <button 
          onClick={handleRetry}
          className="mt-4 text-xs text-zinc-700 hover:text-zinc-500 underline underline-offset-4"
        >
          Taking too long? Click here to retry
        </button>
      </div>
    );
  }

  if (!session) {
    return (
      <>
        <Login />
        <Toaster position="top-center" theme="dark" />
      </>
    );
  }

  if (isAdmin === false) {
    return (
      <>
        <AccessDenied onSignOut={handleSignOut} />
        <Toaster position="top-center" theme="dark" />
      </>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'keys', label: 'Activation Keys', icon: Key },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex">
      <Toaster position="top-right" theme="dark" richColors />

      {/* Mobile Sidebar Toggle */}
      <button 
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-zinc-900 border border-zinc-800 rounded-lg"
      >
        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-zinc-950 border-r border-zinc-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center gap-3 mb-10 px-2">
            <img src="/ailogo.png" alt="Ideaflux AI" className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
            <h1 className="text-xl font-bold tracking-tight">Ideaflux AI</h1>
          </div>

          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentPage(item.id as Page);
                  setIsSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                  currentPage === item.id 
                    ? "bg-white text-black font-medium" 
                    : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                )}
              >
                <item.icon size={20} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-zinc-900 space-y-2">
            <a 
              href={process.env.APP_URL || '#'} 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all duration-200"
            >
              <ExternalLink size={20} />
              Main Application
            </a>
            <button 
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
            >
              <LogOut size={20} />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-auto">
        <div className="max-w-7xl mx-auto p-6 lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {currentPage === 'dashboard' && <Dashboard />}
              {currentPage === 'keys' && <ActivationKeys />}
              {currentPage === 'users' && <UserList />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
}
