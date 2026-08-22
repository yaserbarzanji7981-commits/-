import React, { useState, useEffect } from 'react';
import {
  CheckSquare,
  Plus,
  Flame,
  Sparkles,
  Trash2,
  Calendar,
  Activity,
  Heart,
  BookOpen,
  DollarSign,
  Sun,
  Layers,
  Zap,
  Award,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { Habit, HabitLog } from '../../types';

interface HabitsPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const HabitsPage: React.FC<HabitsPageProps> = ({ onAddXp }) => {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [logs, setLogs] = useState<HabitLog[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<'health' | 'mind' | 'productivity' | 'finance' | 'social'>('health');
  const [color, setColor] = useState('#6366f1');
  const [targetDays, setTargetDays] = useState(7);

  const todayStr = new Date().toISOString().split('T')[0];

  // Past 7 days dates with Persian weekday initials
  const dayNames = ['یک', 'دو', 'سه', 'چهار', 'پنج', 'جمعه', 'شنبه'];
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dayOfWeek = d.getDay(); // 0 is Sunday
    return {
      dateStr: d.toISOString().split('T')[0],
      dayName: dayNames[dayOfWeek],
      dayNumber: d.getDate(),
    };
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const h = await db.habits.toArray();
    const l = await db.habitLogs.toArray();
    setHabits(h);
    setLogs(l);
  };

  const handleToggleHabit = async (habit: Habit, dateStr: string) => {
    sound.playClick();
    const existing = logs.find((l) => l.habitId === habit.id && l.date === dateStr);
    const newStatus = !existing?.completed;

    if (existing) {
      await db.habitLogs.update(existing.id, { completed: newStatus });
    } else {
      await db.habitLogs.add({
        id: `hl_${Date.now()}_${Math.random()}`,
        habitId: habit.id,
        date: dateStr,
        completed: newStatus,
      });
    }

    if (newStatus && dateStr === todayStr) {
      sound.playSuccess();
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
      onAddXp(20, `تکمیل عادت: ${habit.name}`, 'habit');

      await db.habits.update(habit.id, {
        currentStreak: habit.currentStreak + 1,
        bestStreak: Math.max(habit.bestStreak, habit.currentStreak + 1),
      });
    }

    loadData();
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newHabit: Habit = {
      id: `h_${Date.now()}`,
      name,
      category,
      icon: 'Activity',
      color,
      frequency: 'daily',
      targetDaysPerWeek: targetDays,
      currentStreak: 0,
      bestStreak: 0,
      createdAt: todayStr,
    };

    await db.habits.add(newHabit);
    sound.playSuccess();
    onAddXp(30, `تعریف عادت نو: ${name}`, 'habit');

    setName('');
    setShowAddModal(false);
    loadData();
  };

  const handleDeleteHabit = async (id: string) => {
    if (!confirm('آیا مایل به حذف این عادت هستید؟')) return;
    sound.playClick();
    await db.habits.delete(id);
    loadData();
  };

  const filteredHabits = selectedCategory === 'all'
    ? habits
    : habits.filter((h) => h.category === selectedCategory);

  const completedTodayCount = habits.filter((h) =>
    logs.some((l) => l.habitId === h.id && l.date === todayStr && l.completed)
  ).length;

  const totalStreakSum = habits.reduce((acc, h) => acc + h.currentStreak, 0);

  return (
    <div id="jiyan-habits-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <CheckSquare className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">عادت‌های روزانه و استمرار</h1>
              <p className="text-xs text-white/40">
                «تکرار کوچک‌ترین کارهای روزانه، بزرگ‌ترین دگرگونی‌های ژیان را خلق می‌کند»
              </p>
            </div>
          </div>
        </div>

        <button
          id="add-habit-btn"
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl accent-bg hover:bg-indigo-500 text-white text-xs font-bold glow-effect-subtle transition active:scale-95 relative z-10 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>عادت جدید</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">تکمیل شده امروز</span>
            <CheckSquare className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-white mb-1">
              {toPersianDigits(completedTodayCount)} از {toPersianDigits(habits.length)}
            </div>
            <p className="text-[11px] text-white/40">
              {habits.length > 0
                ? `${toPersianDigits(Math.round((completedTodayCount / habits.length) * 100))}٪ تحقق روزانه`
                : 'هنوز عادتی ثبت نشده'}
            </p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">زنجیره پیوستگی فعال</span>
            <Flame className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-amber-400 mb-1">
              {toPersianDigits(totalStreakSum)} روز مجموع
            </div>
            <p className="text-[11px] text-white/40">مجموع روزهای استمرار در تمام عادات</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">سطح نظم فردی</span>
            <Award className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-indigo-300 mb-1">
              عالی و در حال پیشرفت
            </div>
            <p className="text-[11px] text-white/40">مبتنی بر عملکرد ۷ روز اخیر</p>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all', label: 'همه عادات' },
          { id: 'health', label: 'سلامت و ورزش' },
          { id: 'mind', label: 'ذهن و آرامش' },
          { id: 'productivity', label: 'بهره‌وری و کار' },
          { id: 'finance', label: 'مالی و سرمایه‌گذاری' },
          { id: 'social', label: 'روابط و جامعه' },
        ].map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition ${
              selectedCategory === cat.id
                ? 'bg-indigo-600 text-white font-bold glow-effect-subtle'
                : 'glass-panel text-white/50 hover:text-white border border-white/5'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Habits List with 7-Day Matrix */}
      <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">ماتریس پیشرفت ۷ روز اخیر</h2>
          <span className="text-xs text-white/40">برای علامت‌زدن روی روزها کلیک کنید</span>
        </div>

        <div className="space-y-3 pt-1">
          {filteredHabits.length === 0 ? (
            <p className="text-xs text-white/40 text-center py-10">
              عادتی در این دسته یافت نشد. با کلیک روی «عادت جدید» نخستین جوانه را بکارید!
            </p>
          ) : (
            filteredHabits.map((habit) => (
              <div
                key={habit.id}
                className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Habit Info */}
                <div className="flex items-center gap-3.5">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-bold shadow-sm"
                    style={{ backgroundColor: `${habit.color}25`, color: habit.color, border: `1px solid ${habit.color}40` }}
                  >
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white mb-1">{habit.name}</h3>
                    <div className="flex items-center gap-3 text-[11px] text-white/40">
                      <span className="flex items-center gap-1 text-amber-400 font-bold">
                        <Flame className="w-3.5 h-3.5 fill-amber-500" />
                        {toPersianDigits(habit.currentStreak)} روز پیاپی
                      </span>
                      <span>رکورد: {toPersianDigits(habit.bestStreak)} روز</span>
                    </div>
                  </div>
                </div>

                {/* 7-Day Checks */}
                <div className="flex items-center justify-between lg:justify-end gap-3">
                  <div className="flex items-center gap-2">
                    {past7Days.map((dayObj, idx) => {
                      const isToday = dayObj.dateStr === todayStr;
                      const isDone = logs.some((l) => l.habitId === habit.id && l.date === dayObj.dateStr && l.completed);

                      return (
                        <button
                          key={dayObj.dateStr}
                          type="button"
                          onClick={() => handleToggleHabit(habit, dayObj.dateStr)}
                          className={`w-9 h-10 rounded-xl border flex flex-col items-center justify-center transition active:scale-95 ${
                            isDone
                              ? 'accent-bg border-indigo-500 text-white font-bold glow-effect-subtle'
                              : 'bg-black/30 border-white/10 text-white/40 hover:border-white/30'
                          } ${isToday ? 'ring-2 ring-indigo-500/50' : ''}`}
                          title={`${dayObj.dateStr} - ${isDone ? 'انجام شده' : 'ثبت نشده'}`}
                        >
                          <span className="text-[9px] opacity-70 mb-0.5">{dayObj.dayName}</span>
                          {isDone ? (
                            <span className="text-xs font-bold">✓</span>
                          ) : (
                            <span className="text-[10px]">{toPersianDigits(dayObj.dayNumber)}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteHabit(habit.id)}
                    className="p-2 rounded-xl text-white/30 hover:text-rose-400 hover:bg-white/5 transition mr-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Habit Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleCreateHabit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">تعریف عادت پایدار جدید</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">نام عادت</label>
              <input
                type="text"
                placeholder="مثلاً: نوشیدن آب لیموترش صبحگاهی، مطالعه، پیاده‌روی..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">حوزه و دسته‌بندی</label>
              <select
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
              >
                <option value="health">سلامت و تندرستی</option>
                <option value="mind">ذهن‌آگاهی و آرامش</option>
                <option value="productivity">بهره‌وری و کار</option>
                <option value="finance">رشد مالی و پس‌انداز</option>
                <option value="social">روابط و جامعه</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">هدف تکرار در هفته (روز)</label>
              <input
                type="number"
                min="1"
                max="7"
                value={targetDays}
                onChange={(e) => setTargetDays(parseInt(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-2">رنگ شناسه</label>
              <div className="flex gap-2.5">
                {['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full transition ${
                      color === c ? 'ring-2 ring-white scale-110' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl accent-bg hover:bg-indigo-500 text-white text-xs font-bold transition glow-effect-subtle"
              >
                شروع عادت
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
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

