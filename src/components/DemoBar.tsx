import React from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { ShieldCheck, UserCheck, Wrench, Sparkles } from 'lucide-react';

export const DemoBar: React.FC = () => {
  const { user, role, quickLogin, isLoading } = useAuth();

  return (
    <div className="bg-slate-900 text-slate-200 text-xs py-2 px-4 border-b border-slate-800">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-white tracking-wide flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            FixMate Live Platform:
          </span>
          <span className="hidden sm:inline text-slate-400">
            Active User: <strong className="text-white">{user ? user.fullName : 'Guest'}</strong> (
            <span className="text-emerald-400 uppercase font-mono">{role || 'GUEST'}</span>)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400 hidden md:inline text-[11px]">Instant Role Switcher:</span>
          <div className="flex items-center gap-1 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
            <button
              onClick={() => quickLogin('CUSTOMER')}
              disabled={isLoading}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition ${
                role === 'CUSTOMER'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <UserCheck className="w-3 h-3" />
              Customer
            </button>

            <button
              onClick={() => quickLogin('SERVICE_PROVIDER')}
              disabled={isLoading}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition ${
                role === 'SERVICE_PROVIDER'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <Wrench className="w-3 h-3" />
              Electrician
            </button>

            <button
              onClick={() => quickLogin('ADMIN')}
              disabled={isLoading}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition ${
                role === 'ADMIN'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
