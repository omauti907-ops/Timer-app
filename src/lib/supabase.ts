import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Theme = 'black' | 'midnight' | 'forest' | 'ember' | 'slate' | 'crimson';

export interface UserSettings {
  theme: Theme;
  use_24hr: boolean;
}

export interface TimerState {
  end_time: string | null;
  duration_seconds: number;
  is_running: boolean;
}
