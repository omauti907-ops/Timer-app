import { useCallback, useEffect, useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import type { Theme, UserSettings } from './lib/supabase';
import FlipClock from './components/FlipClock';
import Timer from './components/Timer';
import Settings from './components/Settings';
import AuthModal from './components/AuthModal';

type Mode = 'clock' | 'timer';

const themeBackgrounds: Record<Theme, string> = {
  black:    'radial-gradient(ellipse at center, #111 0%, #000 70%)',
  midnight: 'radial-gradient(ellipse at center, #101828 0%, #080c1a 70%)',
  forest:   'radial-gradient(ellipse at center, #0d1f0f 0%, #061008 70%)',
  ember:    'radial-gradient(ellipse at center, #1e1000 0%, #120800 70%)',
  slate:    'radial-gradient(ellipse at center, #131d2e 0%, #0a0f1a 70%)',
  crimson:  'radial-gradient(ellipse at center, #1e0008 0%, #120004 70%)',
};

const DEFAULT_SETTINGS: UserSettings = { theme: 'black', use_24hr: true };
const LS_SETTINGS_KEY = 'flip_clock_settings';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<Mode>('clock');
  const [settings, setSettings] = useState<UserSettings>(() => {
    try {
      const raw = localStorage.getItem(LS_SETTINGS_KEY);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [showSettings, setShowSettings] = useState(false);
  const [showAuth, setShowAuth] = useState(false);

  const loadRemoteSettings = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from('user_settings')
      .select('theme, use_24hr')
      .eq('user_id', userId)
      .maybeSingle();

    if (data) {
      const s = { theme: data.theme as Theme, use_24hr: data.use_24hr };
      setSettings(s);
      localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(s));
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) loadRemoteSettings(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        (async () => { await loadRemoteSettings(session.user.id); })();
      }
    });
    return () => subscription.unsubscribe();
  }, [loadRemoteSettings]);

  const handleSettingsChange = useCallback(async (partial: Partial<UserSettings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(next));

      if (user) {
        supabase.from('user_settings').upsert(
          { user_id: user.id, ...next, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' }
        );
      }
      return next;
    });
  }, [user]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setShowSettings(false);
  };

  return (
    <div
      className="min-h-screen flex flex-col transition-all duration-700"
      style={{ background: themeBackgrounds[settings.theme] }}
    >
      <div className="flex items-center justify-between px-6 pt-6">
        <div className="w-9" />

        <div className="flex items-center bg-white/5 border border-white/10 rounded-full p-1">
          {(['clock', 'timer'] as Mode[]).map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-5 py-1.5 rounded-full text-xs tracking-widest uppercase transition-all duration-250 ${
                mode === m
                  ? 'bg-white text-black font-medium shadow-sm'
                  : 'text-white/40 hover:text-white/70'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowSettings(true)}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-white/5 border border-white/10 text-white/40 hover:text-white/80 hover:bg-white/10 transition-all duration-200"
        >
          <SettingsIcon size={15} />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4">
        {mode === 'clock' ? (
          <FlipClock use24hr={settings.use_24hr} />
        ) : (
          <Timer user={user} />
        )}
      </div>

      <div className="flex justify-center pb-8">
        <p className="text-white/15 text-[10px] tracking-[0.3em] uppercase">
          {mode === 'clock' ? 'Flip Clock' : 'Timer'}
        </p>
      </div>

      {showSettings && (
        <Settings
          user={user}
          settings={settings}
          onSettingsChange={handleSettingsChange}
          onClose={() => setShowSettings(false)}
          onAuthClick={() => setShowAuth(true)}
          onSignOut={handleSignOut}
        />
      )}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </div>
  );
}
