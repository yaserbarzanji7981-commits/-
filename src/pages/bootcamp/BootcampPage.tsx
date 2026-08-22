import React, { useState, useEffect } from 'react';
import {
  Trophy,
  Plus,
  Flame,
  CheckCircle2,
  Sparkles,
  Zap,
  Target,
  Award,
  X,
  Calendar,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { BootcampChallenge } from '../../types';

interface BootcampPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const BootcampPage: React.FC<BootcampPageProps> = ({ onAddXp }) => {
  const [challenges, setChallenges] = useState<BootcampChallenge[]>([]);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [category, setCategory] = useState('health');
  const [durationDays, setDurationDays] = useState(30);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const b = await db.bootcamps.toArray();
    setChallenges(b);
  };

  const handleCheckinDay = async (challenge: BootcampChallenge) => {
    sound.playClick();
    const nextDay = challenge.currentDay + 1;
    const isCompleted = nextDay >= challenge.totalDays;

    await db.bootcamps.update(challenge.id, {
      currentDay: nextDay,
      completed: isCompleted,
    });

    sound.playSuccess();
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    onAddXp(
      isCompleted ? 200 : 30,
      `چالش ${challenge.title} - روز ${nextDay}`,
      'bootcamp'
    );

    loadData();
  };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    sound.playClick();

    const newChallenge: BootcampChallenge = {
      id: `boot_${Date.now()}`,
      title,
      description: desc,
      category,
      totalDays: durationDays,
      currentDay: 0,
      startDate: new Date().toISOString().split('T')[0],
      completed: false,
    };

    await db.bootcamps.add(newChallenge);
    sound.playSuccess();
    onAddXp(50, `ثبت‌نام در چالش: ${title}`, 'bootcamp');

    setTitle('');
    setDesc('');
    setShowModal(false);
    loadData();
  };

  return (
    <div id="jiyan-bootcamp-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">بوت‌کمپ و چالش‌های اراده (Bootcamp)</h1>
              <p className="text-xs text-white/40">
                چالش‌های ۳۰ تا ۹۰ روزه برای شکستن سقف توانایی، انضباط سخت‌کوشانه و ارتقای هویت
              </p>
            </div>
          </div>
        </div>

        <button
          id="add-bootcamp-btn"
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black glow-effect-subtle transition active:scale-95 relative z-10 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>ایجاد چالش جدید</span>
        </button>
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {challenges.length === 0 ? (
          <div className="col-span-full p-12 text-center glass-panel card-gradient border border-white/10 rounded-3xl space-y-3">
            <Trophy className="w-12 h-12 text-amber-400/40 mx-auto" />
            <h3 className="text-sm font-bold text-white">هنوز چالشی فعال نیست</h3>
            <p className="text-xs text-white/40 max-w-sm mx-auto">
              با ایجاد یک چالش ۲۱ یا ۳۰ روزه، قدرت اراده و تعهد شخصی خود را در بوته آزمایش بگذارید.
            </p>
          </div>
        ) : (
          challenges.map((c) => {
            const progress = Math.min(100, Math.round((c.currentDay / c.totalDays) * 100));

            return (
              <div
                key={c.id}
                className="p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 hover:border-amber-500/30 transition space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-base font-bold text-white">{c.title}</h3>
                      <p className="text-xs text-white/50 leading-relaxed mt-1">{c.description}</p>
                    </div>
                    <span className="text-[10px] px-3 py-1 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/20 font-bold shrink-0">
                      {toPersianDigits(c.totalDays)} روزه
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-2 my-5">
                    <div className="flex justify-between text-xs text-white/50">
                      <span>
                        روز {toPersianDigits(c.currentDay)} از {toPersianDigits(c.totalDays)}
                      </span>
                      <span className="text-amber-400 font-bold">{toPersianDigits(progress)}٪</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-black/40 border border-white/5 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-amber-500 to-indigo-500 rounded-full transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* 30-Day Matrix Dots */}
                  <div className="grid grid-cols-10 gap-1.5 pt-2">
                    {Array.from({ length: c.totalDays }, (_, i) => {
                      const isPassed = i < c.currentDay;
                      const isCurrent = i === c.currentDay;

                      return (
                        <div
                          key={i}
                          className={`h-6 rounded-lg flex items-center justify-center text-[10px] font-bold transition ${
                            isPassed
                              ? 'bg-amber-500 text-black shadow-sm'
                              : isCurrent
                              ? 'bg-indigo-500 text-white ring-2 ring-indigo-400 animate-pulse'
                              : 'bg-white/5 text-white/20'
                          }`}
                        >
                          {toPersianDigits(i + 1)}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  {c.completed ? (
                    <div className="w-full py-3 rounded-2xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-bold text-center flex items-center justify-center gap-2">
                      <Award className="w-4 h-4 text-emerald-400" />
                      <span>چالش با موفقیت کامل شد! 🎉</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleCheckinDay(c)}
                      className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black transition flex items-center justify-center gap-2 active:scale-95 glow-effect-subtle"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>ثبت تکمیل روز {toPersianDigits(c.currentDay + 1)} (+۳۰ XP)</span>
                    </button>
                  )}
                </div>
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
            onSubmit={handleCreateChallenge}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">ایجاد چالش جدید بوت‌کمپ</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عنوان چالش</label>
              <input
                type="text"
                placeholder="مثلاً: چالش ۳۰ روز بیداری ساعت ۶ صبح، ۱۰۰ شنا سوئدی..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-amber-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">توضیحات و قوانین چالش</label>
              <textarea
                rows={3}
                placeholder="قوانین این چالش برای اراده و انضباط چیست؟"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-amber-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">تعداد روزها (مدت دوره)</label>
              <select
                value={durationDays}
                onChange={(e) => setDurationDays(parseInt(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-amber-500/50"
              >
                <option value={21}>۲۱ روزه (تثبیت عادت اولیه)</option>
                <option value={30}>۳۰ روزه (بوت‌کمپ کامل)</option>
                <option value={60}>۶۰ روزه (تحول ساختاری شخصیت)</option>
                <option value={90}>۹۰ روزه (دوره تسلط قهرمانی)</option>
              </select>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black transition glow-effect-subtle"
              >
                شروع چالش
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

