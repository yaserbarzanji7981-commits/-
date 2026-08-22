import React, { useState, useEffect } from 'react';
import {
  BookMarked,
  Plus,
  Smile,
  Meh,
  Frown,
  Sparkles,
  Heart,
  Search,
  Trash2,
  X,
  Calendar,
  Tag,
  Flame,
} from 'lucide-react';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { JournalEntry } from '../../types';

interface JournalPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const JournalPage: React.FC<JournalPageProps> = ({ onAddXp }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState<string>('all');

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<JournalEntry['mood']>('great');
  const [g1, setG1] = useState('');
  const [g2, setG2] = useState('');
  const [g3, setG3] = useState('');
  const [tags, setTags] = useState('شکرگزاری، رشد');

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    const e = await db.journal.reverse().toArray();
    setEntries(e);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    sound.playClick();

    const gratitudes = [g1, g2, g3].filter((g) => g.trim().length > 0);

    const newEntry: JournalEntry = {
      id: `j_${Date.now()}`,
      title,
      content,
      mood,
      gratitude: gratitudes.length > 0 ? gratitudes : undefined,
      tags: tags.split('،').map((t) => t.trim()),
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    await db.journal.add(newEntry);
    sound.playSuccess();
    onAddXp(30, `نگارش ژورنال: ${title}`, 'journal');

    setTitle('');
    setContent('');
    setG1('');
    setG2('');
    setG3('');
    setShowModal(false);
    loadEntries();
  };

  const handleDeleteEntry = async (id: string) => {
    if (!confirm('آیا مایل به حذف این یادداشت ژورنال هستید؟')) return;
    sound.playClick();
    await db.journal.delete(id);
    loadEntries();
  };

  const moodIcons: { [key: string]: { label: string; icon: string; color: string; bg: string } } = {
    great: { label: 'عالی و پرانرژی', icon: '🌟', color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
    good: { label: 'آرام و خوب', icon: '😊', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    neutral: { label: 'خنثی و معمولی', icon: '😐', color: 'text-neutral-400', bg: 'bg-neutral-500/10 border-neutral-500/20' },
    stressed: { label: 'پرتنش و کلافه', icon: '🤯', color: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
    sad: { label: 'غمگین و کم‌انرژی', icon: '😔', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  };

  const filteredEntries = entries.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (e.tags && e.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())));
    const matchesMood = selectedMoodFilter === 'all' || e.mood === selectedMoodFilter;
    return matchesSearch && matchesMood;
  });

  const totalGratitudes = entries.reduce((acc, e) => acc + (e.gratitude?.length || 0), 0);

  return (
    <div id="jiyan-journal-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <BookMarked className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">ژورنال و ردیاب احساسات (Journal)</h1>
              <p className="text-xs text-white/40">
                «نوشتن، سامان‌دهنده افکار سرگردان و آیینه شفاف خودآگاهی است»
              </p>
            </div>
          </div>
        </div>

        <button
          id="add-journal-btn"
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold glow-effect-subtle transition active:scale-95 relative z-10 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>نگارش ژورنال</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">تعداد ثبت‌های ژورنال</span>
            <BookMarked className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-white mb-1">
              {toPersianDigits(entries.length)} یادداشت
            </div>
            <p className="text-[11px] text-white/40">ذخیره امن در گنجینه محلی</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">نشانه‌های سپاسگزاری</span>
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-rose-300 mb-1">
              {toPersianDigits(totalGratitudes)} شکرگزاری
            </div>
            <p className="text-[11px] text-white/40">لحظات ارزشمند و روشنایی‌های ثبت شده</p>
          </div>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white/40 uppercase tracking-wider">غالب‌ترین حس ماه</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-light text-amber-300 mb-1">
              عالی و پرانرژی 🌟
            </div>
            <p className="text-[11px] text-white/40">شاخص سلامت روانی در سطح مطلوب</p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-white/40 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجو در محتوا، عنوان‌ها و برچسب‌های ژورنال..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-10 py-3 rounded-2xl glass-panel text-xs text-white placeholder-white/30 border border-white/5 focus:outline-none focus:border-rose-500/50"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setSelectedMoodFilter('all')}
            className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition ${
              selectedMoodFilter === 'all'
                ? 'bg-rose-500 text-white font-bold'
                : 'glass-panel text-white/40 hover:text-white border border-white/5'
            }`}
          >
            همه
          </button>
          {Object.entries(moodIcons).map(([key, val]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSelectedMoodFilter(key)}
              className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition flex items-center gap-1 ${
                selectedMoodFilter === key
                  ? 'bg-rose-500 text-white font-bold'
                  : 'glass-panel text-white/40 hover:text-white border border-white/5'
              }`}
            >
              <span>{val.icon}</span>
              <span>{val.label.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Entries List */}
      <div className="space-y-4">
        {filteredEntries.length === 0 ? (
          <div className="p-12 rounded-3xl glass-panel card-gradient text-center space-y-3">
            <BookMarked className="w-8 h-8 text-white/20 mx-auto" />
            <p className="text-xs text-white/40">
              هنوز یادداشتی منطبق با جستجو ثبت نشده است. همین حالا از حس و حال امروز خود بنویسید.
            </p>
          </div>
        ) : (
          filteredEntries.map((item) => {
            const moodMeta = moodIcons[item.mood] || moodIcons.great;
            return (
              <div
                key={item.id}
                className="p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 hover:border-white/20 transition space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg border ${moodMeta.bg}`}>
                      {moodMeta.icon}
                    </div>
                    <div>
                      <h3 className="text-sm md:text-base font-bold text-white mb-1">{item.title}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-white/40">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-white/30" />
                          {toPersianDigits(item.date)}
                        </span>
                        <span className={moodMeta.color}>حال و هوا: {moodMeta.label}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteEntry(item.id)}
                    className="p-2 rounded-xl text-white/30 hover:text-rose-400 hover:bg-white/5 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Gratitude block */}
                {item.gratitude && item.gratitude.length > 0 && (
                  <div className="p-4 rounded-2xl bg-white/5 border border-rose-500/20 space-y-2">
                    <span className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                      شکرگزاری‌های امروز:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {item.gratitude.map((g, i) => (
                        <div key={i} className="px-3 py-2 rounded-xl bg-black/20 text-xs text-white/80 border border-white/5">
                          ✨ {g}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-xs text-white/70 leading-relaxed whitespace-pre-line">
                  {item.content}
                </p>

                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {item.tags.map((t, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-xl bg-white/5 border border-white/5 text-[10px] text-white/40 font-medium"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleSaveEntry}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">نگارش ژورنال و سپاسگزاری روزانه</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عنوان یادداشت</label>
              <input
                type="text"
                placeholder="مثلاً: درخشش آفتاب صبحگاهی، چالش‌های امروز کاری..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-rose-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-2">حال و هوای روحی شما (Mood)</label>
              <div className="grid grid-cols-5 gap-2">
                {Object.entries(moodIcons).map(([key, val]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setMood(key as any)}
                    className={`py-2.5 rounded-xl text-xs font-bold transition flex flex-col items-center gap-1 ${
                      mood === key ? 'bg-rose-500 text-white glow-effect-subtle' : 'bg-white/5 text-white/40 hover:text-white'
                    }`}
                  >
                    <span className="text-lg">{val.icon}</span>
                    <span className="text-[10px] truncate max-w-full px-1">{val.label.split(' ')[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 p-4 rounded-2xl bg-white/5 border border-white/5">
              <label className="text-xs text-rose-300 font-bold block">
                ۳ چیز که امروز بابت آن‌ها سپاسگزار هستید:
              </label>
              <input
                type="text"
                placeholder="۱. سلامتی و هوای پاک..."
                value={g1}
                onChange={(e) => setG1(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-black/30 text-xs text-white border border-white/10 focus:outline-none focus:border-rose-500/50"
              />
              <input
                type="text"
                placeholder="۲. همراهی خانواده و دوستان..."
                value={g2}
                onChange={(e) => setG2(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-black/30 text-xs text-white border border-white/10 focus:outline-none focus:border-rose-500/50"
              />
              <input
                type="text"
                placeholder="۳. فرصتی دیگر برای یادگیری..."
                value={g3}
                onChange={(e) => setG3(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-black/30 text-xs text-white border border-white/10 focus:outline-none focus:border-rose-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">متن آزاد ژورنال</label>
              <textarea
                rows={4}
                placeholder="افکار، احساسات و رویدادهای روز را به راحتی بنویسید..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-rose-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">برچسب‌ها (با ویرگول)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-rose-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold transition glow-effect-subtle"
              >
                ثبت در ژورنال
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 text-xs transition"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

