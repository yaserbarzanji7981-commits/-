import React from 'react';
import {
  LayoutDashboard,
  Wallet,
  CheckSquare,
  Moon,
  Bot,
  Settings,
} from 'lucide-react';
import { TabType } from './Sidebar';
import { useLanguage } from '../../lib/i18n';

interface BottomNavProps {
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const { language, t } = useLanguage();

  interface NavItem {
    id: TabType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    highlight?: boolean;
  }

  const items: NavItem[] = [
    { id: 'dashboard', label: language === 'en' ? 'Dashboard' : language === 'ku' ? 'داشبۆرد' : 'داشبورد', icon: LayoutDashboard },
    { id: 'treasury', label: language === 'en' ? 'Treasury' : language === 'ku' ? 'خەزێنە' : 'خزانه', icon: Wallet },
    { id: 'habits', label: language === 'en' ? 'Habits' : language === 'ku' ? 'خووەکان' : 'عادت‌ها', icon: CheckSquare },
    { id: 'sleep', label: language === 'en' ? 'Sleep' : language === 'ku' ? 'خەو' : 'خواب', icon: Moon },
    { id: 'nova', label: language === 'en' ? 'Nova' : language === 'ku' ? 'نۆڤا' : 'نوا', icon: Bot, highlight: true },
    { id: 'settings', label: language === 'en' ? 'Settings' : language === 'ku' ? 'ڕێکخستن' : 'تنظیمات', icon: Settings },
  ];

  return (
    <nav
      id="jiyan-bottom-navigation"
      className="fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#0a0a10]/90 border-t border-white/5 backdrop-blur-2xl px-2 flex items-center justify-around lg:hidden select-none"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            id={`bottom-nav-${item.id}`}
            type="button"
            onClick={() => onSelectTab(item.id as TabType)}
            className={`flex flex-col items-center justify-center w-14 h-full transition relative ${
              isActive
                ? 'text-indigo-400 font-bold'
                : 'text-white/40 hover:text-white/70'
            }`}
          >
            {item.highlight && (
              <span className="absolute -top-1 w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
            )}
            <Icon
              className={`w-5 h-5 transition-transform ${
                isActive ? 'scale-110 text-indigo-400' : ''
              }`}
            />
            <span className="text-[10px] mt-0.5">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
