import { db } from '../db/db';
import { Achievement, XPEvent } from '../types';

export const LEVEL_TITLES: { [level: number]: { fa: string; ku: string; desc: string } } = {
  1: { fa: 'نونهال ژیان', ku: 'سەرەتای ژیان', desc: 'گام‌های نخستین به سوی نظمی پایدار' },
  2: { fa: 'رهرو کوشا', ku: 'ڕێبواری ژیر', desc: 'تثبیت عادات روزانه و پیوستگی' },
  3: { fa: 'پژوهشگر انضباط', ku: 'بەردەوامی ژیان', desc: 'تثبیت الگوهای زندگی هدفمند و هوشمند' },
  4: { fa: 'استوار زاگرس', ku: 'هەڵۆی بەرزەفڕ', desc: 'پایداری و تعهد آهنین در چالش‌ها' },
  5: { fa: 'نگهبان تعادل', ku: 'پارێزەری ئارامی', desc: 'هماهنگی میان خواب، کار، سلامت و آرامش' },
  6: { fa: 'معمار آینده', ku: 'ئەندازیاری ژیان', desc: 'تسلط بر بودجه، پس‌انداز و ثروت‌آفرینی' },
  7: { fa: 'فرمانروای اراده', ku: 'سەردار و ورەبەرز', desc: 'تسلط بر وسوسه‌ها و تمرکز عمیق' },
  8: { fa: 'استاد خرد و معرفت', ku: 'مامۆستای ژیری', desc: 'تلفیق دانش، مطالعات و پرورش تن و روان' },
  9: { fa: 'قهرمان ژیان', ku: 'پاڵەوانی ژیان', desc: 'الگوی کامل تعادل و بهره‌وری' },
  10: { fa: 'اسطوره جاودان زندگی', ku: 'ئەفسانەی نەمر', desc: 'بالاترین درجه رشد و شکوفایی فردی' },
};

export function calculateLevel(xp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
  title: { fa: string; ku: string; desc: string };
} {
  let level = Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
  if (level < 1) level = 1;
  if (level > 10) level = 10;

  const currentLevelBaseXp = (level - 1) * (level - 1) * 100;
  const nextLevelBaseXp = level * level * 100;
  const xpNeeded = Math.max(1, nextLevelBaseXp - currentLevelBaseXp);
  const xpProgress = Math.max(0, xp - currentLevelBaseXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpProgress / xpNeeded) * 100)));

  const title = LEVEL_TITLES[level] || LEVEL_TITLES[10];

  return {
    level,
    currentLevelXp: xpProgress,
    nextLevelXp: xpNeeded,
    progressPercent,
    title,
  };
}

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'ach_first_habit',
    code: 'FIRST_HABIT',
    title: 'نخستین جوانه',
    description: 'اولین عادت روزانه را در ژیان به ثبت رساندید',
    icon: '🌱',
    xpReward: 50,
    unlocked: false,
    category: 'habit',
  },
  {
    id: 'ach_7day_streak',
    code: 'STREAK_7',
    title: 'هفته طلایی ژیان',
    description: '۷ روز پیاپی عادات خود را بدون وقفه کامل کردید',
    icon: '🔥',
    xpReward: 200,
    unlocked: false,
    category: 'habit',
  },
  {
    id: 'ach_first_save',
    code: 'FIRST_SAVE',
    title: 'خزانه‌دار باهوش',
    description: 'اولین تراکنش یا هدف مالی را ثبت کردید',
    icon: '💰',
    xpReward: 100,
    unlocked: false,
    category: 'finance',
  },
  {
    id: 'ach_sleep_master',
    code: 'SLEEP_MASTER',
    title: 'خواب شیرین کوهستان',
    description: 'ثبت حداقل یک گزارش خواب در سامانه',
    icon: '🌙',
    xpReward: 150,
    unlocked: false,
    category: 'sleep',
  },
  {
    id: 'ach_pomodoro_guru',
    code: 'FOCUS_GURU',
    title: 'تمرکز الماسین',
    description: 'تکمیل جلسه پومودورو در تایمر تمرکز',
    icon: '🍅',
    xpReward: 120,
    unlocked: false,
    category: 'learning',
  },
  {
    id: 'ach_bookworm',
    code: 'BOOKWORM',
    title: 'دانای ژیان',
    description: 'ثبت حداقل یک کتاب یا مقاله در کتابخانه',
    icon: '📚',
    xpReward: 180,
    unlocked: false,
    category: 'learning',
  },
  {
    id: 'ach_fitness_warrior',
    code: 'FITNESS_WARRIOR',
    title: 'تندرست و پرتوان',
    description: 'ثبت تمرین ورزشی در ردیاب سلامت',
    icon: '🏋️',
    xpReward: 160,
    unlocked: false,
    category: 'fitness',
  },
  {
    id: 'ach_nova_friend',
    code: 'NOVA_FRIEND',
    title: 'هم‌کلام با نوا',
    description: 'گفتگو و مشاوره با دستیار هوشمند نوا',
    icon: '🤖',
    xpReward: 80,
    unlocked: false,
    category: 'general',
  },
  {
    id: 'ach_self_mastery',
    code: 'SELF_MASTERY',
    title: 'دژ استوار اراده',
    description: 'ثبت سابقه پاکی و کنترل نفس در ردیاب اراده',
    icon: '🛡️',
    xpReward: 250,
    unlocked: false,
    category: 'general',
  },
];

export async function checkAndUnlockAchievements(): Promise<number> {
  let newlyUnlockedXP = 0;
  try {
    const existingAchievements = await db.achievements.toArray();
    const achievementsMap = new Map<string, Achievement>();

    // Seed defaults if empty
    if (existingAchievements.length === 0) {
      for (const a of DEFAULT_ACHIEVEMENTS) {
        await db.achievements.put(a);
        achievementsMap.set(a.code, a);
      }
    } else {
      existingAchievements.forEach((a) => achievementsMap.set(a.code, a));
    }

    // Check conditions from database tables
    const habitsCount = await db.habits.count();
    const transactionsCount = await db.transactions.count();
    const sleepLogsCount = await db.sleepRecords.count();
    const pomodoroCount = await db.focusSessions.count();
    const booksCount = await db.books.count();
    const workoutsCount = await db.workouts.count();
    const journalCount = await db.journal.count();
    const nofapRecord = await db.nofap.toCollection().first();

    const unlockIfNeeded = async (code: string, condition: boolean) => {
      const ach = achievementsMap.get(code);
      if (ach && !ach.unlocked && condition) {
        ach.unlocked = true;
        ach.unlockedAt = new Date().toISOString();
        await db.achievements.put(ach);

        // Add XP Event for unlock reward
        const xpEv: XPEvent = {
          id: `xp_ach_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          title: `دریافت مدال افتخار: ${ach.title}`,
          xp: ach.xpReward,
          timestamp: new Date().toISOString(),
          type: 'achievement',
        };
        await db.xpEvents.add(xpEv);
        newlyUnlockedXP += ach.xpReward;
      }
    };

    await unlockIfNeeded('FIRST_HABIT', habitsCount > 0);
    await unlockIfNeeded('FIRST_SAVE', transactionsCount > 0);
    await unlockIfNeeded('SLEEP_MASTER', sleepLogsCount > 0);
    await unlockIfNeeded('FOCUS_GURU', pomodoroCount > 0);
    await unlockIfNeeded('BOOKWORM', booksCount > 0);
    await unlockIfNeeded('FITNESS_WARRIOR', workoutsCount > 0);
    await unlockIfNeeded('NOVA_FRIEND', journalCount > 0);
    await unlockIfNeeded('SELF_MASTERY', Boolean(nofapRecord && nofapRecord.currentStreakDays > 0));
  } catch (err) {
    console.warn('Error checking achievements:', err);
  }
  return newlyUnlockedXP;
}

export async function loadGamificationProfile(): Promise<{
  xp: number;
  streakDays: number;
  achievements: Achievement[];
  recentEvents: XPEvent[];
}> {
  // First evaluate any unlocked achievements
  await checkAndUnlockAchievements();

  const events = await db.xpEvents.toArray();
  const totalXp = events.reduce((sum, e) => sum + (e.xp || 0), 0);
  const achievements = await db.achievements.toArray();
  const recentEvents = await db.xpEvents.reverse().limit(12).toArray();

  // Streak calculation from habit logs or nofap
  const habitLogs = await db.habitLogs.toArray();
  const uniqueDates = new Set(habitLogs.map((l) => l.date));

  let streakDays = Math.max(1, uniqueDates.size);

  return {
    xp: totalXp,
    streakDays,
    achievements: achievements.length > 0 ? achievements : DEFAULT_ACHIEVEMENTS,
    recentEvents,
  };
}

export async function awardXP(
  amount: number,
  title: string,
  type: string
): Promise<{
  xp: number;
  streakDays: number;
  achievements: Achievement[];
  recentEvents: XPEvent[];
}> {
  const newEvent: XPEvent = {
    id: `xp_${Date.now()}`,
    title,
    xp: amount,
    timestamp: new Date().toISOString(),
    type,
  };

  await db.xpEvents.add(newEvent);
  return await loadGamificationProfile();
}

