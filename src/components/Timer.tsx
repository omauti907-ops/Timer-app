import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';
import TimerDisplay from './TimerDisplay';

interface TimerProps {
  user: User | null;
}

const LS_KEY = 'flip_clock_timer';

interface SavedTimer {
  endTime: number | null;
  durationSeconds: number;
  isRunning: boolean;
}

export default function Timer({ user }: TimerProps) {
  const [inputH, setInputH] = useState(0);
  const [inputM, setInputM] = useState(5);
  const [inputS, setInputS] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const endTimeRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const totalDuration = inputH * 3600 + inputM * 60 + inputS;

  const saveTimer = useCallback(async (endTime: number | null, durationSeconds: number, running: boolean) => {
    const saved: SavedTimer = { endTime, durationSeconds, isRunning: running };
    localStorage.setItem(LS_KEY, JSON.stringify(saved));

    if (user) {
      await supabase.from('timers').upsert(
        {
          user_id: user.id,
          end_time: endTime ? new Date(endTime).toISOString() : null,
          duration_seconds: durationSeconds,
          is_running: running,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    }
  }, [user]);

  const clearSaved = useCallback(async () => {
    localStorage.removeItem(LS_KEY);
    if (user) {
      await supabase.from('timers').delete().eq('user_id', user.id);
    }
  }, [user]);

  const tick = useCallback(() => {
    if (!endTimeRef.current) return;
    const left = Math.max(0, Math.round((endTimeRef.current - Date.now()) / 1000));
    setRemaining(left);
    if (left === 0) {
      setIsRunning(false);
      setIsFinished(true);
      endTimeRef.current = null;
      if (intervalRef.current) clearInterval(intervalRef.current);
      clearSaved();
    }
  }, [clearSaved]);

  const startInterval = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(tick, 200);
  }, [tick]);

  // Load saved timer on mount
  useEffect(() => {
    const load = async () => {
      let saved: SavedTimer | null = null;

      if (user) {
        const { data } = await supabase
          .from('timers')
          .select('end_time, duration_seconds, is_running')
          .eq('user_id', user.id)
          .maybeSingle();

        if (data) {
          saved = {
            endTime: data.end_time ? new Date(data.end_time).getTime() : null,
            durationSeconds: data.duration_seconds,
            isRunning: data.is_running,
          };
        }
      } else {
        const raw = localStorage.getItem(LS_KEY);
        if (raw) {
          try { saved = JSON.parse(raw); } catch { /* ignore */ }
        }
      }

      if (saved && saved.durationSeconds > 0) {
        const dur = saved.durationSeconds;
        const totalSec = Math.floor(dur);
        const h = Math.floor(totalSec / 3600);
        const m = Math.floor((totalSec % 3600) / 60);
        const s = totalSec % 60;
        setInputH(h);
        setInputM(m);
        setInputS(s);

        if (saved.isRunning && saved.endTime) {
          const left = Math.max(0, Math.round((saved.endTime - Date.now()) / 1000));
          if (left > 0) {
            endTimeRef.current = saved.endTime;
            setRemaining(left);
            setIsRunning(true);
            setHasStarted(true);
            startInterval();
          } else {
            clearSaved();
          }
        } else if (!saved.isRunning && saved.endTime === null && dur > 0) {
          // paused state
          setRemaining(dur);
          setHasStarted(true);
        }
      }
    };
    load();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    };
  }, [user]);

  const handleStart = async () => {
    const dur = hasStarted ? remaining : totalDuration;
    if (dur <= 0) return;

    const end = Date.now() + dur * 1000;
    endTimeRef.current = end;
    setIsRunning(true);
    setIsFinished(false);
    setHasStarted(true);
    setRemaining(dur);
    startInterval();
    await saveTimer(end, totalDuration, true);
  };

  const handlePause = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    endTimeRef.current = null;
    await saveTimer(null, totalDuration, false);
  };

  const handleReset = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setIsFinished(false);
    setHasStarted(false);
    endTimeRef.current = null;
    setRemaining(0);
    await clearSaved();
  };

  const displaySeconds = hasStarted ? remaining : totalDuration;

  return (
    <div className="flex flex-col items-center gap-8">
      {!hasStarted && (
        <div className="flex items-center gap-3">
          <TimeInput label="HH" value={inputH} max={99} onChange={setInputH} />
          <span className="text-white/40 text-3xl font-thin">:</span>
          <TimeInput label="MM" value={inputM} max={59} onChange={setInputM} />
          <span className="text-white/40 text-3xl font-thin">:</span>
          <TimeInput label="SS" value={inputS} max={59} onChange={setInputS} />
        </div>
      )}

      <TimerDisplay totalSeconds={displaySeconds} />

      {isFinished && (
        <p className="text-amber-400 text-sm tracking-widest uppercase animate-pulse">
          Time's up
        </p>
      )}

      <div className="flex items-center gap-4 mt-2">
        {!isRunning ? (
          <button
            onClick={handleStart}
            disabled={totalDuration === 0 && !hasStarted}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm tracking-wider uppercase transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <Play size={14} />
            {hasStarted && remaining > 0 ? 'Resume' : 'Start'}
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm tracking-wider uppercase transition-all duration-200"
          >
            <Pause size={14} />
            Pause
          </button>
        )}
        {hasStarted && (
          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm tracking-wider uppercase transition-all duration-200"
          >
            <RotateCcw size={14} />
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

interface TimeInputProps {
  label: string;
  value: number;
  max: number;
  onChange: (v: number) => void;
}

function TimeInput({ label, value, max, onChange }: TimeInputProps) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-white/30 text-[10px] tracking-widest uppercase">{label}</span>
      <input
        type="number"
        min={0}
        max={max}
        value={value}
        onChange={e => onChange(Math.max(0, Math.min(max, parseInt(e.target.value) || 0)))}
        className="w-16 text-center text-2xl font-light text-white bg-white/5 border border-white/10 rounded-lg py-2 focus:outline-none focus:border-white/30 transition-colors [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
    </div>
  );
}