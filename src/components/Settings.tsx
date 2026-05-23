import { useEffect, useRef } from 'react';
import { X, LogOut, LogIn } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import type { Theme, UserSettings } from '../lib/supabase';

interface SettingsProps {
  user: User | null;
  settings: UserSettings;
  onSettingsChange: (s: Partial<UserSettings>) => void;
  onClose: () => void;
  onAuthClick: () => void;
  onSignOut: () => void;
}

const themes: { id: Theme; name: string; color: string; bg: string }[] = [
  { id: 'black',    name: 'Black',    color: '#000000', bg: '#1a1a1a' },
  { id: 'midnight', name: 'Midnight', color: '#080c1a', bg: '#101828' },
  { id: 'forest',   name: 'Forest',   color: '#061008', bg: '#0d1f0f' },
  { id: 'ember',    name: 'Ember',    color: '#120800', bg: '#1e1000' },
  { id: 'slate',    name: 'Slate',    color: '#0a0f1a', bg: '#131d2e' },
  { id: 'crimson',  name: 'Crimson',  color: '#120004', bg: '#1e0008' },
];

export default function Settings({ user, settings, onSettingsChange, onClose, onAuthClick, onSignOut }: SettingsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    setTimeout(() => document.addEventListener('mousedown', handler), 10);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        ref={ref}
        className="relative w-full max-w-xs mx-4 bg-[#111] border border-white/10 rounded-2xl p-6 shadow-2xl animate-settings-in"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-white text-lg font-light tracking-wider">Settings</h3>
          <button onClick={onClose} className="text-white/30 hover:text-white/70 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Theme */}
        <section className="mb-6">
          <p className="text-white/40 text-[10px] tracking-widest uppercase mb-3">Background</p>
          <div className="grid grid-cols-3 gap-2">
            {themes.map(t => (
              <button
                key={t.id}
                onClick={() => onSettingsChange({ theme: t.id })}
                className="group flex flex-col items-center gap-1.5"
              >
                <div
                  className={`w-full h-10 rounded-lg border-2 transition-all duration-200 ${
                    settings.theme === t.id ? 'border-white scale-105' : 'border-white/10 group-hover:border-white/30'
                  }`}
                  style={{ background: `linear-gradient(135deg, ${t.color} 0%, ${t.bg} 100%)` }}
                />
                <span className={`text-[10px] transition-colors ${settings.theme === t.id ? 'text-white' : 'text-white/40'}`}>
                  {t.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Clock format */}
        <section className="mb-6">
          <p className="text-white/40 text-[10px] tracking-widest uppercase mb-3">Clock Format</p>
          <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-1">
            {[true, false].map(is24 => (
              <button
                key={String(is24)}
                onClick={() => onSettingsChange({ use_24hr: is24 })}
                className={`flex-1 py-2 rounded-lg text-sm transition-all duration-200 ${
                  settings.use_24hr === is24
                    ? 'bg-white text-black font-medium'
                    : 'text-white/50 hover:text-white/80'
                }`}
              >
                {is24 ? '24-hour' : '12-hour'}
              </button>
            ))}
          </div>
        </section>

        {/* Account */}
        <section>
          <p className="text-white/40 text-[10px] tracking-widest uppercase mb-3">Account</p>
          {user ? (
            <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl px-4 py-3">
              <div>
                <p className="text-white text-sm truncate max-w-[160px]">{user.email}</p>
                <p className="text-white/30 text-xs mt-0.5">Timer synced</p>
              </div>
              <button
                onClick={onSignOut}
                className="text-white/40 hover:text-white/80 transition-colors ml-2 flex-shrink-0"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button
              onClick={() => { onAuthClick(); onClose(); }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 text-sm transition-all duration-200"
            >
              <LogIn size={15} />
              Sign in to sync timer
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
