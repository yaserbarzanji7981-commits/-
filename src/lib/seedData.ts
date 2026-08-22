import { db } from '../db/db';
import { DEFAULT_ACHIEVEMENTS } from './gamification';
import { clearAllDatabase } from '../db/backup';

export async function initializeSeedDataIfNeeded(force = false) {
  if (force) {
    await clearAllDatabase();
  } else {
    const settingsCount = await db.settings.count();
    if (settingsCount > 0) return; // Already seeded
  }

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString().split('T')[0];
  const threeDaysAgo = new Date(now.getTime() - 72 * 60 * 60 * 1000).toISOString().split('T')[0];

  // 1. Initial Settings
  await db.settings.put({
    id: 'app_settings',
    pinHash: null,
    isPinEnabled: false,
    theme: 'jiyan',
    mode: 'dark',
    language: 'fa',
    accentColor: '#6366f1',
    fontSize: 'medium',
    borderRadius: 'large',
    soundEffects: true,
    soundEnabled: true,
    vibration: true,
    profile: {
      name: 'هه‌ردی (Hardi)',
      goals: 'رسیدن به نظم آهنین، رشد مالی، بهبود کیفیت خواب و یادگیری مستمر',
      bio: 'علاقه‌مند به طبیعت زاگرس، فناوری هوش مصنوعی و ادبیات',
      joinedDate: todayStr,
    },
  });

  // 2. Achievements
  for (const ach of DEFAULT_ACHIEVEMENTS) {
    await db.achievements.put(ach);
  }

  // 3. Transactions & Budgets & Goals
  await db.transactions.bulkPut([
    {
      id: 'tx_1',
      type: 'income',
      amount: 45000000,
      category: 'حقوق و دستمزد',
      title: 'حقوق ماهانه توسعه نرم‌افزار',
      date: todayStr,
      tags: ['کار', 'حقوق'],
    },
    {
      id: 'tx_2',
      type: 'expense',
      amount: 3800000,
      category: 'خوراک و رستوران',
      title: 'خرید مواد غذایی هفتگی سالم',
      date: todayStr,
      tags: ['خانه', 'سلامت'],
    },
    {
      id: 'tx_3',
      type: 'expense',
      amount: 1200000,
      category: 'آموزش و کتاب',
      title: 'خرید دوره تخصصی طراحی رابط کاربری',
      date: yesterday,
      tags: ['توسعه فردی'],
    },
    {
      id: 'tx_4',
      type: 'expense',
      amount: 850000,
      category: 'ورزش و تندرستی',
      title: 'شهریه باشگاه ورزشی',
      date: twoDaysAgo,
      tags: ['باشگاه', 'تناسب اندام'],
    },
    {
      id: 'tx_5',
      type: 'income',
      amount: 15000000,
      category: 'فریلنسری',
      title: 'پروژه مشاوره هوش مصنوعی',
      date: threeDaysAgo,
      tags: ['پروژه جانبی'],
    },
  ]);

  await db.budgets.bulkPut([
    {
      id: 'b_1',
      category: 'خوراک و رستوران',
      limitAmount: 12000000,
      period: 'monthly',
      color: '#10b981',
      icon: 'Utensils',
    },
    {
      id: 'b_2',
      category: 'آموزش و کتاب',
      limitAmount: 5000000,
      period: 'monthly',
      color: '#6366f1',
      icon: 'BookOpen',
    },
    {
      id: 'b_3',
      category: 'تفریح و گردش',
      limitAmount: 6000000,
      period: 'monthly',
      color: '#f59e0b',
      icon: 'Compass',
    },
    {
      id: 'b_4',
      category: 'حمل و نقل',
      limitAmount: 3000000,
      period: 'monthly',
      color: '#3b82f6',
      icon: 'Car',
    },
  ]);

  await db.goals.bulkPut([
    {
      id: 'g_1',
      title: 'صندوق اضطراری ۶ ماهه',
      targetAmount: 100000000,
      currentAmount: 42000000,
      deadline: '1405/06/31',
      category: 'امنیت مالی',
      icon: 'ShieldCheck',
      color: '#10b981',
    },
    {
      id: 'g_2',
      title: 'سفر به دشت‌های شاهو و زاگرس',
      targetAmount: 25000000,
      currentAmount: 18500000,
      deadline: '1405/02/15',
      category: 'طبیعت‌گردی',
      icon: 'Mountain',
      color: '#f59e0b',
    },
    {
      id: 'g_3',
      title: 'ارتقای سیستم و لپ‌تاپ کاری',
      targetAmount: 85000000,
      currentAmount: 35000000,
      deadline: '1405/08/01',
      category: 'تجهیزات',
      icon: 'Laptop',
      color: '#6366f1',
    },
  ]);

  // 4. Habits
  await db.habits.bulkPut([
    {
      id: 'h_1',
      name: 'بیداری ساعت ۶ صبح و تنفس هوای تازه',
      category: 'health',
      icon: 'Sun',
      color: '#f59e0b',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      currentStreak: 5,
      bestStreak: 14,
      createdAt: threeDaysAgo,
    },
    {
      id: 'h_2',
      name: 'مطالعه ۳۰ دقیقه کتاب تخصصی/ادبی',
      category: 'mind',
      icon: 'BookOpen',
      color: '#6366f1',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      currentStreak: 8,
      bestStreak: 21,
      createdAt: threeDaysAgo,
    },
    {
      id: 'h_3',
      name: 'نوشیدن ۲.۵ لیتر آب گوارا',
      category: 'health',
      icon: 'Droplets',
      color: '#3b82f6',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      currentStreak: 4,
      bestStreak: 12,
      createdAt: threeDaysAgo,
    },
    {
      id: 'h_4',
      name: 'تمرین ورزشی و حرکات کششی',
      category: 'health',
      icon: 'Activity',
      color: '#10b981',
      frequency: 'daily',
      targetDaysPerWeek: 5,
      currentStreak: 3,
      bestStreak: 9,
      createdAt: threeDaysAgo,
    },
    {
      id: 'h_5',
      name: 'پرهیز کامل از شبکه‌های اجتماعی قبل از خواب',
      category: 'productivity',
      icon: 'Moon',
      color: '#8b5cf6',
      frequency: 'daily',
      targetDaysPerWeek: 7,
      currentStreak: 6,
      bestStreak: 15,
      createdAt: threeDaysAgo,
    },
  ]);

  await db.habitLogs.bulkPut([
    { id: 'hl_1', habitId: 'h_1', date: todayStr, completed: true },
    { id: 'hl_2', habitId: 'h_2', date: todayStr, completed: true },
    { id: 'hl_3', habitId: 'h_3', date: todayStr, completed: true },
    { id: 'hl_4', habitId: 'h_1', date: yesterday, completed: true },
    { id: 'hl_5', habitId: 'h_2', date: yesterday, completed: true },
    { id: 'hl_6', habitId: 'h_3', date: yesterday, completed: true },
    { id: 'hl_7', habitId: 'h_4', date: yesterday, completed: true },
    { id: 'hl_8', habitId: 'h_5', date: yesterday, completed: true },
  ]);

  // 5. Sleep Records
  await db.sleepRecords.bulkPut([
    {
      id: 's_1',
      date: todayStr,
      bedTime: '23:30',
      wakeTime: '06:45',
      durationMinutes: 435,
      qualityScore: 5,
      deepSleepMinutes: 110,
      dreams: 'رویایی دلپذیر از قدم زدن در دامنه‌های سرسبز کردستان و آبشارهای خروشان',
      tags: ['اتاق خنک', 'چای بابونه'],
      notes: 'انرژی و تمرکز در طول روز فوق‌العاده بالا بود.',
    },
    {
      id: 's_2',
      date: yesterday,
      bedTime: '00:15',
      wakeTime: '07:00',
      durationMinutes: 405,
      qualityScore: 4,
      deepSleepMinutes: 95,
      tags: ['کتاب خواندن قبل خواب'],
      notes: 'بیدار شدن سریع و بدون خستگی.',
    },
    {
      id: 's_3',
      date: twoDaysAgo,
      bedTime: '23:45',
      wakeTime: '06:30',
      durationMinutes: 405,
      qualityScore: 4,
      deepSleepMinutes: 90,
      tags: ['پیاده‌روی عصرگاهی'],
    },
  ]);

  // 6. Media & Books
  await db.media.bulkPut([
    {
      id: 'm_1',
      title: 'Interstellar (میان‌ستاره‌ای)',
      type: 'movie',
      status: 'completed',
      rating: 10,
      currentEpisode: 1,
      totalEpisodes: 1,
      platform: 'سینمایی',
      genre: 'علمی‌تخیلی / فلسفی',
      year: 2014,
      notes: 'موسیقی هانس زیمر و مفهوم عشق ورای ابعاد فضا-زمان بی‌نظیر است.',
    },
    {
      id: 'm_2',
      title: 'Severance (جداسازی)',
      type: 'series',
      status: 'watching',
      rating: 9,
      currentEpisode: 7,
      totalEpisodes: 9,
      platform: 'Apple TV+',
      genre: 'روانشناختی / درام',
      year: 2022,
      notes: 'نقد عمیقی بر تفکیک کار و زندگی مدرن.',
    },
    {
      id: 'm_3',
      title: 'Planet Earth III (سیاره زمین ۳)',
      type: 'documentary',
      status: 'watching',
      rating: 10,
      currentEpisode: 4,
      totalEpisodes: 8,
      platform: 'BBC',
      genre: 'طبیعت و حیات‌وحش',
      year: 2023,
    },
  ]);

  await db.books.bulkPut([
    {
      id: 'b_1',
      title: 'عادت‌های اتمی (Atomic Habits)',
      author: 'جیمز کلیر',
      type: 'book',
      totalPages: 320,
      currentPage: 240,
      status: 'reading',
      rating: 5,
      category: 'توسعه فردی',
      quotes: [
        {
          id: 'q_1',
          text: 'شما به سطح اهدافتان صعود نمی‌کنید، بلکه به سطح سیستم‌هایتان سقوط می‌کنید.',
          pageNumber: 27,
          date: yesterday,
        },
      ],
    },
    {
      id: 'b_2',
      title: 'چرا می‌خوابیم؟ (Why We Sleep)',
      author: 'دکتر متیو واکر',
      type: 'book',
      totalPages: 360,
      currentPage: 360,
      status: 'completed',
      rating: 5,
      category: 'سلامت و علوم اعصاب',
      quotes: [
        {
          id: 'q_2',
          text: 'خواب تنها و موثرترین کاری است که می‌توانیم هر روز برای بازنشانی سلامت مغز و بدنمان انجام دهیم.',
          pageNumber: 12,
          date: twoDaysAgo,
        },
      ],
    },
    {
      id: 'b_3',
      title: 'شازده کوچولو',
      author: 'آنتوان دوسنت اگزوپری',
      type: 'book',
      totalPages: 110,
      currentPage: 110,
      status: 'completed',
      rating: 5,
      category: 'ادبیات و فلسفه',
      quotes: [
        {
          id: 'q_3',
          text: 'تنها با چشم دل می‌توان خوب دید؛ آنچه اصل است از دیده پنهان است.',
          pageNumber: 72,
          date: threeDaysAgo,
        },
      ],
    },
  ]);

  // 7. Wardrobe & Outfits
  await db.wardrobe.bulkPut([
    {
      id: 'w_1',
      name: 'کت لینن سرمه‌ای کژوال',
      category: 'outerwear',
      color: '#1e3a8a',
      season: 'spring',
      formality: 'casual',
      timesWorn: 14,
      lastWorn: yesterday,
      lastWornDate: yesterday,
      tags: ['رسمی', 'شیک', 'بهاره'],
    },
    {
      id: 'w_2',
      name: 'پیراهن کتان سفید ساده',
      category: 'top',
      color: '#f8fafc',
      season: 'all',
      formality: 'casual',
      timesWorn: 22,
      lastWorn: todayStr,
      lastWornDate: todayStr,
      tags: ['پایه', 'مینیمال'],
    },
    {
      id: 'w_3',
      name: 'شلوار پارچه‌ای راسته خاکستری ذغالی',
      category: 'bottom',
      color: '#334155',
      season: 'all',
      formality: 'casual',
      timesWorn: 18,
      lastWorn: todayStr,
      lastWornDate: todayStr,
      tags: ['کلاسیک', 'راحت'],
    },
    {
      id: 'w_4',
      name: 'کت و شلوار سنتی کردی با چوخه و رانک دست‌باف',
      category: 'traditional',
      color: '#78350f',
      season: 'all',
      formality: 'traditional',
      timesWorn: 6,
      lastWorn: threeDaysAgo,
      lastWornDate: threeDaysAgo,
      tags: ['اصیل', 'جشن و مراسم', 'کردی'],
    },
    {
      id: 'w_5',
      name: 'کفش چرم طبیعی مشکی دست‌دوز',
      category: 'shoes',
      color: '#0f172a',
      season: 'all',
      formality: 'formal',
      timesWorn: 30,
      lastWorn: todayStr,
      lastWornDate: todayStr,
      tags: ['رسمی', 'بادوام'],
    },
  ]);

  await db.outfits.bulkPut([
    {
      id: 'out_1',
      name: 'استایل کاری مینیمال زاگرس',
      itemIds: ['w_1', 'w_2', 'w_3', 'w_5'],
      occasion: 'work',
      season: 'spring',
      rating: 5,
      favorite: true,
    },
    {
      id: 'out_2',
      name: 'لباس اصیل جشن نوروز و بهار',
      itemIds: ['w_4'],
      occasion: 'party',
      season: 'all',
      rating: 5,
      favorite: true,
    },
  ]);

  // 8. Fitness Workouts
  await db.workouts.bulkPut([
    {
      id: 'wk_1',
      date: todayStr,
      title: 'تمرین بالاتنه و قدرت هسته مرکزی',
      category: 'strength',
      durationMinutes: 50,
      caloriesBurned: 380,
      targetMuscles: ['سینه', 'زیربغل', 'سرشانه', 'شکم'],
      exercises: [
        { name: 'پرس سینه با دمبل', sets: 4, reps: 10, weightKg: 24 },
        { name: 'زیربغل قایقی سیمکش', sets: 4, reps: 12, weightKg: 45 },
        { name: 'پرس سرشانه هالتر', sets: 3, reps: 8, weightKg: 35 },
        { name: 'پلانک شکم', sets: 3, reps: 60, weightKg: 0 },
      ],
      notes: 'انرژی عالی بود و رکوردهای ست دوم ارتقا یافت.',
    },
    {
      id: 'wk_2',
      date: twoDaysAgo,
      title: 'دویدن اینتروال در پارک کوهستان',
      category: 'cardio',
      durationMinutes: 35,
      caloriesBurned: 320,
      targetMuscles: ['پا', 'قلب و عروق'],
      exercises: [{ name: 'دویدن با ضربان ۱۴۰', sets: 1, reps: 1, weightKg: 0 }],
    },
  ]);

  // 9. Focus Sessions (Pomodoro)
  await db.focusSessions.bulkPut([
    {
      id: 'fs_1',
      date: todayStr,
      taskName: 'طراحی معماری سیستم ژیان',
      durationMinutes: 25,
      type: 'work',
      completed: true,
      ambientSound: 'rain',
    },
    {
      id: 'fs_2',
      date: todayStr,
      taskName: 'توسعه ماژول هوش مصنوعی نوا',
      durationMinutes: 25,
      type: 'work',
      completed: true,
      ambientSound: 'fire',
    },
    {
      id: 'fs_3',
      date: yesterday,
      taskName: 'مطالعه و یادداشت‌برداری کتاب',
      durationMinutes: 50,
      type: 'work',
      completed: true,
    },
  ]);

  // 10. Journal Entries
  await db.journal.bulkPut([
    {
      id: 'j_1',
      title: 'احساس آرامش و توازن در آغاز هفته',
      content: 'امروز متوجه شدم وقتی صبح‌ها روزم را با نوشیدن آب و چند دقیقه سکوت آغاز می‌کنم، تمام روز جریان ذهنی بسیار روان‌تر و با طمأنینه‌تری دارم. زندگی مثل کوهستان است؛ نباید با عجله دوید، باید با گام‌های استوار از هر لحظه مسیر لذت برد.',
      mood: 'great',
      date: todayStr,
      tags: ['آرامش', 'ذهن‌آگاهی', 'شکرگزاری'],
      gratitude: [
        'سلامت تن و آرامش روان',
        'فرصت یادگیری چیزهای نو',
        'طبیعت بهاری و دوستان خوب',
      ],
      createdAt: new Date().toISOString(),
    },
  ]);

  // 11. Flashcards (SRS)
  await db.flashcardDecks.bulkPut([
    {
      id: 'd_1',
      title: 'واژگان زیبا و اصیل کوردی (Kurdi)',
      description: 'کلمات عمیق و اصیل زبان کردی در وصف زندگی، خرد و طبیعت',
      color: '#10b981',
      totalCards: 3,
    },
    {
      id: 'd_2',
      title: 'اصول مدیریت مالی و سرمایه‌گذاری',
      description: 'مفاهیم جریان نقدینگی، سود مرکب و ارزش زمانی پول',
      color: '#f59e0b',
      totalCards: 1,
    },
  ]);

  await db.flashcards.bulkPut([
    {
      id: 'c_1',
      deckId: 'd_1',
      front: '«ژیان» (Jiyan) به چه معناست؟',
      back: 'به معنی «زندگی» و زیستن هدفمند، پر از بالندگی و امید.',
      example: 'ژیان جوانە بە مانای ئاوات و هەوڵدان (زندگی زیباست به معنای امید و تلاش)',
      interval: 1,
      repetitions: 1,
      easeFactor: 2.5,
      nextReviewDate: todayStr,
    },
    {
      id: 'c_2',
      deckId: 'd_1',
      front: '«ئاوات» (Awat) به چه معناست؟',
      back: 'به معنی «آرزو»، امیدهای والا و چشم‌اندازهای روشن آینده.',
      example: 'ئاواتی گەورە، مرۆڤی گەورە دروست دەکات',
      interval: 3,
      repetitions: 2,
      easeFactor: 2.5,
      nextReviewDate: todayStr,
    },
    {
      id: 'c_3',
      deckId: 'd_1',
      front: '«سەربەرزی» (Serberzî) به چه معناست؟',
      back: 'به معنی عزت نفس، سربلندی، افتخار و راستی در کردار.',
      example: 'سەربەرزی لە تێکۆشان و بەخشندەیی دایە',
      interval: 5,
      repetitions: 3,
      easeFactor: 2.6,
      nextReviewDate: todayStr,
    },
    {
      id: 'c_4',
      deckId: 'd_2',
      front: 'قانون ۵۰/۳۰/۲۰ در بودجه‌بندی چیست؟',
      back: '۵۰٪ نیازهای اساسی (خوراک و مسکن)، ۳۰٪ خواسته‌ها و تفریحات شخصی، ۲۰٪ پس‌انداز و سرمایه‌گذاری برای آینده.',
      example: 'بودجه‌بندی هوشمند اولین گام آزادی مالی است',
      interval: 2,
      repetitions: 1,
      easeFactor: 2.5,
      nextReviewDate: todayStr,
    },
  ]);

  // 12. Bootcamps
  await db.bootcamps.bulkPut([
    {
      id: 'boot_1',
      title: 'چالش ۳۰ روزه سحرخیزی و تنفس زاگرس',
      description: 'بیداری قبل از ساعت ۶:۳۰ صبح و ثبت حس و حال اولیه روز',
      category: 'health',
      totalDays: 30,
      currentDay: 3,
      startDate: threeDaysAgo,
      completed: false,
    },
    {
      id: 'boot_2',
      title: 'چالش ۲۱ روز بدون قند و شکر صنعتی',
      description: 'حذف نوشابه‌ها، شیرینی‌های صنعتی و جایگزینی با خرما و میوه‌های تازه',
      category: 'health',
      totalDays: 21,
      currentDay: 2,
      startDate: twoDaysAgo,
      completed: false,
    },
  ]);

  // 13. NoFap / Willpower
  await db.nofap.put({
    id: 'nofap_1',
    startDate: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    currentStreakDays: 14,
    bestStreakDays: 45,
    urgesBlocked: 8,
    relapsesCount: 1,
  });

  // 14. Initial XP Events
  await db.xpEvents.bulkPut([
    {
      id: 'xp_1',
      title: 'پیوستن به اکوسیستم هوشمند ژیان',
      xp: 100,
      timestamp: threeDaysAgo,
      type: 'system',
    },
    {
      id: 'xp_2',
      title: 'تکمیل عادات طلایی روزانه',
      xp: 150,
      timestamp: yesterday,
      type: 'habit',
    },
    {
      id: 'xp_3',
      title: 'ثبت خواب باکیفیت شبانه',
      xp: 50,
      timestamp: todayStr,
      type: 'sleep',
    },
  ]);
}

export const seedInitialData = initializeSeedDataIfNeeded;
