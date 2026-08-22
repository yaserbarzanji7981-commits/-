import React, { useState, useEffect, useRef } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Zap,
  CheckCircle2,
  Volume2,
  VolumeX,
  Coffee,
  Brain,
  CloudRain,
  Wind,
  Trees,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { FocusSession } from '../../types';

interface PomodoroPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const PomodoroPage: React.FC<PomodoroPageProps> = ({ onAddXp }) => {
  const [mode, setMode] = useState<'focus' | 'short_break' | 'long_break'>('focus');
  const [taskName, setTaskName] = useState('تمرکز و مطالعه عمیق');
  const [customFocusMinutes, setCustomFocusMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [todaySessions, setTodaySessions] = useState<FocusSession[]>([]);
  const [ambientSound, setAmbientSound] = useState<'none' | 'rain' | 'white' | 'forest'>('none');

  const intervalRef = useRef<any>(null);
  const todayStr = new Date().toISOString().split('T')[0];

  const getDuration = (m: 'focus' | 'short_break' | 'long_break', focusMins = customFocusMinutes) => {
    if (m === 'focus') return focusMins * 60;
    if (m === 'short_break') return 5 * 60;
    return 15 * 60;
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    const s = await db.focusSessions.where('date').equals(todayStr).toArray();
    setTodaySessions(s);
  };

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleCompleteSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode, customFocusMinutes]);

  const handleCompleteSession = async () => {
    setIsRunning(false);
    sound.playPomodoroEnd();
    confetti({ particleCount: 50, spread: 70, origin: { y: 0.6 } });

    if (mode === 'focus') {
      const newSession: FocusSession = {
        id: `f_${Date.now()}`,
        taskName,
        durationMinutes: customFocusMinutes,
        completed: true,
        date: todayStr,
        ambientSound,
      };
      await db.focusSessions.add(newSession);
      onAddXp(customFocusMinutes, `پایان جلسه تمرکز: ${taskName}`, 'pomodoro');
      loadSessions();
    }
  };

  const switchMode = (m: 'focus' | 'short_break' | 'long_break', focusMins = customFocusMinutes) => {
    sound.playClick();
    setIsRunning(false);
    setMode(m);
    setTimeLeft(getDuration(m, focusMins));
  };

  const setCustomMinutesAndReset = (mins: number) => {
    sound.playClick();
    setCustomFocusMinutes(mins);
    if (mode === 'focus') {
      setIsRunning(false);
      setTimeLeft(mins * 60);
    }
  };

  const toggleTimer = () => {
    sound.playClick();
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    sound.playClick();
    setIsRunning(false);
    setTimeLeft(getDuration(mode));
  };

  const totalCurrentDuration = getDuration(mode);
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progressPercent = ((totalCurrentDuration - timeLeft) / totalCurrentDuration) * 100;

  const totalFocusMinutesToday = todaySessions.reduce((acc, s) => acc + (s.durationMinutes || 25), 0);

  return (
    <div id="jiyan-pomodoro-page" className="space-y-6 animate-fade-in pb-16 max-w-4xl mx-auto">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">تایمر تمرکز عمیق (Deep Focus)</h1>
              <p className="text-xs text-white/40">
                «تمرکز تک‌مسیره، برترین اهرم انسان هوشمند در عصر آشفتگی داده‌هاست»
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 relative z-10 w-full sm:w-auto justify-end">
          <span className="text-xs text-amber-400 font-bold bg-amber-500/10 border border-amber-500/20 px-3.5 py-1.5 rounded-xl">
            {toPersianDigits(todaySessions.length)} جلسه امروز ({toPersianDigits(totalFocusMinutesToday)} دقیقه)
          </span>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex justify-center gap-2 p-1.5 rounded-2xl glass-panel border border-white/10 max-w-lg mx-auto">
        <button
          type="button"
          onClick={() => switchMode('focus')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            mode === 'focus'
              ? 'bg-amber-500 text-black font-black glow-effect-subtle'
              : 'text-white/40 hover:text-white'
          }`}
        >
          <Brain className="w-4 h-4" />
          <span>تمرکز ({toPersianDigits(customFocusMinutes)} دقیقه)</span>
        </button>
        <button
          type="button"
          onClick={() => switchMode('short_break')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            mode === 'short_break'
              ? 'bg-emerald-500 text-black font-black glow-effect-subtle'
              : 'text-white/40 hover:text-white'
          }`}
        >
          <Coffee className="w-4 h-4" />
          <span>استراحت کوتاه (۵)</span>
        </button>
        <button
          type="button"
          onClick={() => switchMode('long_break')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            mode === 'long_break'
              ? 'bg-indigo-500 text-white font-black glow-effect-subtle'
              : 'text-white/40 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>استراحت بلند (۱۵)</span>
        </button>
      </div>

      {/* Main Timer Display */}
      <div className="p-8 md:p-12 rounded-3xl glass-panel card-gradient border border-white/10 flex flex-col items-center justify-center space-y-7 shadow-2xl relative overflow-hidden">
        {/* Glow behind timer */}
        <div
          className={`absolute w-72 h-72 rounded-full blur-3xl pointer-events-none transition-all duration-1000 ${
            isRunning
              ? mode === 'focus'
                ? 'bg-amber-500/15 scale-110'
                : 'bg-emerald-500/15 scale-110'
              : 'bg-white/5 scale-90'
          }`}
        />

        {/* Task Input */}
        <div className="w-full max-w-sm text-center relative z-10">
          <label className="text-[11px] text-white/40 block mb-1.5">موضوع جلسه تمرکز جاری:</label>
          <input
            type="text"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl bg-white/5 text-sm font-bold text-center text-white border border-white/10 focus:outline-none focus:border-amber-500/50"
          />
        </div>

        {/* Focus Presets (Only in focus mode) */}
        {mode === 'focus' && (
          <div className="flex items-center gap-2 relative z-10">
            {[15, 25, 45, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setCustomMinutesAndReset(mins)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                  customFocusMinutes === mins
                    ? 'bg-white/15 text-amber-300 border border-amber-400/30'
                    : 'text-white/30 hover:text-white hover:bg-white/5'
                }`}
              >
                {toPersianDigits(mins)} دقیقه
              </button>
            ))}
          </div>
        )}

        {/* Big Circular Gauge Display */}
        <div className="relative w-64 h-64 md:w-72 md:h-72 flex items-center justify-center relative z-10">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="44"
              className="stroke-white/5"
              strokeWidth="4"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="44"
              className={`transition-all duration-1000 ${
                mode === 'focus'
                  ? 'stroke-amber-400'
                  : mode === 'short_break'
                  ? 'stroke-emerald-400'
                  : 'stroke-indigo-400'
              }`}
              strokeWidth="4"
              strokeDasharray={276.46}
              strokeDashoffset={276.46 - (276.46 * progressPercent) / 100}
              strokeLinecap="round"
              fill="transparent"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl md:text-6xl font-black tracking-tight text-white tabular-nums">
              {toPersianDigits(String(minutes).padStart(2, '0'))}:
              {toPersianDigits(String(seconds).padStart(2, '0'))}
            </span>
            <span className="text-xs text-white/40 mt-2 font-medium">
              {isRunning
                ? mode === 'focus'
                  ? 'در حال جریان تمرکز عمیق...'
                  : 'در حال بازیابی انرژی...'
                : 'آماده برای آغاز'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-4 relative z-10">
          <button
            id="pomodoro-toggle-btn"
            type="button"
            onClick={toggleTimer}
            className={`w-16 h-16 rounded-3xl flex items-center justify-center shadow-xl transition active:scale-95 ${
              isRunning
                ? 'bg-rose-500 hover:bg-rose-600 text-white glow-effect-subtle'
                : mode === 'focus'
                ? 'bg-amber-400 hover:bg-amber-300 text-black font-black glow-effect-subtle'
                : 'bg-emerald-400 hover:bg-emerald-300 text-black font-black glow-effect-subtle'
            }`}
          >
            {isRunning ? <Pause className="w-7 h-7" /> : <Play className="w-7 h-7 fill-current ml-0.5" />}
          </button>

          <button
            id="pomodoro-reset-btn"
            type="button"
            onClick={resetTimer}
            className="w-12 h-12 rounded-2xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white flex items-center justify-center transition active:scale-95 border border-white/5"
            title="شروع مجدد تایمر"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>

        {/* Ambient Sound Mode selector */}
        <div className="flex items-center gap-2 text-xs text-white/40 pt-2 relative z-10">
          <span>فضای صوتی:</span>
          {[
            { id: 'none', label: 'خاموش', icon: VolumeX },
            { id: 'rain', label: 'باران', icon: CloudRain },
            { id: 'white', label: 'باد', icon: Wind },
            { id: 'forest', label: 'طبیعت', icon: Trees },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAmbientSound(item.id as any)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs transition ${
                  ambientSound === item.id
                    ? 'bg-white/15 border-white/30 text-white font-bold'
                    : 'bg-white/5 border-white/5 text-white/40 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Completed Today History */}
      <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-white">جلسات تمرکز ثبت شده امروز</span>
          <span className="text-xs text-amber-400 font-bold">
            مجموع: {toPersianDigits(todaySessions.length)} جلسه ({toPersianDigits(totalFocusMinutesToday)} دقیقه)
          </span>
        </div>

        <div className="space-y-2.5">
          {todaySessions.length === 0 ? (
            <p className="text-xs text-white/40 text-center py-6">
              هنوز جلسه‌ای برای امروز ثبت نشده است. اولین تایمر تمرکز را استارت بزنید!
            </p>
          ) : (
            todaySessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 text-xs"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-white font-bold">{s.taskName}</span>
                </div>
                <div className="flex items-center gap-3 text-white/40">
                  <span>{toPersianDigits(s.durationMinutes || 25)} دقیقه</span>
                  <span className="text-indigo-400 font-bold">+{toPersianDigits(s.durationMinutes || 25)} XP</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

