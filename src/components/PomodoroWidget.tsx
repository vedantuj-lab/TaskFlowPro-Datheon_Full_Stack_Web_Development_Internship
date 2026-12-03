import React, { useEffect, useRef, useState } from 'react';
import { Coffee, Pause, Play, RotateCcw, Timer } from 'lucide-react';

type TimerMode = 'focus' | 'short' | 'long';

interface PomodoroWidgetProps {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  sessionsCompleted: number;
  totalFocusMinutes: number;
  onSessionComplete: (minutes: number) => void;
}

function playGentleChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Audio playback optional
  }
}

export const PomodoroWidget: React.FC<PomodoroWidgetProps> = ({
  focusMinutes,
  shortBreakMinutes,
  longBreakMinutes,
  sessionsCompleted,
  totalFocusMinutes,
  onSessionComplete,
}) => {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState(false);

  const getDurationSeconds = (m: TimerMode): number => {
    if (m === 'focus') return focusMinutes * 60;
    if (m === 'short') return shortBreakMinutes * 60;
    return longBreakMinutes * 60;
  };

  const [secondsLeft, setSecondsLeft] = useState(() => getDurationSeconds('focus'));
  const totalSeconds = getDurationSeconds(mode);
  const completedCallbackRef = useRef(onSessionComplete);
  completedCallbackRef.current = onSessionComplete;

  useEffect(() => {
    setIsRunning(false);
    setSecondsLeft(getDurationSeconds(mode));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, focusMinutes, shortBreakMinutes, longBreakMinutes]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playGentleChime();
          if (mode === 'focus') {
            completedCallbackRef.current(focusMinutes);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, mode, focusMinutes]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progressPct = totalSeconds > 0 ? ((totalSeconds - secondsLeft) / totalSeconds) * 100 : 0;

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(getDurationSeconds(mode));
  };

  return (
    <div className="h-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 flex items-center justify-center">
            {mode === 'focus' ? <Timer className="w-4 h-4" /> : <Coffee className="w-4 h-4" />}
          </span>
          <div>
            <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
              Focus Timer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pomodoro deep-work cadence
            </p>
          </div>
        </div>

        <div className="text-right tabular-nums">
          <div className="text-xs font-semibold text-[#111827] dark:text-[#F8FAFC]">
            {sessionsCompleted} sessions
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {totalFocusMinutes}m focused
          </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setMode('focus')}
          className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            mode === 'focus'
              ? 'bg-white dark:bg-slate-900 text-[#2563EB] dark:text-blue-400 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          {focusMinutes}m Focus
        </button>
        <button
          type="button"
          onClick={() => setMode('short')}
          className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            mode === 'short'
              ? 'bg-white dark:bg-slate-900 text-[#22C55E] shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          {shortBreakMinutes}m Break
        </button>
        <button
          type="button"
          onClick={() => setMode('long')}
          className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            mode === 'long'
              ? 'bg-white dark:bg-slate-900 text-[#F59E0B] shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-[#111827] dark:hover:text-white'
          }`}
        >
          {longBreakMinutes}m Long
        </button>
      </div>

      {/* Countdown Readout */}
      <div className="py-2 text-center">
        <div
          className="font-mono text-4xl sm:text-5xl font-bold tracking-tight tabular-nums text-[#111827] dark:text-[#F8FAFC]"
          aria-live="off"
        >
          {mins}:{secs}
        </div>
        <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              mode === 'focus'
                ? 'bg-[#2563EB]'
                : mode === 'short'
                ? 'bg-[#22C55E]'
                : 'bg-[#F59E0B]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (secondsLeft === 0) setSecondsLeft(getDurationSeconds(mode));
            setIsRunning((r) => !r);
          }}
          className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm shadow-[#2563EB]/20 transition-all cursor-pointer"
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>{secondsLeft === 0 ? 'Restart' : 'Start'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset Pomodoro timer"
          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
};
