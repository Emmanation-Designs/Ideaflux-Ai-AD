import React from 'react';
import { ShieldAlert, LogOut } from 'lucide-react';

interface AccessDeniedProps {
  onSignOut: () => void;
}

export default function AccessDenied({ onSignOut }: AccessDeniedProps) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert className="text-red-500" size={40} />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-white tracking-tight">Access Denied</h1>
          <p className="text-zinc-500 leading-relaxed">
            You do not have administrative privileges to access this portal. 
            If you believe this is an error, please contact the system administrator.
          </p>
        </div>

        <button
          onClick={onSignOut}
          className="inline-flex items-center gap-2 px-6 py-3 bg-zinc-900 text-white rounded-xl hover:bg-zinc-800 transition-all border border-zinc-800"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </div>
  );
}
