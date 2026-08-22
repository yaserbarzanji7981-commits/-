import React, { useState } from 'react';
import {
  Settings,
  Lock,
  Download,
  Upload,
  Palette,
  Volume2,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Trash2,
  CheckCircle2,
  Sun,
  Moon,
  Contrast,
  Check,
  Languages,
  Globe,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { hashPin } from '../../lib/pin';
import { sound } from '../../lib/audio';
import { exportBackupJSON, importBackupJSON, clearDatabase } from '../../db/backup';
import { seedInitialData } from '../../lib/seedData';
import { AppSettings, ThemeColor, ThemeMode, AppLanguage } from '../../types';
import { JiyanLogo } from '../../components/common/JiyanLogo';
import { useLanguage } from '../../lib/i18n';
import abstractLogoImg from '../../assets/images/jiyan_abstract_logo_1787379661482.jpg';
import vitalitySymbolImg from '../../assets/images/jiyan_vitality_symbol_1787379676322.jpg';

interface SettingsPageProps {
  settings: AppSettings | null;
  onUpdateSettings: (newSettings: Partial<AppSettings>) => void;
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  onAddXp,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const [pinInput, setPinInput] = useState('');
  const [pinSuccess, setPinSuccess] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  const availableLanguages: {
    id: AppLanguage;
    name: string;
    englishName: string;
    subtitle: string;
    flag: string;
    tag: string;
  }[] = [
    {
      id: 'fa',
      name: 'فارسی',
      englishName: 'Persian',
      subtitle: t.settings_lang_fa_desc,
      flag: '🇮🇷',
      tag: 'FA / پارسی',
    },
    {
      id: 'en',
      name: 'English',
      englishName: 'English',
      subtitle: t.settings_lang_en_desc,
      flag: '🇬🇧',
      tag: 'EN / Global',
    },
    {
      id: 'ku',
      name: 'کوردی (سۆرانی)',
      englishName: 'Kurdish (Sorani)',
      subtitle: t.settings_lang_ku_desc,
      flag: '☀️',
      tag: 'KU / سۆرانی',
    },
  ];

  const themeColors: {
    id: ThemeColor;
    label: string;
    description: string;
    bg: string;
    accent: string;
  }[] = [
    {
      id: 'jiyan',
      label: language === 'en' ? 'Jiyan Signature' : language === 'ku' ? 'ژیانی ڕەسەن' : 'ژیان اصیل',
      description: language === 'en' ? 'Indigo & Purple inspired by Zagros nights' : language === 'ku' ? 'نیل و مۆر بە ئیلهام لە شەوانی زاگرۆس' : 'نیل و ارغوان با الهام از شب‌های زاگرس',
      bg: 'bg-indigo-500',
      accent: 'border-indigo-500 text-indigo-400',
    },
    {
      id: 'ocean',
      label: language === 'en' ? 'Pacific Ocean' : language === 'ku' ? 'ئۆقیانووسی ئارام' : 'اقیانوس آرام',
      description: language === 'en' ? 'Serene turquoise and oceanic cyan' : language === 'ku' ? 'شین و فیرۆزەیی ئارامبەخش' : 'فیروزه‌ای و آبی اقیانوسی آرامش‌بخش',
      bg: 'bg-cyan-500',
      accent: 'border-cyan-500 text-cyan-400',
    },
    {
      id: 'forest',
      label: language === 'en' ? 'Zagros Forest' : language === 'ku' ? 'دارستانەکانی زاگرۆس' : 'جنگل‌های زاگرس',
      description: language === 'en' ? 'Emerald & oak green, symbol of resilience' : language === 'ku' ? 'سەوزی بەڕوو نیشانەی ڕاوەستان و گەشە' : 'زمردی و بلوطی نماد پایداری و رشد',
      bg: 'bg-emerald-500',
      accent: 'border-emerald-500 text-emerald-400',
    },
    {
      id: 'sunset',
      label: language === 'en' ? 'Mountain Sunset' : language === 'ku' ? 'ئاوابوونی خۆر' : 'غروب کوهستان',
      description: language === 'en' ? 'Warm amber and energetic Hawraman dusk' : language === 'ku' ? 'زەردی گەرم و وزەبەخشی هەورامان' : 'کهربایی گرم و انرژی‌بخش غروب هورامان',
      bg: 'bg-amber-500',
      accent: 'border-amber-500 text-amber-400',
    },
    {
      id: 'rose',
      label: language === 'en' ? 'Red Rose' : language === 'ku' ? 'گوڵی سوور' : 'رز سرخ',
      description: language === 'en' ? 'Energetic ruby and violet focus' : language === 'ku' ? 'یاقووتی و گوڵاوی پڕ لە وزە و تەرکیز' : 'یاقوتی و یاسی پرانرژی و متمرکز',
      bg: 'bg-rose-500',
      accent: 'border-rose-500 text-rose-400',
    },
  ];

  const themeModes: {
    id: ThemeMode;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'dark',
      title: t.settings_mode_dark,
      subtitle: t.settings_mode_dark_desc,
      icon: Moon,
    },
    {
      id: 'light',
      title: t.settings_mode_light,
      subtitle: t.settings_mode_light_desc,
      icon: Sun,
    },
    {
      id: 'amoled',
      title: t.settings_mode_amoled,
      subtitle: t.settings_mode_amoled_desc,
      icon: Contrast,
    },
  ];

  const handleLanguageSelect = (langId: AppLanguage) => {
    sound.playClick();
    setLanguage(langId);
    onUpdateSettings({ language: langId });
    onAddXp(20, `Language updated to ${langId.toUpperCase()}`, 'settings');
  };

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length !== 4) {
      alert(language === 'en' ? 'PIN code must be exactly 4 digits.' : language === 'ku' ? 'کۆدی نهێنی دەبێت ڕێک ٤ ژمارە بێت.' : 'رمز عبور باید دقیقاً ۴ رقم باشد.');
      return;
    }

    sound.playClick();
    const hash = await hashPin(pinInput);
    onUpdateSettings({
      isPinEnabled: true,
      pinHash: hash,
    });

    sound.playSuccess();
    setPinSuccess(true);
    setPinInput('');
    onAddXp(50, 'Security PIN updated', 'settings');
    setTimeout(() => setPinSuccess(false), 4000);
  };

  const handleDisablePin = () => {
    sound.playClick();
    onUpdateSettings({
      isPinEnabled: false,
      pinHash: undefined,
    });
    alert(language === 'en' ? 'PIN lock has been disabled.' : language === 'ku' ? 'قوفڵی PIN ناچالاک کرا.' : 'قفل PIN غیرفعال شد.');
  };

  const handleExport = async () => {
    sound.playClick();
    await exportBackupJSON();
    sound.playSuccess();
    confetti({ particleCount: 30, spread: 50 });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    sound.playClick();
    setImportStatus(language === 'en' ? 'Restoring backup data...' : language === 'ku' ? 'داتاکان دەگەڕێندرێنەوە...' : 'در حال بازیابی فایل پشتیبان...');
    const ok = await importBackupJSON(file);

    if (ok) {
      sound.playSuccess();
      setImportStatus(language === 'en' ? 'Backup restored successfully! Reloading...' : language === 'ku' ? 'پاشەکەوت بە سەرکەوتوویی گەڕێندرایەوە! دەستپێکردنەوە...' : 'پشتیبان با موفقیت بازیابی شد! در حال بارگذاری مجدد...');
      setTimeout(() => window.location.reload(), 1200);
    } else {
      setImportStatus(language === 'en' ? 'Failed to read JSON backup file.' : language === 'ku' ? 'هەڵە لە خوێندنەوەی فایلی JSON.' : 'خطا در خواندن فایل پشتیبان. لطفاً فایل معتبر JSON انتخاب کنید.');
    }
  };

  const handleResetData = async () => {
    const confirmMsg = language === 'en'
      ? 'Are you sure you want to re-seed sample demo data?'
      : language === 'ku'
      ? 'ئایا دڵنیایت لە بارکردنەوەی داتاکانی سەرەتایی نموونەیی؟'
      : 'آیا مطمئنید که می‌خواهید داده‌های اولیه ژیان را مجدداً بارگذاری کنید؟';
    if (!confirm(confirmMsg)) return;
    sound.playClick();
    await seedInitialData(true);
    sound.playSuccess();
    window.location.reload();
  };

  const handleClearAll = async () => {
    if (!confirm(t.settings_reset_confirm)) return;
    sound.playClick();
    await clearDatabase();
    window.location.reload();
  };

  return (
    <div id="jiyan-settings-page" className="space-y-6 animate-fade-in pb-16 max-w-4xl mx-auto">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">{t.settings_title}</h1>
              <p className="text-xs text-white/40">
                {t.settings_subtitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Language Selection Card (FA / EN / KU) */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-indigo-500/30 space-y-4 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 flex items-center justify-center">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-bold text-white">{t.settings_lang_section}</h2>
              <p className="text-xs text-white/40">{t.settings_lang_desc}</p>
            </div>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
            <Globe className="w-3 h-3" />
            <span>3 Languages Active</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 relative z-10">
          {availableLanguages.map((langItem) => {
            const isSelected = (language || 'fa') === langItem.id;
            return (
              <button
                key={langItem.id}
                type="button"
                id={`lang-btn-${langItem.id}`}
                onClick={() => handleLanguageSelect(langItem.id)}
                className={`p-4 rounded-2xl border transition flex flex-col justify-between gap-3 text-start relative overflow-hidden group ${
                  isSelected
                    ? 'glass-panel border-indigo-500 ring-2 ring-indigo-500/40 bg-indigo-950/30 text-white font-bold glow-effect-subtle'
                    : 'bg-black/20 border-white/5 text-white/60 hover:text-white hover:bg-white/5 hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{langItem.flag}</span>
                    <div>
                      <h3 className="text-xs font-black text-white">{langItem.name}</h3>
                      <span className="text-[9px] text-white/40">{langItem.tag}</span>
                    </div>
                  </div>
                  {isSelected ? (
                    <span className="w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center text-xs font-black shadow-sm">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="w-5 h-5 rounded-full border border-white/10 flex items-center justify-center text-[10px] text-white/20 group-hover:border-white/30" />
                  )}
                </div>
                <p className="text-[10px] text-white/50 leading-relaxed pt-1 border-t border-white/5">
                  {langItem.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Security PIN Section */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4 glow-effect-subtle">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <h2 className="text-sm md:text-base font-bold text-white">{t.settings_security_title}</h2>
        </div>
        <p className="text-xs text-white/40 leading-relaxed">
          {t.settings_security_desc}
        </p>

        {settings?.isPinEnabled ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
              <span>{t.settings_pin_active_notice}</span>
            </div>
            <button
              type="button"
              onClick={handleDisablePin}
              className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold border border-rose-500/30 transition"
            >
              {t.settings_pin_disable}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSetPin} className="flex flex-col sm:flex-row gap-2.5 max-w-md">
            <input
              type="password"
              maxLength={4}
              placeholder={t.settings_pin_placeholder}
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
              required
              className="px-4 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-amber-500/50 flex-1 tracking-widest text-center text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black transition active:scale-95 glow-effect-subtle"
            >
              {t.settings_pin_submit}
            </button>
          </form>
        )}

        {pinSuccess && (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 animate-fade-in font-bold">
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.success}</span>
          </div>
        )}
      </div>

      {/* 3. Visual Identity & Themes */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm md:text-base font-bold text-white">{t.settings_visual_title}</h2>
              <p className="text-[11px] text-white/40">{t.settings_visual_desc}</p>
            </div>
          </div>
        </div>

        {/* Theme Mode Selector (Dark, Light, AMOLED) */}
        <div>
          <label className="text-xs text-white/60 block mb-3 font-bold">{t.settings_mode_title}</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themeModes.map((tm) => {
              const Icon = tm.icon;
              const isSelected = (settings?.mode || 'dark') === tm.id;
              return (
                <button
                  key={tm.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onUpdateSettings({ mode: tm.id });
                  }}
                  className={`p-4 rounded-2xl border text-start transition flex flex-col justify-between gap-3 relative overflow-hidden group ${
                    isSelected
                      ? 'glass-panel border-indigo-500/80 ring-2 ring-indigo-500/30 text-white font-bold glow-effect-subtle'
                      : 'bg-black/20 border-white/5 text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center transition ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white/5 text-white/40 group-hover:text-indigo-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-black flex items-center justify-center text-xs font-black shadow-sm">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white mb-1">{tm.title}</h3>
                    <p className="text-[10px] text-white/40 leading-relaxed">{tm.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Theme Accent Color Selector */}
        <div className="pt-2">
          <label className="text-xs text-white/60 block mb-3 font-bold">{t.settings_accent_title}</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {themeColors.map((tc) => {
              const isSelected = (settings?.theme || 'jiyan') === tc.id;
              return (
                <button
                  key={tc.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    onUpdateSettings({ theme: tc.id });
                  }}
                  className={`p-3.5 rounded-2xl border transition flex items-center justify-between text-start ${
                    isSelected
                      ? 'glass-panel card-gradient border-indigo-500 ring-2 ring-indigo-500/30 text-white font-bold glow-effect-subtle'
                      : 'bg-black/20 border-white/5 text-white/50 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-4 h-4 rounded-full ${tc.bg} shadow-md flex-shrink-0`} />
                    <div>
                      <h4 className="text-xs font-bold text-white">{tc.label}</h4>
                      <p className="text-[10px] text-white/40 mt-0.5 line-clamp-1">{tc.description}</p>
                    </div>
                  </div>
                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[10px] flex-shrink-0">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Sound & Audio Effects */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center">
            <Volume2 className="w-4 h-4" />
          </div>
          <h2 className="text-sm md:text-base font-bold text-white">{t.settings_sound_title}</h2>
        </div>

        <div className="flex items-center justify-between p-4 rounded-2xl bg-black/40 border border-white/5">
          <div>
            <h4 className="text-xs font-bold text-white">{t.settings_sound_toggle}</h4>
            <p className="text-[10px] text-white/40 mt-0.5">
              {t.settings_sound_desc}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onUpdateSettings({ soundEnabled: !settings?.soundEnabled })}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition ${
              settings?.soundEnabled !== false
                ? 'bg-emerald-500 text-black glow-effect-subtle font-black'
                : 'bg-white/5 text-white/40 hover:text-white'
            }`}
          >
            {settings?.soundEnabled !== false ? t.settings_sound_on : t.settings_sound_off}
          </button>
        </div>
      </div>

      {/* 5. Jiyan Signature Brand & Identity Showcase */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-indigo-500/20 glow-effect-subtle space-y-6 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-52 h-52 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/5 relative z-10">
          <div className="flex items-center gap-4">
            <JiyanLogo size="lg" variant="symbol" animated={true} />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base md:text-lg font-black text-white tracking-tight">{t.settings_brand_title}</h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  {t.settings_brand_badge}
                </span>
              </div>
              <p className="text-xs text-white/50 mt-0.5">{t.settings_brand_desc}</p>
            </div>
          </div>
        </div>

        {/* AI Abstract Logo & Visual Ecosystem Gallery */}
        <div className="p-4 md:p-5 rounded-2xl bg-black/40 border border-purple-500/20 space-y-4 relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">
                  {language === 'en' ? 'AI-Designed Abstract Logo & Symbol of Life' : language === 'ku' ? 'لۆگۆی انتزاعی و هێمای ژیان (دیزاینکراو بە AI)' : 'نشان انتزاعی و چرخه زندگی ژیان (طراحی‌شده با هوش مصنوعی)'}
                </h3>
                <p className="text-[11px] text-purple-300/70">
                  {language === 'en' ? 'Minimalist blend of organic vitality & geometric balance in Jiyan Purple' : language === 'ku' ? 'تێکەڵەی فۆڕمی ئۆرگانیک و هاوسەنگی ئەندازەیی بە ڕەنگی مۆر' : 'تلفیق مینیمال فرم‌های ارگانیک و هندسه تعادل در پالت بنفش ژیان'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={abstractLogoImg}
                download="jiyan-abstract-logo.jpg"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/30 text-purple-300 text-xs font-bold transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{language === 'en' ? 'Download Artwork' : language === 'ku' ? 'داگرتنی وێنە' : 'دانلود نشان انتزاعی'}</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {/* Abstract Emblem 1 */}
            <div className="p-3 rounded-2xl bg-black/50 border border-white/5 flex items-center gap-3.5 group">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-purple-500/30 flex-shrink-0 bg-purple-950/40 relative">
                <img
                  src={abstractLogoImg}
                  alt="Jiyan Abstract AI Logo"
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-white block">
                  {language === 'en' ? 'Ecosystem Mobius Core' : language === 'ku' ? 'ناوەکی مۆبیوسی ژیان' : 'هسته موبیوس اکوسیستم'}
                </span>
                <p className="text-[10px] text-white/50 leading-relaxed">
                  {language === 'en' ? 'Concentric infinity loop & sacred life sprout' : language === 'ku' ? 'حەڵقەی بێ‌کۆتایی و چڵەپۆپەی ژیان' : 'حلقه بی‌نهایت تعادل و جوانه حیات در فضا'}
                </p>
              </div>
            </div>

            {/* Abstract Emblem 2 */}
            <div className="p-3 rounded-2xl bg-black/50 border border-white/5 flex items-center gap-3.5 group">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-purple-500/30 flex-shrink-0 bg-purple-950/40 relative">
                <img
                  src={vitalitySymbolImg}
                  alt="Jiyan Vitality Symbol"
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold text-white block">
                  {language === 'en' ? 'Vitality & Balance Node' : language === 'ku' ? 'هێمای وزە و هاوسەنگی' : 'نشان تندرستی و توازن'}
                </span>
                <p className="text-[10px] text-white/50 leading-relaxed">
                  {language === 'en' ? 'Triad constellation with radiant ultraviolet aura' : language === 'ku' ? 'سێ ئەستێرەی ڕووناک لەگەڵ تیشکی مۆر' : 'صورت فلکی سه‌گانه با هاله‌ی ارغوانی و فیروزه‌ای'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Pillars of Logo Symbolism */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative z-10">
          <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-1">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
              <span>☀️</span>
              <span>{t.settings_brand_pillar1}</span>
            </div>
            <p className="text-[11px] text-white/40 leading-relaxed">
              {t.settings_brand_pillar1_desc}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-1">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
              <span>🌱</span>
              <span>{t.settings_brand_pillar2}</span>
            </div>
            <p className="text-[11px] text-white/40 leading-relaxed">
              {t.settings_brand_pillar2_desc}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-1">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs">
              <span>✨</span>
              <span>{t.settings_brand_pillar3}</span>
            </div>
            <p className="text-[11px] text-white/40 leading-relaxed">
              {t.settings_brand_pillar3_desc}
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/30 border border-white/5 space-y-1">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
              <span>🛡️</span>
              <span>{t.settings_brand_pillar4}</span>
            </div>
            <p className="text-[11px] text-white/40 leading-relaxed">
              {t.settings_brand_pillar4_desc}
            </p>
          </div>
        </div>
      </div>

      {/* 6. Backup & Restore Section */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4 glow-effect-subtle">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Download className="w-4 h-4" />
          </div>
          <h2 className="text-sm md:text-base font-bold text-white">{t.settings_data_title}</h2>
        </div>
        <p className="text-xs text-white/40 leading-relaxed">
          {t.settings_data_desc}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black glow-effect-subtle transition active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>{t.settings_export_backup}</span>
          </button>

          <label className="flex items-center justify-center gap-2 py-3 rounded-2xl glass-panel card-gradient hover:bg-white/10 text-white/80 text-xs font-bold border border-white/10 cursor-pointer transition active:scale-95">
            <Upload className="w-4 h-4 text-indigo-400" />
            <span>{t.settings_import_backup}</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportFile}
              className="hidden"
            />
          </label>
        </div>

        {importStatus && (
          <p className="text-xs text-amber-400 font-medium pt-2">{importStatus}</p>
        )}
      </div>

      {/* 7. Database Utilities */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
        <h2 className="text-sm md:text-base font-bold text-white">Dexie IndexedDB Data Operations</h2>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={handleResetData}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-panel card-gradient hover:bg-white/10 text-xs text-white/80 font-bold border border-white/10 transition"
          >
            <RotateCcw className="w-4 h-4 text-amber-400" />
            <span>{language === 'en' ? 'Re-seed Demo Data' : language === 'ku' ? 'بارکردنەوەی داتای نموونەیی' : 'بازنشانی داده‌های نمونه اولیه'}</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-xs text-rose-400 font-bold border border-rose-500/20 transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.settings_reset_data}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
