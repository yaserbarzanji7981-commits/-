import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Flame,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  HeartHandshake,
  Brain,
  AlertTriangle,
  X,
  Target,
  Trophy,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { NoFapRecord } from '../../types';

interface NoFapPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const NoFapPage: React.FC<NoFapPageProps> = ({ onAddXp }) => {
  const [record, setRecord] = useState<NoFapRecord | null>(null);
  const [showEmergency, setShowEmergency] = useState(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathCount, setBreathCount] = useState(4);

  useEffect(() => {
    loadRecord();
  }, []);

  const loadRecord = async () => {
    const list = await db.nofap.toArray();
    if (list.length > 0) {
      setRecord(list[0]);
    } else {
      const initial: NoFapRecord = {
        id: 'nofap_1',
        startDate: new Date().toISOString(),
        currentStreakDays: 14,
        bestStreakDays: 45,
        urgesBlocked: 8,
        relapsesCount: 1,
      };
      await db.nofap.add(initial);
      setRecord(initial);
    }
  };

  // Emergency Breathing cycle
  useEffect(() => {
    let timer: any;
    if (showEmergency) {
      // 4s Inhale -> 7s Hold -> 8s Exhale
      const runCycle = () => {
        setBreathPhase('inhale');
        setBreathCount(4);

        setTimeout(() => {
          setBreathPhase('hold');
          setBreathCount(7);
        }, 4000);

        setTimeout(() => {
          setBreathPhase('exhale');
          setBreathCount(8);
        }, 11000);
      };

      runCycle();
      timer = setInterval(runCycle, 19000);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [showEmergency]);

  const handleUrgeOvercome = async () => {
    if (!record) return;
    sound.playSuccess();
    confetti({ particleCount: 50, spread: 60 });

    const updatedUrges = record.urgesBlocked + 1;
    await db.nofap.update(record.id, { urgesBlocked: updatedUrges });
    onAddXp(50, 'مهار اراده و وسوسه (دژ اراده)', 'nofap');

    setShowEmergency(false);
    loadRecord();
  };

  const handleResetStreak = async () => {
    if (!confirm('آیا می‌خواهید شمارنده را صفر کنید؟ به یاد داشته باشید لغزش پایان مسیر نیست، بلکه فرصتی برای درس گرفتن است.')) return;
    if (!record) return;

    sound.playClick();
    await db.nofap.update(record.id, {
      currentStreakDays: 0,
      relapsesCount: record.relapsesCount + 1,
      startDate: new Date().toISOString(),
    });

    loadRecord();
  };

  const wisdomQuotes = [
    {
      fa: 'کسی که بر امیال و شهوات خویش چیره شود، نیرومندتر از کسی است که شهری را فتح کند.',
      ku: 'ئەو کەسەی زاڵ دەبێت بەسەر ئارەزووەکانی، لە داگیرکەری شارێک بەهێزترە.',
      author: 'حکمت کهن',
    },
    {
      fa: 'دوپامین ارزان قیمت و سریع، انگیزه و اشتیاق آینده شما را به تاراج می‌برد.',
      ku: 'چێژی کاتی و هەرزان، هێز و ئیرادەی داهاتووت دەسووتێنێت.',
      author: 'روانشناسی عصب‌شناختی',
    },
  ];

  const currentStreak = record?.currentStreakDays || 0;
  const bestStreak = record?.bestStreakDays || 0;

  return (
    <div id="jiyan-nofap-page" className="space-y-6 animate-fade-in pb-16 max-w-4xl mx-auto">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">دژ اراده و تسلط بر خود (Willpower)</h1>
              <p className="text-xs text-white/40">
                سم‌زدایی دوپامین، رهایی از عادات مخرب، ارتقای شفافیت ذهنی و پایداری
              </p>
            </div>
          </div>
        </div>

        <button
          id="emergency-urge-btn"
          type="button"
          onClick={() => {
            sound.playClick();
            setShowEmergency(true);
          }}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black glow-effect transition active:scale-95 animate-pulse relative z-10 w-full sm:w-auto justify-center"
        >
          <AlertTriangle className="w-4 h-4" />
          <span>سپر اضطراری وسوسه (SOS)</span>
        </button>
      </div>

      {/* Main Counter Display */}
      <div className="p-8 md:p-10 rounded-3xl glass-panel card-gradient border border-white/10 text-center space-y-5 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <span className="text-xs font-bold text-white/40 uppercase tracking-widest block">
          تداوم روزهای پاکی و تسلط بر خود
        </span>

        <div className="flex items-center justify-center gap-4">
          <Flame className="w-12 h-12 text-amber-400 fill-amber-400 animate-bounce" />
          <span className="text-6xl md:text-8xl font-light text-white tracking-tighter">
            {toPersianDigits(currentStreak)}
          </span>
          <span className="text-2xl md:text-3xl font-light text-white/40">روز</span>
        </div>

        <p className="text-xs text-white/50">
          رکورد بالاترین پایداری: <strong className="text-white font-bold">{toPersianDigits(bestStreak)} روز</strong> • وسوسه‌های مهارشده: <strong className="text-emerald-400 font-bold">{toPersianDigits(record?.urgesBlocked || 0)} بار</strong>
        </p>

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={handleResetStreak}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-white/40 hover:text-rose-300 text-xs transition border border-white/5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ثبت لغزش و شروع مجدد</span>
          </button>
        </div>
      </div>

      {/* Wisdom Quotes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {wisdomQuotes.map((q, idx) => (
          <div
            key={idx}
            className="p-6 rounded-3xl glass-panel card-gradient border border-white/10 space-y-2.5"
          >
            <p className="text-xs md:text-sm text-white/90 font-medium leading-relaxed">
              «{q.fa}»
            </p>
            <p className="text-xs text-amber-300/80 font-normal leading-relaxed">
              «{q.ku}»
            </p>
            <span className="text-[10px] text-white/40 block pt-1">— {q.author}</span>
          </div>
        ))}
      </div>

      {/* Emergency Breathing Modal */}
      {showEmergency && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none select-none"
          onClick={() => setShowEmergency(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl text-center space-y-6 relative my-auto max-h-[82vh] overflow-y-auto text-[var(--text-primary)]"
          >
            <button
              type="button"
              onClick={() => setShowEmergency(false)}
              className="absolute top-5 right-5 text-white/40 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-center gap-2 text-rose-400">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
              <h3 className="text-lg font-bold text-white">مهار اضطراری وسوسه</h3>
            </div>

            <p className="text-xs text-white/60 leading-relaxed">
              این موج هورمونی تنها ۵ الی ۱۰ دقیقه طول می‌کشد. با ریتم تنفس ۴-۷-۸ همراه شوید تا اکسیژن به قشر پیش‌پیشانی مغز برسد.
            </p>

            {/* Breathing Visualizer Ring */}
            <div className="py-4 flex flex-col items-center justify-center">
              <div
                className={`w-44 h-44 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-1000 ${
                  breathPhase === 'inhale'
                    ? 'border-indigo-400 scale-110 bg-indigo-500/15'
                    : breathPhase === 'hold'
                    ? 'border-amber-400 scale-110 bg-amber-500/15'
                    : 'border-emerald-400 scale-90 bg-emerald-500/15'
                }`}
              >
                <span className="text-base font-bold text-white">
                  {breathPhase === 'inhale' ? 'دم عمیق (۴ ثانیه)' : breathPhase === 'hold' ? 'حبس نفس (۷ ثانیه)' : 'بازدم آرام (۸ ثانیه)'}
                </span>
                <span className="text-[11px] text-white/40 mt-1">آرامش عصب واگ</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleUrgeOvercome}
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black glow-effect transition active:scale-95"
              >
                وسوسه را شکست دادم (+۵۰ XP) ✓
              </button>

              <button
                type="button"
                onClick={() => setShowEmergency(false)}
                className="w-full py-2.5 rounded-2xl bg-white/5 text-white/40 hover:text-white text-xs transition"
              >
                بستن پنجره
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

