import React from 'react';
import {
  Lock,
  Menu,
  Moon,
  Sun,
  Contrast,
  Bot,
  Search,
} from 'lucide-react';
import { getCurrentJalaliDate } from '../../lib/jalali';
import { XPBar } from '../common/XPBar';
import { AmbientPlayer } from '../common/AmbientPlayer';
import { Achievement, XPEvent, AppSettings } from '../../types';
import { JiyanLogo } from '../common/JiyanLogo';
import { useLanguage } from '../../lib/i18n';

interface NavbarProps {
  onToggleSidebar: () => void;
  onOpenNova: () => void;
  onOpenSearch: () => void;
  onLockApp: () => void;
  xp: number;
  streakDays: number;
  achievements: Achievement[];
  recentEvents: XPEvent[];
  settings: AppSettings | null;
  onToggleMode: () => void;
  onAddXp?: (amount: number, title: string, type: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onToggleSidebar,
  onOpenNova,
  onOpenSearch,
  onLockApp,
  xp,
  streakDays,
  achievements,
  recentEvents,
  settings,
  onToggleMode,
  onAddXp,
}) => {
  const { language, t } = useLanguage();
  const dateInfo = getCurrentJalaliDate(language);
  const currentMode = settings?.mode || 'dark';

  return (
    <header className="sticky top-0 z-30 w-full h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-2xl px-4 lg:px-6 flex items-center justify-between transition-colors shadow-sm text-[var(--text-primary)]">
      {/* Start Side: Hamburger + Brand */}
      <div className="flex items-center gap-3">
        <button
          id="sidebar-toggle-btn"
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition lg:hidden border border-[var(--border-subtle)]"
          title={t.nav_modulesHeader}
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Logo & Title */}
        <div className="flex items-center gap-3 select-none">
          <JiyanLogo size="sm" variant="icon" animated={true} />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-lg text-[var(--text-primary)] tracking-tight">
                {t.appName}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30">
                {t.ecosystem}
              </span>
            </div>
            <p className="text-[10px] text-[var(--text-muted)] hidden sm:block">
              {dateInfo.fullText}
            </p>
          </div>
        </div>
      </div>

      {/* Center: Quick Search Command Button */}
      <div className="hidden lg:flex items-center">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition text-xs group"
        >
          <Search className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          <span>{t.searchPlaceholder}</span>
          <span className="flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-black/5 dark:bg-black/40 text-[var(--text-muted)] border border-[var(--border-subtle)]">
            <span>⌘K</span>
          </span>
        </button>
      </div>

      {/* End Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile Search Button */}
        <button
          id="mobile-search-btn"
          type="button"
          onClick={onOpenSearch}
          className="p-2 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition lg:hidden"
          title={t.quickSearch}
        >
          <Search className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
        </button>

        {/* Gamification Bar */}
        <XPBar
          xp={xp}
          streakDays={streakDays}
          achievements={achievements}
          recentEvents={recentEvents}
          onAddXp={onAddXp}
        />

        {/* Ambient Sound Player */}
        <AmbientPlayer />

        {/* Nova AI Quick Launcher */}
        <button
          id="nova-ai-quick-btn"
          type="button"
          onClick={onOpenNova}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:from-indigo-500 hover:to-purple-500 !text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition active:scale-95 border border-indigo-400/30"
          title={t.nav_nova}
        >
          <Bot className="w-4 h-4 !text-white" />
          <span className="hidden md:inline !text-white">{t.navbar_novaAssistant}</span>
        </button>

        {/* Theme Mode Switcher with 3 States (Dark -> Light -> AMOLED) */}
        <button
          id="theme-mode-toggle-btn"
          type="button"
          onClick={onToggleMode}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition"
          title={t.navbar_themeToggle}
        >
          {currentMode === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          ) : currentMode === 'light' ? (
            <Contrast className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          ) : (
            <Moon className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
          )}
          <span className="text-[10px] font-bold hidden sm:inline">
            {currentMode === 'dark'
              ? (language === 'en' ? 'Dark' : language === 'ku' ? 'تاریک' : 'تاریک')
              : currentMode === 'light'
              ? (language === 'en' ? 'Light' : language === 'ku' ? 'ڕووناک' : 'روشن')
              : (language === 'en' ? 'AMOLED' : language === 'ku' ? 'ئۆلێد' : 'اولد')}
          </span>
        </button>

        {/* Lock Screen Trigger */}
        {settings?.isPinEnabled && (
          <button
            id="lock-app-btn"
            type="button"
            onClick={onLockApp}
            className="p-2 rounded-2xl bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--text-muted)] hover:text-amber-500 border border-[var(--border-subtle)] transition"
            title={t.navbar_lockApp}
          >
            <Lock className="w-4 h-4" />
          </button>
        )}
      </div>
    </header>
  );
};
