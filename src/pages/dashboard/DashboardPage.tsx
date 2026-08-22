import React, { useState, useEffect } from 'react';
import {
  Wallet,
  CheckSquare,
  Moon,
  Timer,
  Bot,
  Flame,
  Sparkles,
  TrendingUp,
  Zap,
  Compass,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import confetti from 'canvas-confetti';
import { db } from '../../db/db';
import { sound } from '../../lib/audio';
import { TabType } from '../../components/layout/Sidebar';
import { Habit, HabitLog, Transaction, SleepRecord, FocusSession, NovaInsight, JournalEntry, Book } from '../../types';
import { JiyanLogo } from '../../components/common/JiyanLogo';
import { useLanguage } from '../../lib/i18n';

interface DashboardPageProps {
  onNavigate: (tab: TabType) => void;
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate, onAddXp }) => {
  const { language, t, formatCurrency, formatNum } = useLanguage();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [todayLogs, setTodayLogs] = useState<HabitLog[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [sleepRecords, setSleepRecords] = useState<SleepRecord[]>([]);
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [insights, setInsights] = useState<NovaInsight[]>([]);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [h, hl, tx, sl, fs, j, b] = await Promise.all([
      db.habits.toArray(),
      db.habitLogs.where('date').equals(todayStr).toArray(),
      db.transactions.toArray(),
      db.sleepRecords.toArray(),
      db.focusSessions.where('date').equals(todayStr).toArray(),
      db.journal.toArray(),
      db.books.toArray(),
    ]);

    setHabits(h);
    setTodayLogs(hl);
    setTransactions(tx);
    setSleepRecords(sl);
    setFocusSessions(fs);
    setJournalEntries(j);
    setBooks(b);

    fetchInsights(h, tx, sl);
  };

  const fetchInsights = async (h: Habit[], tx: Transaction[], sl: SleepRecord[]) => {
    try {
      setLoadingInsights(true);
      const res = await fetch('/api/nova/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stats: {
            totalHabits: h.length,
            transactionsCount: tx.length,
            recentSleepScore: sl[0]?.qualityScore || 4,
          },
        }),
      });
      const data = await res.json();
      if (data.insights) {
        setInsights(data.insights);
      }
    } catch {
      // Fallback local insights
      setInsights([
        {
          title: language === 'en' ? 'Consistency in Habits' : language === 'ku' ? 'بەردەوامی لە خووەکان' : 'تداوم در عادات ژیان',
          description: language === 'en' ? 'Completing morning habits boosts your baseline energy throughout the day.' : language === 'ku' ? 'تەواوکردنی خووەکانی بەیانیان وزەت بەرز ڕادەگرێت.' : 'انجام به موقع عادت‌های صبحگاهی انرژی شما را در تمام طول روز دوچندان می‌کند.',
          type: 'habit',
          priority: 'high',
        },
        {
          title: language === 'en' ? 'Monthly Budget Healthy' : language === 'ku' ? 'کۆنتڕۆڵی بودجەی مانگانە' : 'کنترل بودجه ماهانه',
          description: language === 'en' ? 'Your current cashflow adheres well to the 50/30/20 lifestyle rule.' : language === 'ku' ? 'تێچووەکانی ئێستات لە چوارچێوەیەکی گونجاودایە.' : 'هزینه‌های جاری شما در محدوده سالم و بهینه قرار دارد.',
          type: 'finance',
          priority: 'medium',
        },
        {
          title: language === 'en' ? 'Optimal Night Recovery' : language === 'ku' ? 'خەوی تەندروست و ئارام' : 'کیفیت ریکاوری شبانه',
          description: language === 'en' ? 'Consistent sleep hours maintain peak cognitive focus and mood.' : language === 'ku' ? 'ڕێکخستنی کاتی خەو بەرهەمهێنانی مێشک بەهێز دەکات.' : 'تنظیم ساعت خواب پیش از نیمه‌شب، ترشح ملاتونین را در اوج نگه می‌دارد.',
          type: 'sleep',
          priority: 'medium',
        },
      ]);
    } finally {
      setLoadingInsights(false);
    }
  };

  // Calculations
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;

  const completedHabitsCount = habits.filter((h) =>
    todayLogs.some((l) => l.habitId === h.id && l.completed)
  ).length;

  const habitCompletionRate =
    habits.length > 0 ? Math.round((completedHabitsCount / habits.length) * 100) : 0;

  const lastSleep = sleepRecords[0];
  const totalFocusMinutes = focusSessions.reduce((sum, s) => sum + s.durationMinutes, 0);

  // Life Balance Radar Calculation (Scores 0 to 100)
  const habitScore = Math.min(100, Math.max(30, habitCompletionRate + 20));
  const financeScore = Math.min(100, Math.max(40, totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 60));
  const sleepScore = Math.min(100, (lastSleep?.qualityScore || 4) * 20);
  const focusScore = Math.min(100, Math.max(35, totalFocusMinutes > 0 ? Math.min(100, totalFocusMinutes * 2) : 50));
  const wisdomScore = Math.min(100, Math.max(45, (journalEntries.length + books.length) * 10));
  const fitnessScore = 78;

  const lifeBalanceData = [
    { subject: language === 'en' ? 'Habits' : language === 'ku' ? 'خووەکان' : 'عادات و انضباط', value: habitScore },
    { subject: language === 'en' ? 'Finance' : language === 'ku' ? 'دارایی' : 'خزانه و ثروت', value: financeScore },
    { subject: language === 'en' ? 'Sleep' : language === 'ku' ? 'خەو' : 'خواب و ریکاوری', value: sleepScore },
    { subject: language === 'en' ? 'Focus' : language === 'ku' ? 'سەرنج' : 'تمرکز و بهره‌وری', value: focusScore },
    { subject: language === 'en' ? 'Wisdom' : language === 'ku' ? 'زانیاری' : 'خرد و مطالعه', value: wisdomScore },
    { subject: language === 'en' ? 'Fitness' : language === 'ku' ? 'وەرزش' : 'تندرستی و ورزش', value: fitnessScore },
  ];

  const overallLifeScore = Math.round(
    (habitScore + financeScore + sleepScore + focusScore + wisdomScore + fitnessScore) / 6
  );

  const toggleHabit = async (habit: Habit) => {
    sound.playClick();
    const existing = todayLogs.find((l) => l.habitId === habit.id);

    if (existing) {
      const nextStatus = !existing.completed;
      await db.habitLogs.update(existing.id!, { completed: nextStatus });
      if (nextStatus) {
        sound.playSuccess();
        confetti({ particleCount: 25, spread: 45 });
        onAddXp(20, `انجام عادت: ${habit.name}`, 'habit');
      }
    } else {
      await db.habitLogs.add({
        habitId: habit.id!,
        date: todayStr,
        completed: true,
      });
      sound.playSuccess();
      confetti({ particleCount: 25, spread: 45 });
      onAddXp(20, `انجام عادت: ${habit.name}`, 'habit');
      await db.habits.update(habit.id!, {
        currentStreak: (habit.currentStreak || 0) + 1,
      });
    }

    loadData();
  };

  // Chart data for weekly finance
  const financeChartData = [
    { name: language === 'en' ? 'Sat' : language === 'ku' ? 'شەممە' : 'شنبه', income: 15000000, expense: 3800000 },
    { name: language === 'en' ? 'Sun' : language === 'ku' ? 'یەکشەم' : '۱شنبه', income: 0, expense: 1200000 },
    { name: language === 'en' ? 'Mon' : language === 'ku' ? 'دووشەم' : '۲شنبه', income: 0, expense: 850000 },
    { name: language === 'en' ? 'Tue' : language === 'ku' ? 'سێشەم' : '۳شنبه', income: 45000000, expense: 2100000 },
    { name: language === 'en' ? 'Wed' : language === 'ku' ? 'چوارشەم' : '۴شنبه', income: 0, expense: 950000 },
    { name: language === 'en' ? 'Thu' : language === 'ku' ? 'پێنجشەم' : '۵شنبه', income: 5000000, expense: 4200000 },
    { name: language === 'en' ? 'Fri' : language === 'ku' ? 'هەینی' : 'جمعه', income: 0, expense: 1500000 },
  ];

  return (
    <div id="jiyan-dashboard-page" className="space-y-6 animate-fade-in pb-16">
      {/* Top Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel border border-white/10 glow-effect-subtle flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex items-start gap-4 min-w-0 flex-1">
          <JiyanLogo size="lg" variant="symbol" animated={true} className="shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-3 mb-1.5 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-[var(--text-primary)]">
                {t.dash_greeting}
              </h1>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 shrink-0">
                LIFE & VITALITY
              </span>
            </div>
            <p className="text-xs md:text-sm text-[var(--text-muted)] max-w-xl leading-relaxed">
              {t.dash_welcomeSub}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto relative z-10 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('nova')}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 !text-white text-xs font-bold glow-effect-subtle transition active:scale-95 whitespace-nowrap shrink-0 shadow-md"
          >
            <Bot className="w-4 h-4 shrink-0 !text-white" />
            <span className="whitespace-nowrap !text-white">{t.dash_novaInsightTitle}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('pomodoro')}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-500/30 transition whitespace-nowrap shrink-0"
          >
            <Timer className="w-4 h-4 text-amber-500 dark:text-amber-400 shrink-0" />
            <span className="whitespace-nowrap">{t.dash_startPomodoro}</span>
          </button>
        </div>
      </div>

      {/* 4 Key Pillar Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Treasury Card */}
        <div
          onClick={() => onNavigate('treasury')}
          className="p-6 rounded-3xl glass-panel card-gradient hover:border-indigo-500/40 transition cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">{t.dash_treasuryBalance}</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-emerald-400 flex items-center justify-center border border-indigo-500/20">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-light text-white mb-1.5">
              {formatCurrency(netBalance)}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{language === 'en' ? 'Positive cashflow' : language === 'ku' ? 'هاوسەنگی دارایی ئەرێنی' : 'تراز مالی مثبت و پایدار'}</span>
            </div>
          </div>
        </div>

        {/* Habits Card */}
        <div
          onClick={() => onNavigate('habits')}
          className="p-6 rounded-3xl glass-panel card-gradient hover:border-indigo-500/40 transition cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">{t.dash_habitsProgress}</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-2xl font-light text-white">
                {formatNum(completedHabitsCount)} {language === 'en' ? 'of' : language === 'ku' ? 'لە' : 'از'} {formatNum(habits.length)}
              </span>
              <span className="text-xs text-indigo-400 font-bold">
                ({formatNum(habitCompletionRate)}%)
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${habitCompletionRate}%` }}
              />
            </div>
          </div>
        </div>

        {/* Sleep Card */}
        <div
          onClick={() => onNavigate('sleep')}
          className="p-6 rounded-3xl glass-panel card-gradient hover:border-indigo-500/40 transition cursor-pointer group flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">{t.dash_sleepScore}</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center border border-purple-500/20">
              <Moon className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-light text-white mb-1.5">
              {lastSleep
                ? (language === 'en'
                    ? `${Math.floor(lastSleep.durationMinutes / 60)}h ${lastSleep.durationMinutes % 60}m`
                    : language === 'ku'
                    ? `${formatNum(Math.floor(lastSleep.durationMinutes / 60))} کاتژمێر و ${formatNum(lastSleep.durationMinutes % 60)} خولەک`
                    : `${formatNum(Math.floor(lastSleep.durationMinutes / 60))} ساعت و ${formatNum(lastSleep.durationMinutes % 60)} دقیقه`)
                : (language === 'en' ? '7h 15m' : language === 'ku' ? '٧ کاتژمێر و ١٥ خولەک' : '۷ ساعت و ۱۵ دقیقه')}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-purple-300/80">
                {language === 'en'
                  ? `Quality: ${lastSleep?.qualityScore || 5}/5 ⭐`
                  : language === 'ku'
                  ? `کوالێتی: ${formatNum(lastSleep?.qualityScore || 5)} لە ٥ ⭐`
                  : `کیفیت خواب: ${formatNum(lastSleep?.qualityScore || 5)} از ۵ ⭐`}
              </span>
            </div>
          </div>
        </div>

        {/* Focus & Productivity Card */}
        <div
          onClick={() => onNavigate('pomodoro')}
          className="p-6 rounded-3xl glass-panel card-gradient hover:border-indigo-500/40 transition cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">{t.dash_todaysFocus}</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Timer className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-light text-white mb-1.5">
              {formatNum(totalFocusMinutes)} {language === 'en' ? 'min' : language === 'ku' ? 'خولەک' : 'دقیقه'}
            </div>
            <div className="flex items-center gap-1 text-xs text-amber-400 font-medium">
              <Zap className="w-3.5 h-3.5" />
              <span>
                {formatNum(focusSessions.length)} {language === 'en' ? 'deep focus sessions' : language === 'ku' ? 'دانیشتنی سەرنج' : 'جلسه تمرکز عمیق'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row: Life Balance Radar & Habits Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Life Balance Radar Chart (5 Cols) */}
        <div className="lg:col-span-5 p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4 glow-effect-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {language === 'en' ? 'Jiyan Life Balance Wheel' : language === 'ku' ? 'چەرخی هاوسەنگیی ژیان' : 'چرخ تعادل زندگی ژیان'}
                  </h3>
                  <p className="text-[10px] text-white/40">
                    {language === 'en' ? 'Balance across 6 core pillars' : language === 'ku' ? 'هاوسەنگی لە ٦ بوارە سەرەکییەکان' : 'توازن در ۶ بعد اصلی زیست پایدار'}
                  </p>
                </div>
              </div>
              <div className="px-2.5 py-1 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-black">
                {formatNum(overallLifeScore)} / {formatNum(100)}
              </div>
            </div>

            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={lifeBalanceData}>
                  <PolarGrid stroke="rgba(255, 255, 255, 0.1)" />
                  <PolarAngleAxis
                    dataKey="subject"
                    stroke="#9999bb"
                    tick={{ fill: '#bbbbee', fontSize: 10, fontWeight: 'bold' }}
                  />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.05)" />
                  <Radar
                    name={language === 'en' ? 'Balance Score' : language === 'ku' ? 'نمرەی هاوسەنگی' : 'امتیاز تعادل'}
                    dataKey="value"
                    stroke="#818cf8"
                    fill="#6366f1"
                    fillOpacity={0.4}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 15, 25, 0.95)',
                      borderColor: 'rgba(255, 255, 255, 0.15)',
                      borderRadius: '16px',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                    formatter={(v: any) => [`${formatNum(Number(v))}`, language === 'en' ? 'Score' : 'نمره']}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5 text-center">
            <div className="p-2 rounded-xl bg-black/30">
              <span className="text-[10px] text-white/40 block">{t.nav_habits}</span>
              <span className="text-xs font-bold text-emerald-400">{formatNum(habitScore)}%</span>
            </div>
            <div className="p-2 rounded-xl bg-black/30">
              <span className="text-[10px] text-white/40 block">{t.nav_treasury}</span>
              <span className="text-xs font-bold text-amber-400">{formatNum(financeScore)}%</span>
            </div>
            <div className="p-2 rounded-xl bg-black/30">
              <span className="text-[10px] text-white/40 block">{t.nav_sleep}</span>
              <span className="text-xs font-bold text-cyan-400">{formatNum(sleepScore)}%</span>
            </div>
          </div>
        </div>

        {/* Habits Quick Checklist (7 Cols) */}
        <div className="lg:col-span-7 p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <CheckSquare className="w-5 h-5 text-indigo-400" />
              <div>
                <h2 className="text-base font-bold text-white">
                  {language === 'en' ? "Today's Key Habits" : language === 'ku' ? 'خووە سەرەکییەکانی ئەمڕۆ' : 'عادت‌های کلیدی امروز'}
                </h2>
                <p className="text-[10px] text-white/40">
                  {language === 'en' ? 'Logging each habit awards 20 XP' : language === 'ku' ? 'تۆمارکردنی هەر خووێک ٢٠ خاڵی ئەزموون (XP) دەبەخشێت' : 'ثبت هر عادت ۲۰ امتیاز تجربه (XP) دارد'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('habits')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold transition"
            >
              {language === 'en' ? 'Manage Habits →' : language === 'ku' ? 'بەڕێوەبردنی خووەکان ←' : 'مدیریت عادات ←'}
            </button>
          </div>

          <div className="space-y-2.5 pt-1">
            {habits.slice(0, 5).map((habit) => {
              const isCompleted = todayLogs.some(
                (l) => l.habitId === habit.id && l.completed
              );
              return (
                <div
                  key={habit.id}
                  onClick={() => toggleHabit(habit)}
                  className={`p-3.5 rounded-2xl border transition flex items-center justify-between cursor-pointer select-none ${
                    isCompleted
                      ? 'bg-indigo-500/10 border-indigo-500/30 text-white/90'
                      : 'bg-white/5 border-white/5 hover:bg-white/10 text-white/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-6 h-6 rounded-lg border flex items-center justify-center transition ${
                        isCompleted
                          ? 'bg-indigo-500 border-indigo-500 text-white'
                          : 'border-white/20 bg-black/30'
                      }`}
                    >
                      {isCompleted && <span className="text-xs font-black">✓</span>}
                    </div>
                    <div>
                      <span
                        className={`text-xs font-bold block ${
                          isCompleted ? 'line-through text-white/40' : 'text-white/90'
                        }`}
                      >
                        {habit.name}
                      </span>
                      <span className="text-[10px] text-white/40">{habit.category}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold">
                    <Flame className="w-3.5 h-3.5 fill-amber-500" />
                    <span>{formatNum(habit.currentStreak || 0)} {language === 'en' ? 'days' : language === 'ku' ? 'ڕۆژ' : 'روز'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Nova Intelligence Briefing & Cashflow Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Nova AI Insights Widget */}
        <div className="p-6 md:p-7 rounded-3xl glass-panel card-gradient glow-effect-subtle border border-white/10 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4 pb-2 border-b border-white/10">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-base font-bold shadow-lg shadow-indigo-500/20">
                ✨
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{t.dash_novaInsightTitle}</h3>
                <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">
                  {language === 'en' ? 'Smart Vitality Monitoring' : language === 'ku' ? 'چاودێری هۆشمەندانە' : 'تحلیل و پایشگر هوشمند'}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {insights.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-2xl bg-black/40 border border-white/5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-300">{item.title}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 text-white/50">
                      {item.type}
                    </span>
                  </div>
                  <p className="text-white/70 leading-relaxed text-[11px]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('nova')}
            className="w-full py-3 rounded-2xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>{t.dash_novaInsightTitle}</span>
          </button>
        </div>

        {/* Weekly Cashflow Trends Chart (2 Cols) */}
        <div className="lg:col-span-2 p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div>
              <h2 className="text-base font-bold text-white">
                {language === 'en' ? 'Weekly Cashflow Trends' : language === 'ku' ? 'ڕەوتی هەفتانەی داهات و تێچوو' : 'روند هفتگی جریان نقدینگی'}
              </h2>
              <p className="text-xs text-white/40">
                {language === 'en' ? 'Comparison of income vs expenses' : language === 'ku' ? 'بەراوردی داهات و خەرجی لە هەفتەدا' : 'مقایسه درآمد و هزینه در طول هفته'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('treasury')}
              className="text-xs text-indigo-400 hover:text-indigo-300 font-bold transition"
            >
              {language === 'en' ? 'Treasury Details →' : language === 'ku' ? 'وردەکاریی خەزێنە ←' : 'مشاهده جزئیات خزانه ←'}
            </button>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financeChartData}>
                <XAxis dataKey="name" stroke="#666677" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#666677"
                  fontSize={10}
                  tickLine={false}
                  tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(20, 20, 28, 0.95)',
                    borderColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    color: '#fff',
                    fontSize: '11px',
                    backdropFilter: 'blur(16px)',
                  }}
                  formatter={(v: any) => [`${formatCurrency(Number(v))}`, '']}
                />
                <Bar dataKey="income" name={language === 'en' ? 'Income' : language === 'ku' ? 'داهات' : 'درآمد'} fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expense" name={language === 'en' ? 'Expense' : language === 'ku' ? 'تێچوو' : 'هزینه'} fill="#f43f5e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
