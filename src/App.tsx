import React, { useState, useEffect } from 'react';
import { db } from './db/db';
import { seedInitialData } from './lib/seedData';
import { awardXP, loadGamificationProfile } from './lib/gamification';
import { sound } from './lib/audio';
import { TabType, Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { LockScreen } from './components/common/LockScreen';
import { CommandPalette } from './components/common/CommandPalette';

// Pages
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { TreasuryPage } from './pages/treasury/TreasuryPage';
import { HabitsPage } from './pages/habits/HabitsPage';
import { SleepPage } from './pages/sleep/SleepPage';
import { FitnessPage } from './pages/fitness/FitnessPage';
import { WardrobePage } from './pages/wardrobe/WardrobePage';
import { MediaPage } from './pages/media/MediaPage';
import { LibraryPage } from './pages/library/LibraryPage';
import { PomodoroPage } from './pages/pomodoro/PomodoroPage';
import { JournalPage } from './pages/journal/JournalPage';
import { FlashcardsPage } from './pages/flashcards/FlashcardsPage';
import { BootcampPage } from './pages/bootcamp/BootcampPage';
import { NoFapPage } from './pages/nofap/NoFapPage';
import { NovaPage } from './pages/nova/NovaPage';
import { SettingsPage } from './pages/settings/SettingsPage';

import { AppSettings, Achievement, XPEvent } from './types';
import { LanguageProvider } from './lib/i18n';

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  // Gamification State
  const [xp, setXp] = useState(480);
  const [streakDays, setStreakDays] = useState(7);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [recentEvents, setRecentEvents] = useState<XPEvent[]>([]);

  useEffect(() => {
    initApp();

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (settings) {
      document.documentElement.setAttribute('data-theme-mode', settings.mode || 'dark');
      document.documentElement.setAttribute('data-theme-color', settings.theme || 'jiyan');
    }
  }, [settings?.mode, settings?.theme]);

  const initApp = async () => {
    // 1. Seed initial data if empty
    await seedInitialData();

    // 2. Load Settings
    const s = await db.settings.get('app_settings');
    if (s) {
      setSettings(s);
      document.documentElement.setAttribute('data-theme-mode', s.mode || 'dark');
      document.documentElement.setAttribute('data-theme-color', s.theme || 'jiyan');
      sound.setEnabled(s.soundEnabled !== false);
      if (s.isPinEnabled && s.pinHash) {
        setIsLocked(true);
      }
    } else {
      document.documentElement.setAttribute('data-theme-mode', 'dark');
      document.documentElement.setAttribute('data-theme-color', 'jiyan');
    }

    // 3. Load Gamification Profile
    const profile = await loadGamificationProfile();
    setXp(profile.xp);
    setStreakDays(profile.streakDays);
    setAchievements(profile.achievements);
    setRecentEvents(profile.recentEvents);
  };

  const handleAddXp = async (amount: number, title: string, type: string) => {
    const updated = await awardXP(amount, title, type);
    setXp(updated.xp);
    setStreakDays(updated.streakDays);
    setAchievements(updated.achievements);
    setRecentEvents(updated.recentEvents);
  };

  const handleUpdateSettings = async (newSettings: Partial<AppSettings>) => {
    if (!settings) return;
    const updated = { ...settings, ...newSettings };
    await db.settings.put(updated);
    setSettings(updated);
    if (newSettings.mode) {
      document.documentElement.setAttribute('data-theme-mode', newSettings.mode);
    }
    if (newSettings.theme) {
      document.documentElement.setAttribute('data-theme-color', newSettings.theme);
    }
    if (newSettings.soundEnabled !== undefined) {
      sound.setEnabled(newSettings.soundEnabled);
    }
  };

  const toggleMode = () => {
    if (!settings) return;
    // Rotate: dark -> light -> amoled -> dark
    const modeCycle: Record<string, 'dark' | 'light' | 'amoled'> = {
      dark: 'light',
      light: 'amoled',
      amoled: 'dark',
    };
    const nextMode = modeCycle[settings.mode] || 'dark';
    sound.playClick();
    handleUpdateSettings({ mode: nextMode });
  };

  const isLight = settings?.mode === 'light';
  const isAmoled = settings?.mode === 'amoled';

  return (
    <LanguageProvider
      language={settings?.language || 'fa'}
      onLanguageChange={(lang) => handleUpdateSettings({ language: lang })}
    >
      <div className="min-h-screen transition-colors duration-300 relative overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Ambient background glows for Immersive Theme */}
        {!isLight && (
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
            <div className="absolute top-1/3 -left-40 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-40 right-1/4 w-96 h-96 bg-indigo-900/15 rounded-full blur-3xl" />
          </div>
        )}

        {/* PIN Lock Screen if locked */}
        {isLocked && settings?.pinHash && (
          <LockScreen
            storedPinHash={settings.pinHash}
            onUnlocked={() => setIsLocked(false)}
          />
        )}

        {/* Main Layout Container */}
        <div className="flex h-screen overflow-hidden relative z-10">
          {/* Sidebar */}
          <Sidebar
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          {/* Content Area */}
          <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
            {/* Top Navbar */}
            <Navbar
              onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
              onOpenNova={() => setActiveTab('nova')}
              onOpenSearch={() => setIsCommandPaletteOpen(true)}
              onLockApp={() => setIsLocked(true)}
              xp={xp}
              streakDays={streakDays}
              achievements={achievements}
              recentEvents={recentEvents}
              settings={settings}
              onToggleMode={toggleMode}
              onAddXp={handleAddXp}
            />

            {/* Scrollable Main Views */}
            <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
              <div className="max-w-7xl mx-auto">
                {activeTab === 'dashboard' && (
                  <DashboardPage onNavigate={setActiveTab} onAddXp={handleAddXp} />
                )}
                {activeTab === 'treasury' && (
                  <TreasuryPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'habits' && (
                  <HabitsPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'sleep' && (
                  <SleepPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'fitness' && (
                  <FitnessPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'wardrobe' && (
                  <WardrobePage onAddXp={handleAddXp} />
                )}
                {activeTab === 'media' && (
                  <MediaPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'library' && (
                  <LibraryPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'pomodoro' && (
                  <PomodoroPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'journal' && (
                  <JournalPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'flashcards' && (
                  <FlashcardsPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'bootcamp' && (
                  <BootcampPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'nofap' && (
                  <NoFapPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'nova' && (
                  <NovaPage onAddXp={handleAddXp} />
                )}
                {activeTab === 'settings' && (
                  <SettingsPage
                    settings={settings}
                    onUpdateSettings={handleUpdateSettings}
                    onAddXp={handleAddXp}
                  />
                )}
              </div>
            </main>
          </div>
        </div>

        {/* Global Command Palette & Search Hub */}
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onNavigate={setActiveTab}
          onAddXp={handleAddXp}
        />
      </div>
    </LanguageProvider>
  );
}

export default App;
