import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  CheckSquare,
  Wallet,
  BookMarked,
  BookOpen,
  BrainCircuit,
  Moon,
  Dumbbell,
  Shirt,
  Video,
  Timer,
  Shield,
  Bot,
  Settings,
  Sparkles,
  Zap,
  ArrowRight,
  X,
  Volume2,
  Calendar,
} from 'lucide-react';
import { db } from '../../db/db';
import { TabType } from '../layout/Sidebar';
import { sound, AmbientType } from '../../lib/audio';
import { Habit, Transaction, JournalEntry, Book, FlashcardDeck } from '../../types';
import { useLanguage } from '../../lib/i18n';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: TabType) => void;
  onAddXp?: (amount: number, title: string, type: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const { language, t, formatCurrency, formatNum } = useLanguage();
  const [query, setQuery] = useState('');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      loadSearchData();
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const loadSearchData = async () => {
    const [h, tx, j, b, d] = await Promise.all([
      db.habits.toArray(),
      db.transactions.reverse().limit(30).toArray(),
      db.journal.reverse().limit(30).toArray(),
      db.books.toArray(),
      db.flashcardDecks.toArray(),
    ]);
    setHabits(h);
    setTransactions(tx);
    setJournalEntries(j);
    setBooks(b);
    setDecks(d);
  };

  const navItems: { id: TabType; title: string; desc: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
    {
      id: 'dashboard',
      title: t.nav_dashboard,
      desc: language === 'en' ? 'Overview, life balance wheel, and daily vitals' : language === 'ku' ? 'تێڕوانینی گشتی و تایبەتمەندییە سەرەکییەکان' : 'خلاصه وضعیت، چرخ تعادل زندگی و آمار روز',
      icon: Sparkles,
      color: 'text-indigo-400',
    },
    {
      id: 'treasury',
      title: t.nav_treasury,
      desc: language === 'en' ? '50/30/20 budgeting, transactions, accounts' : language === 'ku' ? 'بودجەی ٥٠/٣٠/٢٠ و بەڕێوەبردنی پارە' : 'بودجه‌بندی ۵۰/۳۰/۲۰، تراکنش‌ها و حساب‌ها',
      icon: Wallet,
      color: 'text-amber-400',
    },
    {
      id: 'habits',
      title: t.nav_habits,
      desc: language === 'en' ? 'Atomic habits, streaks, and routines' : language === 'ku' ? 'بەدواداچوونی خووە ئەتۆمییەکان' : 'ردیابی عادات اتمیک، زنجیره و تسک‌ها',
      icon: CheckSquare,
      color: 'text-emerald-400',
    },
    {
      id: 'sleep',
      title: t.nav_sleep,
      desc: language === 'en' ? '90-min sleep cycles and chronotype tracker' : language === 'ku' ? 'سووڕەکانی ٩٠ خولەکی خەو' : 'محاسبه سیکل‌های ۹۰ دقیقه‌ای خواب',
      icon: Moon,
      color: 'text-cyan-400',
    },
    {
      id: 'fitness',
      title: t.nav_fitness,
      desc: language === 'en' ? 'Workouts, calisthenics, volume logger' : language === 'ku' ? 'ڕاهێنانی لەشجوانی و تۆمارکردن' : 'برنامه بدنسازی، کالیستنیکس و تمرینات',
      icon: Dumbbell,
      color: 'text-rose-400',
    },
    {
      id: 'pomodoro',
      title: t.nav_pomodoro,
      desc: language === 'en' ? 'Deep work timer and focus audio' : language === 'ku' ? 'تایمەری سەرنج و قووڵبوونەوە' : 'تایمر فواصل کاری و امواج مغزی',
      icon: Timer,
      color: 'text-indigo-400',
    },
    {
      id: 'journal',
      title: t.nav_journal,
      desc: language === 'en' ? 'Daily reflection, gratitude, and mood' : language === 'ku' ? 'یادداشتی ڕۆژانە و سوپاسگوزاری' : 'یادداشت‌برداری روزانه و شکرگزاری',
      icon: BookMarked,
      color: 'text-rose-400',
    },
    {
      id: 'library',
      title: t.nav_library,
      desc: language === 'en' ? 'Bookshelf and reading tracker' : language === 'ku' ? 'بەڕێوەبردنی کتێب و خوێندنەوە' : 'مدیریت کتاب‌ها و ردیاب مطالعه',
      icon: BookOpen,
      color: 'text-amber-400',
    },
    {
      id: 'flashcards',
      title: t.nav_flashcards,
      desc: language === 'en' ? 'SM-2 spaced repetition memory engine' : language === 'ku' ? 'فێربوون بە ئەلگۆریتمی دووبارەکردنەوە' : 'الگوریتم علمی SM-2 برای حافظه بلندمدت',
      icon: BrainCircuit,
      color: 'text-cyan-400',
    },
    {
      id: 'bootcamp',
      title: t.nav_bootcamp,
      desc: language === 'en' ? '21 & 90 days willpower challenges' : language === 'ku' ? 'ڕکابەری و بەهێزکردنی ئیرادە' : 'چالش‌های ۲۱ و ۹۰ روزه اراده',
      icon: Zap,
      color: 'text-amber-400',
    },
    {
      id: 'wardrobe',
      title: t.nav_wardrobe,
      desc: language === 'en' ? 'Smart outfit builder & cost-per-wear' : language === 'ku' ? 'ستایلی پۆشاک و هەڵسەنگاندن' : 'ست‌ساز هوشمند و محاسبه هزینه بر استفاده',
      icon: Shirt,
      color: 'text-amber-400',
    },
    {
      id: 'media',
      title: t.nav_media,
      desc: language === 'en' ? 'Movies, documentaries, and series tracker' : language === 'ku' ? 'فیلم و دۆکیۆمێنتارییە کاریگەرەکان' : 'فیلم، پادکست و مستندهای تحول',
      icon: Video,
      color: 'text-purple-400',
    },
    {
      id: 'nofap',
      title: t.nav_nofap,
      desc: language === 'en' ? 'Willpower and discipline counter' : language === 'ku' ? 'پاراستنی ئیرادە و سەرنج' : 'شمارنده پاکی و استراتژی‌های اضطراری',
      icon: Shield,
      color: 'text-emerald-400',
    },
    {
      id: 'nova',
      title: t.nav_nova,
      desc: language === 'en' ? 'Nova AI life coaching & guidance' : language === 'ku' ? 'ڕاهێنەر و یاریدەدەری هۆشمەند' : 'مربی و مشاور هوشمند در تمام ابعاد زندگی',
      icon: Bot,
      color: 'text-indigo-400',
    },
    {
      id: 'settings',
      title: t.nav_settings,
      desc: language === 'en' ? 'Language, PIN security, themes, and backup' : language === 'ku' ? 'زمان، قوفڵی PIN، شێواز و پاشەکەوت' : 'زبان، قفل PIN، تم‌ها و پشتیبان‌گیری',
      icon: Settings,
      color: 'text-white/60',
    },
  ];

  const soundActions: { id: AmbientType; label: string; icon: React.ComponentType<{ className?: string }>; color: string }[] = [
    {
      id: 'binaural',
      label: language === 'en' ? 'Gamma 40Hz Waves (Deep Focus)' : language === 'ku' ? 'شەپۆلی گاما ٤٠ هێرتز (تەرکیزی قووڵ)' : 'موج گاما ۴۰ هرتز (تمرکز عمیق)',
      icon: Zap,
      color: 'text-indigo-400',
    },
    {
      id: 'drone',
      label: language === 'en' ? 'Daf & Tanbur Sacred Resonance' : language === 'ku' ? 'ئاوازی دەف و تەموورەی زاگرۆس' : 'طنین مدیتیشن دف و تنبور',
      icon: Volume2,
      color: 'text-amber-400',
    },
    {
      id: 'rain',
      label: language === 'en' ? 'Zagros Mountain Rain Ambience' : language === 'ku' ? 'دەنگی بارانی چیای زاگرۆس' : 'صدای باران کوهستان زاگرس',
      icon: Volume2,
      color: 'text-blue-400',
    },
    {
      id: 'brown',
      label: language === 'en' ? 'Brown Noise (Deep Rest)' : language === 'ku' ? 'دەنگی قاوەیی (خەوی قووڵ)' : 'نویز قهوه‌ای خواب عمیق',
      icon: Volume2,
      color: 'text-purple-400',
    },
  ];

  const q = query.trim().toLowerCase();

  const filteredNav = navItems.filter(
    (n) => n.title.toLowerCase().includes(q) || n.desc.toLowerCase().includes(q)
  );

  const filteredHabits = habits.filter(
    (h) => (h.name || '').toLowerCase().includes(q) || (h.category || '').toLowerCase().includes(q)
  );

  const filteredTransactions = transactions.filter(
    (tx) => tx.title.toLowerCase().includes(q) || tx.category.toLowerCase().includes(q)
  );

  const filteredJournal = journalEntries.filter(
    (j) => j.title.toLowerCase().includes(q) || j.content.toLowerCase().includes(q)
  );

  const filteredBooks = books.filter(
    (b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
  );

  const filteredDecks = decks.filter(
    (d) => d.title.toLowerCase().includes(q) || (d.description && d.description.toLowerCase().includes(q))
  );

  const filteredSounds = soundActions.filter((s) => s.label.toLowerCase().includes(q));

  if (!isOpen) return null;

  return (
    <div
      id="jiyan-command-palette-backdrop"
      className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6 md:p-12 bg-black/80 backdrop-blur-xl animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="jiyan-command-palette-card"
        className="w-full max-w-2xl bg-[#0d0f19] border border-white/15 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-white glow-effect-subtle"
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-6 py-4 border-b border-white/10 relative">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder={
              language === 'en'
                ? 'Search habits, finances, library, notes, or navigate modules...'
                : language === 'ku'
                ? 'گەڕان لە خوو، دارایی، کتێب، یادداشت و ماژوولەکان...'
                : 'جستجو در تمام بخش‌های ژیان، عادات، مالی، کتاب‌ها، ژورنال و دستورات...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm md:text-base text-white placeholder-neutral-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="p-1 rounded-lg text-neutral-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="hidden sm:flex items-center gap-1 text-[10px] text-neutral-400 font-mono px-2 py-0.5 rounded-lg bg-white/5 border border-white/10">
            <span>ESC</span>
          </span>
        </div>

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Quick Modules Navigation */}
          {filteredNav.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>
                  {language === 'en'
                    ? 'Modules & Core Areas'
                    : language === 'ku'
                    ? 'ماژوول و بەشەکانی ژیان'
                    : 'ماژول‌ها و بخش‌های ژیان'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-1">
                {filteredNav.map((n) => {
                  const Icon = n.icon;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        onNavigate(n.id);
                        onClose();
                      }}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-indigo-600/20 hover:border-indigo-500/40 border border-white/5 transition text-start group"
                    >
                      <div className={`p-2 rounded-xl bg-black/40 ${n.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-white group-hover:text-indigo-300 transition truncate">
                          {n.title}
                        </h4>
                        <p className="text-[10px] text-neutral-400 line-clamp-1">{n.desc}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[var(--text-faint)] group-hover:text-[var(--text-primary)] transition group-hover:translate-x-0.5" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Ambient Sound Effects */}
          {filteredSounds.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-bold text-white/40 uppercase tracking-wider flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>
                  {language === 'en'
                    ? 'Ambient Sound Player'
                    : language === 'ku'
                    ? 'دەنگە ئارامبەخشەکان'
                    : 'صداهای آرامش‌بخش'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-1">
                {filteredSounds.map((s) => {
                  const Icon = s.icon;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        sound.playClick();
                        sound.toggleAmbient(s.id);
                        onClose();
                      }}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition text-start group"
                    >
                      <div className={`p-2 rounded-xl bg-black/40 ${s.color}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-xs font-medium text-white/80 group-hover:text-white truncate">
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Habits Matches */}
          {filteredHabits.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-bold text-emerald-400/70 uppercase tracking-wider flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                <span>
                  {language === 'en' ? 'Habits' : language === 'ku' ? 'خووەکان' : 'عادت‌ها'} ({formatNum(filteredHabits.length)})
                </span>
              </div>
              <div className="space-y-1 mt-1">
                {filteredHabits.slice(0, 4).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onNavigate('habits');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-start border border-white/5 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{h.icon || '🎯'}</span>
                      <span className="text-xs font-bold text-white">{h.name}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300">
                      {formatNum(h.currentStreak)} {language === 'en' ? 'days streak' : language === 'ku' ? 'ڕۆژ' : 'روز پیوستگی'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Treasury Transactions */}
          {filteredTransactions.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-bold text-amber-400/70 uppercase tracking-wider flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {language === 'en' ? 'Transactions' : language === 'ku' ? 'تڕانزاکشنەکان' : 'تراکنش‌های مالی'} ({formatNum(filteredTransactions.length)})
                </span>
              </div>
              <div className="space-y-1 mt-1">
                {filteredTransactions.slice(0, 4).map((tx) => (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onNavigate('treasury');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-start border border-white/5 transition"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${tx.type === 'income' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                      <span className="text-xs text-white">{tx.title}</span>
                    </div>
                    <span className={`text-xs font-mono font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Books */}
          {filteredBooks.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-bold text-cyan-400/70 uppercase tracking-wider flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {language === 'en' ? 'Books' : language === 'ku' ? 'کتێبەکان' : 'کتابخانه'} ({formatNum(filteredBooks.length)})
                </span>
              </div>
              <div className="space-y-1 mt-1">
                {filteredBooks.slice(0, 4).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onNavigate('library');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-start border border-white/5 transition"
                  >
                    <span className="text-xs text-white font-medium">{b.title}</span>
                    <span className="text-[10px] text-white/40">{b.author}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Flashcard Decks */}
          {filteredDecks.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-bold text-indigo-400/70 uppercase tracking-wider flex items-center gap-1.5">
                <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
                <span>
                  {language === 'en' ? 'Decks' : language === 'ku' ? 'دەستە کارتی فلاش' : 'دسته‌های فلش‌کارت'} ({formatNum(filteredDecks.length)})
                </span>
              </div>
              <div className="space-y-1 mt-1">
                {filteredDecks.slice(0, 4).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onNavigate('flashcards');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-start border border-white/5 transition"
                  >
                    <span className="text-xs text-white font-medium">{d.title}</span>
                    <span className="text-[10px] text-white/40">{formatNum(d.cardCount || 0)} {language === 'en' ? 'cards' : language === 'ku' ? 'کارت' : 'کارت'}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
