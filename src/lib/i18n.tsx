import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppLanguage } from '../types';

export interface Translations {
  // Common & Branding
  appName: string;
  appSubtitle: string;
  appMotto: string;
  ecosystem: string;
  lifeAndVitality: string;
  searchPlaceholder: string;
  quickSearch: string;
  level: string;
  streak: string;
  days: string;
  today: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  confirm: string;
  add: string;
  total: string;
  status: string;
  loading: string;
  success: string;
  error: string;
  emptyState: string;
  all: string;
  filter: string;
  active: string;
  completed: string;
  locked: string;
  unlocked: string;

  // Sidebar / Modules
  nav_dashboard: string;
  nav_treasury: string;
  nav_habits: string;
  nav_sleep: string;
  nav_fitness: string;
  nav_wardrobe: string;
  nav_media: string;
  nav_library: string;
  nav_pomodoro: string;
  nav_journal: string;
  nav_flashcards: string;
  nav_bootcamp: string;
  nav_nofap: string;
  nav_nova: string;
  nav_settings: string;
  nav_modulesHeader: string;
  nav_modulesSubheader: string;

  // Navbar
  navbar_novaAssistant: string;
  navbar_lockApp: string;
  navbar_search: string;
  navbar_themeToggle: string;

  // Lock Screen
  lock_title: string;
  lock_desc: string;
  lock_enterPin: string;
  lock_wrongPin: string;
  lock_unlockSuccess: string;
  lock_protected: string;

  // Dashboard
  dash_greeting: string;
  dash_welcomeSub: string;
  dash_quickStats: string;
  dash_todaysFocus: string;
  dash_habitsProgress: string;
  dash_sleepScore: string;
  dash_treasuryBalance: string;
  dash_activeStreak: string;
  dash_startPomodoro: string;
  dash_writeJournal: string;
  dash_novaInsightTitle: string;
  dash_recentActivity: string;
  dash_xpProgress: string;
  dash_levelProgress: string;

  // Settings
  settings_title: string;
  settings_subtitle: string;
  settings_lang_section: string;
  settings_lang_desc: string;
  settings_lang_fa: string;
  settings_lang_fa_desc: string;
  settings_lang_en: string;
  settings_lang_en_desc: string;
  settings_lang_ku: string;
  settings_lang_ku_desc: string;
  settings_security_title: string;
  settings_security_desc: string;
  settings_pin_set: string;
  settings_pin_change: string;
  settings_pin_disable: string;
  settings_pin_placeholder: string;
  settings_pin_submit: string;
  settings_pin_active_notice: string;
  settings_visual_title: string;
  settings_visual_desc: string;
  settings_mode_title: string;
  settings_mode_dark: string;
  settings_mode_dark_desc: string;
  settings_mode_light: string;
  settings_mode_light_desc: string;
  settings_mode_amoled: string;
  settings_mode_amoled_desc: string;
  settings_accent_title: string;
  settings_sound_title: string;
  settings_sound_desc: string;
  settings_sound_toggle: string;
  settings_sound_on: string;
  settings_sound_off: string;
  settings_data_title: string;
  settings_data_desc: string;
  settings_export_backup: string;
  settings_import_backup: string;
  settings_reset_data: string;
  settings_reset_confirm: string;
  settings_profile_title: string;
  settings_profile_desc: string;
  settings_name: string;
  settings_goals: string;
  settings_bio: string;
  settings_save_profile: string;
  settings_profile_updated: string;
  settings_brand_title: string;
  settings_brand_badge: string;
  settings_brand_desc: string;
  settings_brand_pillar1: string;
  settings_brand_pillar1_desc: string;
  settings_brand_pillar2: string;
  settings_brand_pillar2_desc: string;
  settings_brand_pillar3: string;
  settings_brand_pillar3_desc: string;
  settings_brand_pillar4: string;
  settings_brand_pillar4_desc: string;
}

export const translations: Record<AppLanguage, Translations> = {
  fa: {
    appName: 'ژیـان',
    appSubtitle: 'اکوسیستم جامع رشد و انضباط فردی',
    appMotto: 'سیستم جامع تعالی فردی',
    ecosystem: 'اکوسیستم',
    lifeAndVitality: 'زندگی و سرزندگی',
    searchPlaceholder: 'جستجو در تمام ماژول‌ها و دستورات (⌘K)...',
    quickSearch: 'جستجوی سریع',
    level: 'سطح',
    streak: 'زنجیره استمرار',
    days: 'روز',
    today: 'امروز',
    save: 'ذخیره تغییرات',
    cancel: 'انصراف',
    delete: 'حذف',
    edit: 'ویرایش',
    confirm: 'تایید',
    add: 'افزودن',
    total: 'مجموع',
    status: 'وضعیت',
    loading: 'در حال بارگذاری...',
    success: 'با موفقیت انجام شد',
    error: 'خطایی رخ داد',
    emptyState: 'موردی برای نمایش وجود ندارد',
    all: 'همه',
    filter: 'فیلتر',
    active: 'فعال',
    completed: 'تکمیل شده',
    locked: 'قفل شده',
    unlocked: 'باز',

    nav_dashboard: 'داشبورد مرکزی',
    nav_treasury: 'خزانه‌داری و مالی',
    nav_habits: 'عادات و روتین‌ها',
    nav_sleep: 'خواب و استراحت',
    nav_fitness: 'تناسب اندام و تمرین',
    nav_wardrobe: 'کمد لباس و استایل',
    nav_media: 'مدیا و پادکست',
    nav_library: 'کتابخانه و یادگیری',
    nav_pomodoro: 'تمرکز عمیق (پومودورو)',
    nav_journal: 'دفترچه ژیان (ژورنال)',
    nav_flashcards: 'فلش‌کارت و لایتنر',
    nav_bootcamp: 'بوت‌کمپ ۲۱ روزه',
    nav_nofap: 'رهایی و نیروی اراده',
    nav_nova: 'دستیار هوشمند نوا (AI)',
    nav_settings: 'تنظیمات و شخصی‌سازی',
    nav_modulesHeader: 'ماژول‌های ژیان',
    nav_modulesSubheader: 'اکوسیستم هوشمند زندگی',

    navbar_novaAssistant: 'دستیار نوا',
    navbar_lockApp: 'قفل فوری',
    navbar_search: 'جستجو',
    navbar_themeToggle: 'حالت نمایش',

    lock_title: 'ژیـان',
    lock_desc: 'برای ورود به اکوسیستم تعالی فردی، رمز ۴ رقمی (PIN) را وارد کنید',
    lock_enterPin: 'رمز عبور خود را وارد کنید',
    lock_wrongPin: 'رمز عبور اشتباه است',
    lock_unlockSuccess: 'خوش آمدید',
    lock_protected: 'پارێزراو',

    dash_greeting: 'روژباش! به اکوسیستم ژیـان خوش آمدید',
    dash_welcomeSub: 'امروز یک روز تازه برای ساختن زندگی بهتر، عادات پایدار، انضباط مالی و ریکاوری باکیفیت است.',
    dash_quickStats: 'خلاصه وضعیت امروز',
    dash_todaysFocus: 'تمرکز و ماموریت امروز',
    dash_habitsProgress: 'عادات انجام شده امروز',
    dash_sleepScore: 'شاخص کیفیت خواب',
    dash_treasuryBalance: 'موجودی نقد خزانه‌داری',
    dash_activeStreak: 'روزهای استمرار متوالی',
    dash_startPomodoro: 'شروع جلسه تمرکز',
    dash_writeJournal: 'ثبت یادداشت روزانه',
    dash_novaInsightTitle: 'بینش و تحلیل هوشمند نوا',
    dash_recentActivity: 'گزارش فعالیت‌های اخیر',
    dash_xpProgress: 'امتیاز تجربه و رشد فردی',
    dash_levelProgress: 'پیشرفت تا سطح بعدی',

    settings_title: 'تنظیمات و پیکربندی ژیان',
    settings_subtitle: 'مدیریت زبان، امنیت، ظاهر بصری، حریم خصوصی و پشتیبان‌گیری',
    settings_lang_section: 'زبان و گویش اکوسیستم (Language)',
    settings_lang_desc: 'زبان رابط کاربری را متناسب با سلیقه خود انتخاب کنید',
    settings_lang_fa: 'فارسی (Persian)',
    settings_lang_fa_desc: 'فارسی روان و استاندارد برای مدیریت روزمره',
    settings_lang_en: 'English (انگلیسی)',
    settings_lang_en_desc: 'Modern international interface in English',
    settings_lang_ku: 'کوردی - سۆرانی (Kurdish)',
    settings_lang_ku_desc: 'زمانی ڕەسەن و شیرینی کوردی (شێوەزاری سۆرانی)',
    settings_security_title: 'امنیت و قفل برنامه (PIN Lock)',
    settings_security_desc: 'حفاظت از اطلاعات خصوصی و مالی با رمز عبور عددی ۴ رقمی',
    settings_pin_set: 'تنظیم رمز عبور جدید',
    settings_pin_change: 'تغییر رمز ۴ رقمی',
    settings_pin_disable: 'غیرفعال‌سازی قفل',
    settings_pin_placeholder: 'رمز ۴ رقمی جدید...',
    settings_pin_submit: 'تایید و ثبت رمز',
    settings_pin_active_notice: 'قفل PIN فعال است. در هر بار ورود به برنامه از شما رمز خواسته می‌شود.',
    settings_visual_title: 'رنگ و تم بصری اکوسیستم ژیان',
    settings_visual_desc: 'شخصی‌سازی اتمسفر دیداری، کنتراست و پالت رنگی',
    settings_mode_title: 'حالت نمایش و کنتراست محیطی:',
    settings_mode_dark: 'تاریک (Dark Mode)',
    settings_mode_dark_desc: 'حالت نیمه‌شب با کنتراست عمیق و نورپردازی نرم',
    settings_mode_light: 'روشن (Light Mode)',
    settings_mode_light_desc: 'حالت روز تمیز، سفید شیشه‌ای با خوانایی حداکثری',
    settings_mode_amoled: 'مشکی مطلق (AMOLED)',
    settings_mode_amoled_desc: 'سیاه خالص 0# برای صفحات OLED و صرفه‌جویی باتری',
    settings_accent_title: 'پالت رنگی تاکیدی (Accent Color):',
    settings_sound_title: 'جلوه‌های صوتی و بازخورد لمسی (Audio & Haptics)',
    settings_sound_desc: 'پخش صدای تعاملات کلیک، بازخورد سکه‌ها و آوای محیطی هنگام کار با بخش‌ها',
    settings_sound_toggle: 'صدای رابط کاربری',
    settings_sound_on: 'فعال (با صدا)',
    settings_sound_off: 'بی‌صدا (Mute)',
    settings_data_title: 'پشتیبان‌گیری و مدیریت داده‌ها (Data Vault)',
    settings_data_desc: 'اطلاعات شما در پایگاه‌داده محلی آفلاین IndexedDB نگهداری می‌شود.',
    settings_export_backup: 'دریافت فایل پشتیبان کامل (JSON Backup)',
    settings_import_backup: 'بازیابی اطلاعات از فایل پشتیبان',
    settings_reset_data: 'بازنشانی و حذف تمام اطلاعات اکوسیستم',
    settings_reset_confirm: 'آیا از پاک کردن کامل اطلاعات مطمئنید؟ این عملیات غیرقابل برگشت است.',
    settings_profile_title: 'پروفایل و هویت کاربری (Persona)',
    settings_profile_desc: 'تنظیم نام نمایشی و اهداف اصلی شما در اکوسیستم ژیان',
    settings_name: 'نام یا نام مستعار',
    settings_goals: 'اهداف کلیدی و رسالت شخصی',
    settings_bio: 'درباره من / چشم‌انداز آینده',
    settings_save_profile: 'ذخیره مشخصات پروفایل',
    settings_profile_updated: 'پروفایل با موفقیت بروزرسانی شد',
    settings_brand_title: 'امضای بصری اکوسیستم ژیـان (Jiyan Signature)',
    settings_brand_badge: 'لوگوی اختصاصی',
    settings_brand_desc: 'فلسفه طراحی نشان هویت ژیان: زندگی، پویایی، تابش و ریشه‌داری',
    settings_brand_pillar1: 'خورشید ۲۱ پرتو زاگرس (Roj)',
    settings_brand_pillar1_desc: 'نماد گرما، بیداری سحرگاهی، تابش مثبت و انرژی تمام‌نشدنی زیستن.',
    settings_brand_pillar2: 'جوانه و برگ حیات (ڕوان)',
    settings_brand_pillar2_desc: 'رشد ارگانیک عادات فردی، پایداری تندرستی و شکوفایی مستمر توانمندی‌ها.',
    settings_brand_pillar3: '۳ ستاره صورت‌فلکی حرف «ژ»',
    settings_brand_pillar3_desc: 'توازن سه‌گانه بنیادین: خرد و دانش، انضباط و قدرت، آرامش درونی.',
    settings_brand_pillar4: 'سپر هارمونیک بی‌نهایت (Shield)',
    settings_brand_pillar4_desc: 'استواری صخره‌های زاگرس و پیوستگی چرخه ۶ بُعدی تعادل در سراسر زیست‌بوم.',
  },
  en: {
    appName: 'Jiyan',
    appSubtitle: 'Comprehensive Self-Mastery & Life Ecosystem',
    appMotto: 'Holistic Personal Excellence System',
    ecosystem: 'Ecosystem',
    lifeAndVitality: 'Life & Vitality',
    searchPlaceholder: 'Search across all modules & commands (⌘K)...',
    quickSearch: 'Quick Search',
    level: 'Level',
    streak: 'Streak',
    days: 'Days',
    today: 'Today',
    save: 'Save Changes',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    confirm: 'Confirm',
    add: 'Add',
    total: 'Total',
    status: 'Status',
    loading: 'Loading...',
    success: 'Completed successfully',
    error: 'An error occurred',
    emptyState: 'No items to display',
    all: 'All',
    filter: 'Filter',
    active: 'Active',
    completed: 'Completed',
    locked: 'Locked',
    unlocked: 'Unlocked',

    nav_dashboard: 'Command Dashboard',
    nav_treasury: 'Treasury & Finance',
    nav_habits: 'Habits & Routines',
    nav_sleep: 'Sleep & Recovery',
    nav_fitness: 'Fitness & Workouts',
    nav_wardrobe: 'Wardrobe & Style',
    nav_media: 'Media & Podcasts',
    nav_library: 'Library & Books',
    nav_pomodoro: 'Deep Focus (Pomodoro)',
    nav_journal: 'Jiyan Journal',
    nav_flashcards: 'Flashcards & Leitner',
    nav_bootcamp: '21-Day Bootcamp',
    nav_nofap: 'Freedom & Willpower',
    nav_nova: 'Nova AI Assistant',
    nav_settings: 'Settings & Config',
    nav_modulesHeader: 'Jiyan Modules',
    nav_modulesSubheader: 'Smart Life Ecosystem',

    navbar_novaAssistant: 'Nova AI',
    navbar_lockApp: 'Quick Lock',
    navbar_search: 'Search',
    navbar_themeToggle: 'Display Mode',

    lock_title: 'Jiyan',
    lock_desc: 'Enter your 4-digit security PIN to access the self-mastery ecosystem',
    lock_enterPin: 'Enter your PIN',
    lock_wrongPin: 'Incorrect PIN code',
    lock_unlockSuccess: 'Welcome back',
    lock_protected: 'Protected',

    dash_greeting: 'Rojbash! Welcome to Jiyan Ecosystem',
    dash_welcomeSub: 'Today is a brand new day to build lasting habits, financial discipline, deep recovery, and personal growth.',
    dash_quickStats: "Today's Overview",
    dash_todaysFocus: "Today's Core Focus",
    dash_habitsProgress: 'Completed Habits Today',
    dash_sleepScore: 'Sleep Quality Score',
    dash_treasuryBalance: 'Total Liquid Treasury',
    dash_activeStreak: 'Active Daily Streak',
    dash_startPomodoro: 'Start Focus Session',
    dash_writeJournal: 'Write in Journal',
    dash_novaInsightTitle: 'Nova AI Insights & Strategy',
    dash_recentActivity: 'Recent Ecosystem Activity',
    dash_xpProgress: 'XP & Mastery Growth',
    dash_levelProgress: 'Progress to Next Level',

    settings_title: 'Jiyan Settings & Configuration',
    settings_subtitle: 'Language selection, security PIN, visual themes, persona, and data backups',
    settings_lang_section: 'Ecosystem Language',
    settings_lang_desc: 'Select your preferred language for the entire ecosystem',
    settings_lang_fa: 'Persian (فارسی)',
    settings_lang_fa_desc: 'Fluent standard Persian for daily management',
    settings_lang_en: 'English (UK / US)',
    settings_lang_en_desc: 'Clean international interface in English',
    settings_lang_ku: 'Kurdish (کوردی - سۆرانی)',
    settings_lang_ku_desc: 'Native Kurdish Sorani dialect with full cultural alignment',
    settings_security_title: 'Security & App Lock (PIN)',
    settings_security_desc: 'Protect your financial and journal privacy with a 4-digit PIN code',
    settings_pin_set: 'Set New PIN',
    settings_pin_change: 'Change 4-Digit PIN',
    settings_pin_disable: 'Disable PIN Lock',
    settings_pin_placeholder: 'Enter 4-digit PIN...',
    settings_pin_submit: 'Save & Confirm PIN',
    settings_pin_active_notice: 'PIN lock is active. You will be prompted for your code on app launch.',
    settings_visual_title: 'Visual Identity & Themes',
    settings_visual_desc: 'Customize visual atmosphere, contrast levels, and accent colors',
    settings_mode_title: 'Display Mode & Environmental Contrast:',
    settings_mode_dark: 'Dark Mode',
    settings_mode_dark_desc: 'Midnight obsidian canvas with deep contrast and soft luminescence',
    settings_mode_light: 'Light Mode',
    settings_mode_light_desc: 'Crisp daylight mode with high readability and tactile depth',
    settings_mode_amoled: 'AMOLED Pitch-Black',
    settings_mode_amoled_desc: 'Pure #000000 black for OLED screens and maximum battery life',
    settings_accent_title: 'Ecosystem Accent Palette:',
    settings_sound_title: 'Audio & Haptic Feedback',
    settings_sound_desc: 'Play interactive click sounds, coin rewards, and ambient soundscapes',
    settings_sound_toggle: 'UI Sound Effects',
    settings_sound_on: 'Enabled (Sound on)',
    settings_sound_off: 'Muted',
    settings_data_title: 'Data Vault & Backup Management',
    settings_data_desc: 'All your data is stored locally in offline IndexedDB for 100% privacy.',
    settings_export_backup: 'Export Full JSON Backup',
    settings_import_backup: 'Restore from Backup File',
    settings_reset_data: 'Reset & Purge All Ecosystem Data',
    settings_reset_confirm: 'Are you sure you want to permanently erase all data? This action cannot be undone.',
    settings_profile_title: 'User Identity & Persona',
    settings_profile_desc: 'Set your display name and guiding mission statement in Jiyan',
    settings_name: 'Display Name / Alias',
    settings_goals: 'Core Objectives & Mission Statement',
    settings_bio: 'About Me / Future Vision',
    settings_save_profile: 'Save Profile Information',
    settings_profile_updated: 'Profile updated successfully',
    settings_brand_title: 'Jiyan Signature Brand Emblem',
    settings_brand_badge: 'Signature Logo',
    settings_brand_desc: 'Design philosophy of Jiyan: Life, Vitality, Sun Rays, and Deep Zagros Roots',
    settings_brand_pillar1: '21 Solar Rays of Zagros (Roj)',
    settings_brand_pillar1_desc: 'Symbol of warmth, dawn awakening, positive radiation, and boundless vitality.',
    settings_brand_pillar2: 'Life Sprout & Leaf (Rwan)',
    settings_brand_pillar2_desc: 'Organic habit growth, health sustainability, and continuous flourishing.',
    settings_brand_pillar3: '3 Celestial Stars of the Kurdish "ژ"',
    settings_brand_pillar3_desc: 'The threefold balance: Wisdom & Knowledge, Power & Discipline, Inner Peace.',
    settings_brand_pillar4: 'Harmonic Infinity Shield',
    settings_brand_pillar4_desc: 'The steadfastness of Zagros mountains and 6-dimensional holistic harmony.',
  },
  ku: {
    appName: 'ژیـان',
    appSubtitle: 'ئیکۆسیستەمی گشتگیری گەشە و دیسپلینی تاکەکەسی',
    appMotto: 'سیستەمی گشتگیری پێشەنگی و هێزی ژیان',
    ecosystem: 'ئیکۆسیستەم',
    lifeAndVitality: 'ژیان و سەرکەوتن',
    searchPlaceholder: 'گەڕان لە هەموو بەش و فەرمانەکاندا (⌘K)...',
    quickSearch: 'گەڕانی خێرا',
    level: 'ئاست',
    streak: 'زنجیرەی بەردەوامی',
    days: 'ڕۆژ',
    today: 'ئەمڕۆ',
    save: 'پاشەکەوتکردن',
    cancel: 'پەشیمانبوونەوە',
    delete: 'سڕینەوە',
    edit: 'دەستکاری',
    confirm: 'پەسەندکردن',
    add: 'زیادکردن',
    total: 'کۆی گشتی',
    status: 'دۆخ',
    loading: 'بارکردن...',
    success: 'بە سەرکەوتوویی ئەنجامدرا',
    error: 'هەڵەیەک ڕوویدا',
    emptyState: 'هیچ بڕگەیەک بۆ پیشاندان نییە',
    all: 'هەموو',
    filter: 'فلتەر',
    active: 'چالاک',
    completed: 'تەواوکراو',
    locked: 'داخراو',
    unlocked: 'کراوە',

    nav_dashboard: 'داشبۆردی سەرەکی',
    nav_treasury: 'خەزێنەداری و دارایی',
    nav_habits: 'خووەکان و ڕاهاتن',
    nav_sleep: 'خەو و پشوودان',
    nav_fitness: 'ڕاهێنان و لەشجوانی',
    nav_wardrobe: 'دۆڵابی جلوبەرگ و ستایل',
    nav_media: 'میدیا و پۆدکاست',
    nav_library: 'کتێبخانە و فێربوون',
    nav_pomodoro: 'تەرکیزی قووڵ (پۆمۆدۆرۆ)',
    nav_journal: 'یاداشتنامەی ژیان (ژۆرناڵ)',
    nav_flashcards: 'فلاش‌کارت و لایتنەر',
    nav_bootcamp: 'بۆت‌کەمپی ٢١ ڕۆژە',
    nav_nofap: 'ئیرادە و خۆڕاگری',
    nav_nova: 'یاریدەدەری هۆشمەندی نۆڤا (AI)',
    nav_settings: 'ڕێکخستنەکان و تایبەتمەندی',
    nav_modulesHeader: 'بەشەکانی ژیان',
    nav_modulesSubheader: 'ئیکۆسیستەمی هۆشمەندی ژیان',

    navbar_novaAssistant: 'نۆڤا (Nova)',
    navbar_lockApp: 'داخستنی خێرا',
    navbar_search: 'گەڕان',
    navbar_themeToggle: 'شێوازی پیشاندان',

    lock_title: 'ژیـان',
    lock_desc: 'بۆ چوونەژوورەوەی ئیکۆسیستەمی ژیان، کۆدی ٤ ژمارەیی (PIN) بنووسە',
    lock_enterPin: 'کۆدی نهێنی بنووسە',
    lock_wrongPin: 'کۆدی نهێنی هەڵەیە',
    lock_unlockSuccess: 'بەخێربێیتەوە',
    lock_protected: 'پارێزراو',

    dash_greeting: 'ڕۆژباش! بەخێربێیت بۆ ئیکۆسیستەمی ژیـان',
    dash_welcomeSub: 'ئەمڕۆ دەرفەتێکی نوێیە بۆ بنیاتنانی خووی بەهێز، ڕێکی دارایی، پشووی کوالێتی و گەشەی بەردەوام.',
    dash_quickStats: 'کورتەی دۆخی ئەمڕۆ',
    dash_todaysFocus: 'تەرکیز و ئەرکی سەرەکی ئەمڕۆ',
    dash_habitsProgress: 'خووە تەواوکراوەکانی ئەمڕۆ',
    dash_sleepScore: 'نمرەی کوالێتی خەو',
    dash_treasuryBalance: 'سەرمایەی بەردەستی خەزێنەداری',
    dash_activeStreak: 'ڕۆژانی بەردەوامی یەک لەدوای یەک',
    dash_startPomodoro: 'دەستپێکردنی تەرکیز',
    dash_writeJournal: 'نووسینی یاداشت',
    dash_novaInsightTitle: 'شیکاری و ڕێنمایی هۆشمەندی نۆڤا',
    dash_recentActivity: 'چالاکییەکانی ئەم دوایییە',
    dash_xpProgress: 'خاڵی ئەزموون و گەشەکردن',
    dash_levelProgress: 'پێشکەوتن بۆ ئاستی دواتر',

    settings_title: 'ڕێکخستنەکان و تایبەتمەندییەکانی ژیان',
    settings_subtitle: 'بەڕێوەبردنی زمان، پاراستنی کۆد، ڕووکاری بینراو و پاشەکەوتکردنی داتا',
    settings_lang_section: 'زمانی ئیکۆسیستەم (Language)',
    settings_lang_desc: 'زمانی ڕووکاری بەرنامە بەپێی ئارەزووی خۆت دیاری بکە',
    settings_lang_fa: 'فارسی (Persian)',
    settings_lang_fa_desc: 'زمانی فارسی ڕەوان بۆ بەڕێوەبردنی ڕۆژانە',
    settings_lang_en: 'English (ئینگلیزی)',
    settings_lang_en_desc: 'ڕووکاری نێودەوڵەتی بە زمانی ئینگلیزی ستاندارد',
    settings_lang_ku: 'کوردی - سۆرانی (Kurdish)',
    settings_lang_ku_desc: 'زمانی دایکی و ڕەسەنی کوردی (شێوەزاری سۆرانی)',
    settings_security_title: 'پاراستن و قوفڵی بەرنامە (PIN Lock)',
    settings_security_desc: 'پاراستنی زانیارییە دارایی و نهێنییەکان بە کۆدی ٤ ژمارەیی',
    settings_pin_set: 'دیاریکردنی کۆدی نوێ',
    settings_pin_change: 'گۆڕینی کۆدی ٤ ژمارەیی',
    settings_pin_disable: 'ناچالاککردنی قوفڵ',
    settings_pin_placeholder: 'کۆدی ٤ ژمارەیی نوێ بنووسە...',
    settings_pin_submit: 'تەواو و پاشەکەوتکردن',
    settings_pin_active_notice: 'قوفڵی PIN چالاکە. لە کاتی کردنەوەی بەرنامە داوای کۆد دەکرێت.',
    settings_visual_title: 'ڕەنگ و ڕووکاری بینراوی ئیکۆسیستەم',
    settings_visual_desc: 'تایبەتکردنی کەشوهەوای بینراو، کۆنتراست و ڕەنگەکان',
    settings_mode_title: 'شێوازی پیشاندان و کۆنتراستی ژینگە:',
    settings_mode_dark: 'تاریک (Dark Mode)',
    settings_mode_dark_desc: 'دۆخی شەوانەی قووڵ لەگەڵ ڕووناکی نەرم و هێمن',
    settings_mode_light: 'ڕووناک (Light Mode)',
    settings_mode_light_desc: 'دۆخی ڕۆژی پاک و سپی شوشەیی بۆ خوێندنەوەی بەرز',
    settings_mode_amoled: 'ڕەشی ڕووت (AMOLED)',
    settings_mode_amoled_desc: 'ڕەشی تەواوی 0# بۆ شاشەکانی OLED و پاراستنی پاتری',
    settings_accent_title: 'ڕەنگی سەرەکی دیاریکراو (Accent Color):',
    settings_sound_title: 'دەنگ و هەستی دەستلێدان (Audio & Haptics)',
    settings_sound_desc: 'لێدانی دەنگی کلیلەکان، پاداشتی خاڵەکان و مۆسیقای هێمنکەرەوە',
    settings_sound_toggle: 'دەنگی ڕووکاری بەکارهێنەر',
    settings_sound_on: 'چالاکە (بە دەنگ)',
    settings_sound_off: 'بێدەنگ (Mute)',
    settings_data_title: 'خەزێنەی داتا و پاشەکەوتکردن (Data Vault)',
    settings_data_desc: 'هەموو زانیارییەکانت لە ناوخۆی ئامێرەکەت بە تەواوی ئۆفلاین دەپارێزرێن.',
    settings_export_backup: 'دابەزاندنی فایلی پاشەکەوت (JSON Backup)',
    settings_import_backup: 'گەڕاندنەوەی داتا لە فایلی پاشەکەوت',
    settings_reset_data: 'سڕینەوەی تەواوی داتاکانی ئیکۆسیستەم',
    settings_reset_confirm: 'ئایا دڵنیایت لە سڕینەوەی تەواوی زانیارییەکان؟ ئەم کردارە ناگەڕێتەوە.',
    settings_profile_title: 'پڕۆفایل و ناسنامەی کەسی (Persona)',
    settings_profile_desc: 'دیاریکردنی ناوی پیشاندراو و ئامانجە سەرەکییەکانت لە ژیان',
    settings_name: 'ناو یان ناسناو',
    settings_goals: 'ئامانجە سەرەکییەکان و پەیامی ژیان',
    settings_bio: 'دەربارەی من / دیدگای داهاتوو',
    settings_save_profile: 'پاشەکەوتکردنی زانیاری پڕۆفایل',
    settings_profile_updated: 'پڕۆفایل بە سەرکەوتوویی نوێکرایەوە',
    settings_brand_title: 'مۆری بینراوی ئیکۆسیستەمی ژیـان (Jiyan Signature)',
    settings_brand_badge: 'لۆگۆی تایبەت',
    settings_brand_desc: 'فەلسەفەی دیزاینی نیشانەی ژیان: ژیان، پەرەسەندن، تیشک و ڕەگی قووڵ',
    settings_brand_pillar1: 'خۆری ٢١ تیشکی زاگرۆس (Roj)',
    settings_brand_pillar1_desc: 'نیشانەی گەرمی، بەیانی باش، تیشکی ئەرێنی و وزەی نەبڕاوەی ژیان.',
    settings_brand_pillar2: 'تۆو و گەڵای ژیانەوە (ڕوان)',
    settings_brand_pillar2_desc: 'گەشەی خووی ڕۆژانە، بەردەوامی تەندروستی و شینبوونی بەهرەکان.',
    settings_brand_pillar3: '٣ ئەستێرەی درەوشاوەی پیتی «ژ»',
    settings_brand_pillar3_desc: 'هاوسەنگی سێکوچکەی پیرۆز: دانایی و زانین، هێز و دیسپلین، ئارامی دەروون.',
    settings_brand_pillar4: 'قەڵغانی هاوسەنگی بێ‌سنوور (Shield)',
    settings_brand_pillar4_desc: 'خۆڕاگری شاخەکانی زاگرۆس و پێکەوەبەستنی بازنەی ٦ ڕەهەندی ژیان.',
  },
};

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: Translations;
  dir: 'rtl' | 'ltr';
  formatNum: (num: number | string) => string;
  formatCurrency: (amount: number, withUnit?: boolean) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{
  language: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  children: React.ReactNode;
}> = ({ language, onLanguageChange, children }) => {
  const [lang, setLang] = useState<AppLanguage>(language || 'fa');

  useEffect(() => {
    if (language && language !== lang) {
      setLang(language);
    }
  }, [language]);

  useEffect(() => {
    // Set HTML dir and lang attributes
    const dir = lang === 'en' ? 'ltr' : 'rtl';
    document.documentElement.setAttribute('dir', dir);
    document.documentElement.setAttribute('lang', lang);
  }, [lang]);

  const handleSetLanguage = (newLang: AppLanguage) => {
    setLang(newLang);
    onLanguageChange(newLang);
  };

  const t = translations[lang] || translations.fa;
  const dir = lang === 'en' ? 'ltr' : 'rtl';

  const formatNum = (n: number | string): string => {
    if (lang === 'en') {
      return Number(n).toLocaleString('en-US');
    }
    const easternDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    const formatted = Number(n).toLocaleString('en-US');
    return String(formatted).replace(/[0-9]/g, (w) => easternDigits[+w]);
  };

  const formatCurrency = (amount: number, withUnit = true): string => {
    const num = formatNum(amount);
    if (!withUnit) return num;
    if (lang === 'en') return `${num} Tomans`;
    if (lang === 'ku') return `${num} تمەن`;
    return `${num} تومان`;
  };

  return (
    <LanguageContext.Provider
      value={{
        language: lang,
        setLanguage: handleSetLanguage,
        t,
        dir,
        formatNum,
        formatCurrency,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    // Fallback if rendered outside provider
    const defaultLang = 'fa';
    const t = translations[defaultLang];
    return {
      language: defaultLang,
      setLanguage: () => {},
      t,
      dir: 'rtl',
      formatNum: (n) => String(n),
      formatCurrency: (amount) => `${amount.toLocaleString()} تومان`,
    };
  }
  return context;
};
