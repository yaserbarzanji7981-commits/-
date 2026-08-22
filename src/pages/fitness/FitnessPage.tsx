import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Plus,
  Flame,
  Clock,
  Sparkles,
  Zap,
  Activity,
  CheckCircle2,
  Trash2,
  X,
  Target,
  Trophy,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { WorkoutSession, WorkoutExercise } from '../../types';

interface FitnessPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const FitnessPage: React.FC<FitnessPageProps> = ({ onAddXp }) => {
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [caloriesBurned, setCaloriesBurned] = useState(350);
  const [targetMuscles, setTargetMuscles] = useState('سینه و بازو');
  const [exercisesList, setExercisesList] = useState<WorkoutExercise[]>([
    { name: 'پرس سینه دمبل', sets: 4, reps: 10, weightKg: 20 },
    { name: 'شنا سوئدی', sets: 3, reps: 15 },
  ]);

  const presets = [
    {
      title: 'هەڵپەڕکێ (کاردیو و رقص پرشور کردی)',
      desc: 'سوزاندن کالری بالا، تقویت عضلات دوقلو، ساق پا و هماهنگی عصب و عضله با شور و نشاط بی‌نظیر',
      duration: 40,
      calories: 450,
      muscles: 'پاها، قلب و عروق، استقامت',
    },
    {
      title: 'تمرین قدرتی فول بادی (Full Body)',
      desc: 'اسکات، پرس سرشانه، ددلیفت، بارفیکس و کرانچ شکم',
      duration: 50,
      calories: 380,
      muscles: 'کل عضلات بدن، میان‌تنه',
    },
    {
      title: 'تمرین سریع هیت در منزل (HIIT)',
      desc: 'شنا، برپی، لانج، پلانک و پروانه بدون نیاز به وزنه',
      duration: 25,
      calories: 260,
      muscles: 'چربی‌سوزی، چابکی و کور',
    },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const s = await db.workouts.reverse().toArray();
    setSessions(s);
  };

  const handleSaveWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    sound.playClick();

    const newSession: WorkoutSession = {
      id: `w_${Date.now()}`,
      title,
      category: 'strength',
      date: new Date().toISOString().split('T')[0],
      durationMinutes,
      caloriesBurned,
      targetMuscles: targetMuscles.split('،').map((m) => m.trim()),
      exercises: exercisesList,
    };

    await db.workouts.add(newSession);
    sound.playSuccess();
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    onAddXp(50, `ثبت تمرین: ${title}`, 'fitness');

    setTitle('');
    setShowModal(false);
    loadData();
  };

  const applyPreset = (p: typeof presets[0]) => {
    setTitle(p.title);
    setDurationMinutes(p.duration);
    setCaloriesBurned(p.calories);
    setTargetMuscles(p.muscles);
    setShowModal(true);
  };

  const deleteSession = async (id: string) => {
    if (!confirm('آیا مایل به حذف این جلسه تمرینی هستید؟')) return;
    sound.playClick();
    await db.workouts.delete(id);
    loadData();
  };

  const totalCalories = sessions.reduce((sum, s) => sum + (s.caloriesBurned || 0), 0);
  const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  return (
    <div id="jiyan-fitness-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">ورزش، تندرستی و تحرک (Fitness)</h1>
              <p className="text-xs text-white/40">
                ردیابی تمرینات، کالری‌سوزی، ثبت ست‌ها، وزنه‌ها و هماهنگی جسمی
              </p>
            </div>
          </div>
        </div>

        <button
          id="add-workout-btn"
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black glow-effect-subtle transition active:scale-95 relative z-10 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت جلسه تمرینی</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">جلسات تمرینی</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-white mb-1">
              {toPersianDigits(sessions.length)} جلسه
            </div>
            <p className="text-[11px] text-white/40">ثبت‌شده در تقویم تناسب ژیان</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">کل کالری مصرفی</span>
            <Flame className="w-4 h-4 text-rose-400 fill-rose-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-rose-300 mb-1">
              {toPersianDigits(totalCalories)} کیلوکالری
            </div>
            <p className="text-[11px] text-white/40">انرژی سوخته در جلسات فعال</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">مجموع دقایق تحرک</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-amber-300 mb-1">
              {toPersianDigits(totalMinutes)} دقیقه
            </div>
            <p className="text-[11px] text-white/40">معادل {toPersianDigits((totalMinutes / 60).toFixed(1))} ساعت فعالیت بدنی</p>
          </div>
        </div>
      </div>

      {/* Quick Workout Presets */}
      <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">الگوهای تمرینی پیشنهادی ژیان</h2>
          <span className="text-xs text-white/40">شروع سریع با یک کلیک</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {presets.map((p, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-emerald-500/30 transition flex flex-col justify-between space-y-3 group"
            >
              <div>
                <h3 className="text-xs font-bold text-white mb-1.5 group-hover:text-emerald-400 transition">{p.title}</h3>
                <p className="text-[11px] text-white/50 leading-relaxed">{p.desc}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[11px] text-white/40">
                <span>{toPersianDigits(p.duration)} دقیقه • {toPersianDigits(p.calories)} کالری</span>
                <button
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition flex items-center gap-1"
                >
                  <span>انتخاب</span>
                  <span>←</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Workout History */}
      <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">تاریخچه تمرینات</h2>
          <span className="text-xs text-white/40">ثبت‌های اخیر</span>
        </div>

        <div className="space-y-3">
          {sessions.length === 0 ? (
            <p className="text-xs text-white/40 text-center py-8">
              هنوز جلسه‌ای ثبت نشده است. از دکمه «ثبت جلسه تمرینی» یا الگوهای بالا استفاده کنید!
            </p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                      <Activity className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xs md:text-sm font-bold text-white mb-0.5">{s.title}</h3>
                      <p className="text-[11px] text-white/40">
                        تاریخ: {toPersianDigits(s.date)} • مدت: {toPersianDigits(s.durationMinutes)} دقیقه • کالری: {toPersianDigits(s.caloriesBurned || 0)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteSession(s.id)}
                    className="p-2 rounded-xl text-white/30 hover:text-rose-400 hover:bg-white/5 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {s.exercises && s.exercises.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-2 border-t border-white/5">
                    {s.exercises.map((ex, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-black/20 text-[11px] text-white/70 border border-white/5">
                        <span className="font-bold text-white block mb-0.5">{ex.name}</span>
                        <span className="text-white/40 text-[10px]">
                          {toPersianDigits(ex.sets)} ست × {toPersianDigits(ex.reps)} تکرار {ex.weightKg ? `(${toPersianDigits(ex.weightKg)} ک)` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleSaveWorkout}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">ثبت جلسه تمرینی جدید</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عنوان تمرین</label>
              <input
                type="text"
                placeholder="مثلاً: تمرین سینه و پشت بازو، کاردیو..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/60 block mb-1.5">مدت زمان (دقیقه)</label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-emerald-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-white/60 block mb-1.5">کالری تخمینی</label>
                <input
                  type="number"
                  value={caloriesBurned}
                  onChange={(e) => setCaloriesBurned(parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عضلات هدف (با ویرگول)</label>
              <input
                type="text"
                value={targetMuscles}
                onChange={(e) => setTargetMuscles(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black transition glow-effect-subtle"
              >
                ثبت تمرین
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 text-xs transition"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

