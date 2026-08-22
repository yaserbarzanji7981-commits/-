import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  CheckSquare,
  Moon,
  Dumbbell,
  Shirt,
  Film,
  BookOpen,
  Timer,
  BookMarked,
  BrainCircuit,
  Trophy,
  ShieldAlert,
  Bot,
  Settings,
  X,
} from 'lucide-react';
import { JiyanLogo } from '../common/JiyanLogo';
import { useLanguage } from '../../lib/i18n';

export type TabType =
  | 'dashboard'
  | 'treasury'
  | 'habits'
  | 'sleep'
  | 'fitness'
  | 'wardrobe'
  | 'media'
  | 'library'
  | 'pomodoro'
  | 'journal'
  | 'flashcards'
  | 'bootcamp'
  | 'nofap'
  | 'nova'
  | 'settings';

interface SidebarProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  isOpen: boolean;
  onClose: () => void;
}

interface NavGroup {
  title: string;
  items: {
    id: TabType;
    label: string;
    sublabel: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpen,
  onClose,
}) => {
  const { language, t, dir } = useLanguage();

  const groups: NavGroup[] = [
    {
      title:
        language === 'en'
          ? 'Core Life Pillars'
          : language === 'ku'
          ? 'کۆڵەکەکانی سەرەکی ژیان'
          : 'هسته زندگی (Core)',
      items: [
        {
          id: 'dashboard',
          label: t.nav_dashboard,
          sublabel: language === 'en' ? 'Overview' : language === 'ku' ? 'دەستپێک' : 'نمای کلی',
          icon: LayoutDashboard,
        },
        {
          id: 'treasury',
          label: t.nav_treasury,
          sublabel: language === 'en' ? 'Wealth' : language === 'ku' ? 'خەزێنە' : 'دارایی',
          icon: Wallet,
        },
        {
          id: 'habits',
          label: t.nav_habits,
          sublabel: language === 'en' ? 'Routines' : language === 'ku' ? 'خوو و نەریت' : 'روتین‌ها',
          icon: CheckSquare,
        },
        {
          id: 'sleep',
          label: t.nav_sleep,
          sublabel: language === 'en' ? 'Recovery' : language === 'ku' ? 'خەو و خەون' : 'ریکاوری',
          icon: Moon,
        },
      ],
    },
    {
      title:
        language === 'en'
          ? 'Body & Lifestyle'
          : language === 'ku'
          ? 'لەش و شێوازی ژیان'
          : 'جسم و سبک زندگی',
      items: [
        {
          id: 'fitness',
          label: t.nav_fitness,
          sublabel: language === 'en' ? 'Health' : language === 'ku' ? 'تەندروستی' : 'ورزش و تندرستی',
          icon: Dumbbell,
        },
        {
          id: 'wardrobe',
          label: t.nav_wardrobe,
          sublabel: language === 'en' ? 'Style' : language === 'ku' ? 'پۆشاک' : 'استایل و کمد',
          icon: Shirt,
        },
        {
          id: 'media',
          label: t.nav_media,
          sublabel: language === 'en' ? 'Cultural' : language === 'ku' ? 'میدیا' : 'آرشیو رسانه',
          icon: Film,
        },
      ],
    },
    {
      title:
        language === 'en'
          ? 'Mind & Productivity'
          : language === 'ku'
          ? 'مێشک و بەرهەمداری'
          : 'ذهن و بهره‌وری',
      items: [
        {
          id: 'library',
          label: t.nav_library,
          sublabel: language === 'en' ? 'Knowledge' : language === 'ku' ? 'کتێبخانە' : 'کتابخانه دانا',
          icon: BookOpen,
        },
        {
          id: 'pomodoro',
          label: t.nav_pomodoro,
          sublabel: language === 'en' ? 'Focus Engine' : language === 'ku' ? 'تەرکیز' : 'موتور تمرکز',
          icon: Timer,
        },
        {
          id: 'journal',
          label: t.nav_journal,
          sublabel: language === 'en' ? 'Reflection' : language === 'ku' ? 'تێبینی' : 'دفترچه خودآگاهی',
          icon: BookMarked,
        },
        {
          id: 'flashcards',
          label: t.nav_flashcards,
          sublabel: language === 'en' ? 'Memory' : language === 'ku' ? 'بیرگە' : 'حافظه فعال',
          icon: BrainCircuit,
        },
      ],
    },
    {
      title:
        language === 'en'
          ? 'Discipline & Mastery'
          : language === 'ku'
          ? 'دیسپلین و مامۆستایی'
          : 'انضباط و تسلط',
      items: [
        {
          id: 'bootcamp',
          label: t.nav_bootcamp,
          sublabel: language === 'en' ? 'Challenges' : language === 'ku' ? 'چالشەکان' : 'چالش‌های اراده',
          icon: Trophy,
          badge: 'HOT',
        },
        {
          id: 'nofap',
          label: t.nav_nofap,
          sublabel: language === 'en' ? 'Willpower' : language === 'ku' ? 'کۆنترۆڵی خاوەن' : 'کنترل میل و ذهن',
          icon: ShieldAlert,
        },
      ],
    },
    {
      title:
        language === 'en'
          ? 'Ecosystem Intelligence'
          : language === 'ku'
          ? 'زانیاری ئیکۆسیستەم'
          : 'هوش اکوسیستم',
      items: [
        {
          id: 'nova',
          label: t.nav_nova,
          sublabel: language === 'en' ? 'AI Mentor' : language === 'ku' ? 'ڕاوێژکاری ژیر' : 'مربی هوشمند',
          icon: Bot,
          badge: 'AI',
        },
        {
          id: 'settings',
          label: t.nav_settings,
          sublabel: language === 'en' ? 'Preferences' : language === 'ku' ? 'ڕێکخستنەکان' : 'پیکربندی',
          icon: Settings,
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-md z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        id="jiyan-main-sidebar"
        className={`fixed lg:sticky top-0 ${
          dir === 'ltr' ? 'left-0 border-r' : 'right-0 border-l'
        } z-40 h-screen w-72 bg-[var(--bg-surface)] border-[var(--border-subtle)] backdrop-blur-2xl flex flex-col transition-transform duration-300 ease-in-out overflow-hidden text-[var(--text-primary)] shadow-2xl ${
          isOpen
            ? 'translate-x-0'
            : dir === 'ltr'
            ? '-translate-x-full lg:translate-x-0'
            : 'translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-5 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <JiyanLogo size="sm" variant="icon" animated={true} />
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-black text-[var(--text-primary)] tracking-tight">{t.appName}</h2>
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30">
                  ECOSYSTEM
                </span>
              </div>
              <p className="text-[10px] text-[var(--text-muted)]">{t.appSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)] lg:hidden border border-[var(--border-subtle)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {groups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <span className="px-3 text-[10px] font-bold text-[var(--text-faint)] uppercase tracking-widest block text-start">
                {group.title}
              </span>

              <div className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`nav-item-${item.id}`}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        onClose();
                      }}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-medium transition group ${
                        isActive
                          ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 !text-white font-bold shadow-md shadow-indigo-600/30 border border-indigo-400/30'
                          : 'text-[var(--text-secondary)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--text-primary)] border border-transparent hover:border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 flex-shrink-0 transition ${
                            isActive
                              ? 'text-white'
                              : 'text-neutral-400 group-hover:text-indigo-400'
                          }`}
                        />
                        <div className="flex flex-col text-start truncate">
                          <span className="leading-tight truncate">{item.label}</span>
                          <span
                            className={`text-[9px] ${
                              isActive ? 'text-indigo-200' : 'text-neutral-500'
                            }`}
                          >
                            {item.sublabel}
                          </span>
                        </div>
                      </div>

                      {item.badge && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold flex-shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Quote */}
        <div className="p-4 m-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-neutral-400 text-center">
          <p className="font-bold text-neutral-200 mb-0.5">
            {language === 'en'
              ? '"Life is short, live it with purpose."'
              : language === 'ku'
              ? '«ژیان کورتە، جوان بژی»'
              : '«زندگی کوتاه است؛ زیبا و هدفمند زندگی کن»'}
          </p>
          <span className="text-[9px] text-neutral-500">
            {language === 'en'
              ? 'Jiyan Self-Mastery Ecosystem'
              : language === 'ku'
              ? 'ئیکۆسیستەمی هۆشمەندی ژیان'
              : 'اکوسیستم هوشمند زندگی ژیان'}
          </span>
        </div>
      </aside>
    </>
  );
};
