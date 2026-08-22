import React, { useState, useEffect } from 'react';
import {
  Moon,
  Plus,
  Star,
  Sparkles,
  CloudMoon,
  TrendingUp,
  Brain,
  Clock,
  Trash2,
  X,
  Bed,
  Sun,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Area, AreaChart } from 'recharts';
import { db } from '../../db/db';
import { toPersianDigits, formatMinutesToHours } from '../../lib/format';
import { sound } from '../../lib/audio';
import { SleepRecord } from '../../types';

interface SleepPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const SleepPage: React.FC<SleepPageProps> = ({ onAddXp }) => {
  const [records, setRecords] = useState<SleepRecord[]>([]);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [bedTime, setBedTime] = useState('23:30');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [qualityScore, setQualityScore] = useState(5);
  const [dreams, setDreams] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const sl = await db.sleepRecords.reverse().toArray();
    setRecords(sl);
  };

  const calculateDuration = (bed: string, wake: string): number => {
    const [bH, bM] = bed.split(':').map(Number);
    const [wH, wM] = wake.split(':').map(Number);

    let bedMin = bH * 60 + bM;
    let wakeMin = wH * 60 + wM;

    if (wakeMin <= bedMin) {
      wakeMin += 24 * 60; // Slept past midnight
    }

    return wakeMin - bedMin;
  };

  const handleSaveSleep = async (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();

    const duration = calculateDuration(bedTime, wakeTime);

    const newRecord: SleepRecord = {
      id: `s_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      bedTime,
      wakeTime,
      durationMinutes: duration,
      qualityScore,
      dreams: dreams.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    await db.sleepRecords.add(newRecord);
    sound.playSuccess();
    onAddXp(35, 'ثبت کیفیت خواب شبانه', 'sleep');

    setDreams('');
    setNotes('');
    setShowModal(false);
    loadData();
  };

  const deleteRecord = async (id: string) => {
    if (!confirm('آیا مایل به حذف این رکورد خواب هستید؟')) return;
    sound.playClick();
    await db.sleepRecords.delete(id);
    loadData();
  };

  // Metrics
  const avgDuration =
    records.length > 0
      ? Math.round(
          records.reduce((sum, r) => sum + r.durationMinutes, 0) / records.length
        )
      : 450;

  const avgQuality =
    records.length > 0
      ? (
          records.reduce((sum, r) => sum + r.qualityScore, 0) / records.length
        ).toFixed(1)
      : '5.0';

  // Chart data
  const chartData = records.slice(0, 7).reverse().map((r) => ({
    date: r.date.split('-').slice(1).join('/'),
    duration: Number((r.durationMinutes / 60).toFixed(1)),
    quality: r.qualityScore,
  }));

  return (
    <div id="jiyan-sleep-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">خواب، رویا و ریتم زیستی (Sleep)</h1>
              <p className="text-xs text-white/40">
                ردیابی چرخه شبانه‌روزی، تحلیل کیفیت خواب عمیق و ثبت ناخودآگاه رویاها
              </p>
            </div>
          </div>
        </div>

        <button
          id="add-sleep-btn"
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold glow-effect-subtle transition active:scale-95 relative z-10 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>ثبت خواب دیشب</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">میانگین مدت خواب</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-white mb-1">
              {formatMinutesToHours(avgDuration)}
            </div>
            <p className="text-[11px] text-emerald-400 font-medium">محدوده ایده‌آل سلامت (۷ الی ۸ ساعت)</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">میانگین کیفیت خواب</span>
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-amber-300 mb-1 flex items-baseline gap-1">
              <span>{toPersianDigits(avgQuality)}</span>
              <span className="text-sm text-white/40 font-normal">از ۵</span>
            </div>
            <p className="text-[11px] text-white/40">سرحالی و بازتوانی صبحگاهی</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">تعداد شب‌های ردیابی‌شده</span>
            <Moon className="w-4 h-4 text-purple-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-purple-300 mb-1">
              {toPersianDigits(records.length)} شب
            </div>
            <p className="text-[11px] text-white/40">تداوم در نظم ریتم شبانه‌روزی</p>
          </div>
        </div>
      </div>

      {/* Sleep Trend Chart & Dream Diary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Chart */}
        <div className="lg:col-span-2 p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">روند ساعات خواب (۷ شب اخیر)</h2>
            <span className="text-xs text-white/40">برحسب ساعت</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="sleepColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#525252" fontSize={11} tickLine={false} axisLine={{ stroke: '#262626' }} />
                <YAxis stroke="#525252" fontSize={10} tickLine={false} domain={[0, 12]} axisLine={{ stroke: '#262626' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(10, 10, 10, 0.9)',
                    backdropFilter: 'blur(12px)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    color: '#fff',
                    fontSize: '11px',
                    direction: 'rtl',
                  }}
                  formatter={(v: any) => [`${toPersianDigits(v)} ساعت`, 'مدت خواب']}
                />
                <Area
                  type="monotone"
                  dataKey="duration"
                  name="ساعت خواب"
                  stroke="#818cf8"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#sleepColor)"
                  dot={{ r: 4, fill: '#818cf8', strokeWidth: 2, stroke: '#050505' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Science-backed Circadian Tips */}
        <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-indigo-500/20 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <Brain className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">توصیه‌های خواب عمیق</h2>
          </div>
          <div className="space-y-3 text-xs text-white/70 leading-relaxed">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5">
              <p className="font-bold text-indigo-300 mb-1">💡 قطع نور آبی مانیتور</p>
              <p className="text-white/40 text-[11px]">حداقل ۱ ساعت قبل از خواب برای ترشح حداکثری هورمون ملاتونین گوشی را کنار بگذارید.</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5">
              <p className="font-bold text-amber-300 mb-1">☕ محدودیت کافئین</p>
              <p className="text-white/40 text-[11px]">نیمه عمر کافئین حدود ۶ ساعت است؛ بعد از ساعت ۴ عصر قهوه میل نکنید.</p>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/5">
              <p className="font-bold text-emerald-300 mb-1">🌡️ دمای بهینه اتاق خواب</p>
              <p className="text-white/40 text-[11px]">دمای حدود ۱۸ تا ۲۰ درجه سانتی‌گراد عمیق‌ترین مراحل خواب REM و آرامش را ایجاد می‌کند.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Sleep Log History & Dreams */}
      <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">دفترچه خواب و رویاها</h2>
          <span className="text-xs text-white/40">ثبت‌های اخیر</span>
        </div>

        <div className="space-y-3">
          {records.length === 0 ? (
            <p className="text-xs text-white/40 text-center py-8">
              هنوز سابقه خوابی ثبت نشده است. با دکمه «ثبت خواب دیشب» اولین رکورد را ایجاد کنید!
            </p>
          ) : (
            records.map((r) => (
              <div
                key={r.id}
                className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                      <CloudMoon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-xs md:text-sm font-bold text-white mb-0.5">
                        {formatMinutesToHours(r.durationMinutes)} خواب عمیق
                      </h3>
                      <p className="text-[11px] text-white/40">
                        خوابیدن: {toPersianDigits(r.bedTime)} • بیداری: {toPersianDigits(r.wakeTime)} • تاریخ: {toPersianDigits(r.date)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5 text-amber-400 text-xs">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < r.qualityScore ? 'fill-amber-400' : 'text-white/10'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteRecord(r.id)}
                      className="p-2 rounded-xl text-white/30 hover:text-rose-400 hover:bg-white/5 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {r.dreams && (
                  <div className="p-4 rounded-xl bg-black/20 border border-white/5 text-xs text-white/70">
                    <span className="font-bold text-indigo-300 block mb-1">💭 یادداشت رویا:</span>
                    <p className="text-white/50 leading-relaxed text-[11px]">{r.dreams}</p>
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
            onSubmit={handleSaveSleep}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">ثبت جزئیات خواب دیشب</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/60 block mb-1.5 flex items-center gap-1">
                  <Bed className="w-3.5 h-3.5 text-indigo-400" />
                  <span>زمان خوابیدن</span>
                </label>
                <input
                  type="time"
                  value={bedTime}
                  onChange={(e) => setBedTime(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
              <div>
                <label className="text-xs text-white/60 block mb-1.5 flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>زمان بیدار شدن</span>
                </label>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={(e) => setWakeTime(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-2">امتیاز کیفیت خواب (۱ تا ۵)</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((score) => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setQualityScore(score)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                      qualityScore === score
                        ? 'bg-indigo-500 text-white glow-effect-subtle'
                        : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span>{toPersianDigits(score)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">رویاهای شبانه و خواب‌ها (اختیاری)</label>
              <textarea
                rows={3}
                placeholder="رویایی دیدید؟ اینجا برای حافظه ناخودآگاه بنویسید..."
                value={dreams}
                onChange={(e) => setDreams(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold transition glow-effect-subtle"
              >
                ثبت در ژیان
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

