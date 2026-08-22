import React, { useState } from 'react';
import {
  CloudRain,
  Waves,
  Flame,
  Wind,
  Volume2,
  VolumeX,
  Sparkles,
  Zap,
  Music,
  Radio,
  Clock,
} from 'lucide-react';
import { sound, AmbientType } from '../../lib/audio';

export const AmbientPlayer: React.FC = () => {
  const [current, setCurrent] = useState<AmbientType | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [volume, setVolume] = useState(80);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(null);

  const toggleSound = (type: AmbientType) => {
    if (current === type) {
      sound.stopAmbient();
      setCurrent(null);
    } else {
      sound.playAmbient(type, timerMinutes || undefined);
      setCurrent(type);
    }
  };

  const handleVolumeChange = (newVal: number) => {
    setVolume(newVal);
    sound.setMasterVolume(newVal / 100);
  };

  const handleSetTimer = (minutes: number | null) => {
    setTimerMinutes(minutes);
    if (current) {
      sound.playAmbient(current, minutes || undefined);
    }
  };

  const stopAll = () => {
    sound.stopAmbient();
    setCurrent(null);
  };

  const sounds = [
    { id: 'binaural', label: 'موج گاما ۴۰ هرتز (تمرکز عمیق)', icon: Zap, color: 'text-indigo-400', bg: 'hover:bg-indigo-500/10' },
    { id: 'drone', label: 'طنین مدیتیشن دف و تنبور', icon: Music, color: 'text-amber-400', bg: 'hover:bg-amber-500/10' },
    { id: 'rain', label: 'باران کوهستان زاگرس', icon: CloudRain, color: 'text-blue-400', bg: 'hover:bg-blue-500/10' },
    { id: 'stream', label: 'جویبار زلال سرچشمه', icon: Waves, color: 'text-teal-400', bg: 'hover:bg-teal-500/10' },
    { id: 'brown', label: 'نویز قهوه‌ای (خواب و ریلکس)', icon: Radio, color: 'text-purple-400', bg: 'hover:bg-purple-500/10' },
    { id: 'fire', label: 'شومینه هیزمی گرم', icon: Flame, color: 'text-rose-400', bg: 'hover:bg-rose-500/10' },
    { id: 'breeze', label: 'نسیم بهاری دشت‌ها', icon: Wind, color: 'text-emerald-400', bg: 'hover:bg-emerald-500/10' },
  ] as const;

  return (
    <div className="relative">
      <button
        id="ambient-sound-toggle-btn"
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border transition text-xs font-medium ${
          current
            ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 glow-effect-subtle'
            : 'bg-white/5 hover:bg-white/10 border-white/5 text-white/50 hover:text-white'
        }`}
        title="صداهای آرامش‌بخش، امواج صوتی و تمرکز طبیعت"
      >
        {current ? (
          <>
            <Volume2 className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span className="hidden md:inline">
              {sounds.find((s) => s.id === current)?.label.split('(')[0]}
            </span>
          </>
        ) : (
          <>
            <VolumeX className="w-4 h-4" />
            <span className="hidden md:inline">اتمسفر صوتی</span>
          </>
        )}
      </button>

      {isOpen && (
        <div
          id="ambient-sound-dropdown"
          className="absolute left-0 top-full mt-2 w-72 p-4 rounded-3xl glass-panel card-gradient border border-white/10 shadow-2xl z-50 animate-fade-in space-y-3"
        >
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              سنتز زنده صوتی و امواج ذهنی
            </span>
            {current && (
              <button
                type="button"
                onClick={stopAll}
                className="text-[11px] text-rose-400 hover:text-rose-300 font-bold transition"
              >
                توقف
              </button>
            )}
          </div>

          {/* Sound list */}
          <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
            {sounds.map((s) => {
              const Icon = s.icon;
              const isActive = current === s.id;
              return (
                <button
                  key={s.id}
                  id={`ambient-${s.id}-btn`}
                  type="button"
                  onClick={() => toggleSound(s.id as AmbientType)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-xs transition ${
                    isActive
                      ? 'bg-indigo-600 text-white font-bold glow-effect-subtle'
                      : `text-white/70 ${s.bg} hover:text-white`
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : s.color}`} />
                    <span className="text-right">{s.label}</span>
                  </div>
                  {isActive && <span className="w-2 h-2 rounded-full bg-white animate-ping" />}
                </button>
              );
            })}
          </div>

          {/* Volume slider */}
          <div className="pt-2 border-t border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-white/50">
              <span>میزان بلندی صدا</span>
              <span className="font-mono">{volume}٪</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-full accent-indigo-500 h-1 bg-white/10 rounded-lg cursor-pointer"
            />
          </div>

          {/* Sleep / Focus Timer */}
          <div className="pt-2 border-t border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] text-white/50 mb-2">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              <span>تایمر خاموشی خودکار:</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {[
                { min: null, label: 'پیوسته' },
                { min: 15, label: '۱۵ د' },
                { min: 30, label: '۳۰ د' },
                { min: 60, label: '۶۰ د' },
              ].map((t) => (
                <button
                  key={String(t.min)}
                  type="button"
                  onClick={() => handleSetTimer(t.min)}
                  className={`py-1 rounded-lg text-[10px] font-bold transition ${
                    timerMinutes === t.min
                      ? 'bg-indigo-500 text-white'
                      : 'bg-white/5 text-white/40 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
