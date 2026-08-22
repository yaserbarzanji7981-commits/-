import React, { useState, useEffect } from 'react';
import { Award, Flame, Zap, X, CheckCircle2, Sparkles, Trophy, RefreshCw, PlusCircle } from 'lucide-react';
import { calculateLevel, checkAndUnlockAchievements } from '../../lib/gamification';
import { toPersianDigits } from '../../lib/format';
import { Achievement, XPEvent } from '../../types';
import { sound } from '../../lib/audio';

interface XPBarProps {
  xp: number;
  streakDays: number;
  achievements: Achievement[];
  recentEvents: XPEvent[];
  onAddXp?: (amount: number, title: string, type: string) => void;
}

export const XPBar: React.FC<XPBarProps> = ({
  xp,
  streakDays,
  achievements,
  recentEvents,
  onAddXp,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [justClaimedMsg, setJustClaimedMsg] = useState<string | null>(null);

  const info = calculateLevel(xp);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  useEffect(() => {
    if (!showModal) return;

    // Lock main container and body scroll while modal is open
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.style.overflow = 'hidden';
    }
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (mainEl) {
        mainEl.style.overflow = '';
      }
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showModal]);

  const handleDailyDisciplineLog = () => {
    sound.playSuccess();
    if (onAddXp) {
      onAddXp(20, 'ثبت انضباط و تعهد روزانه در ژیان', 'habit');
    }
    setJustClaimedMsg('امتیاز انضباط روزانه (+۲۰ XP) با موفقیت ثبت شد!');
    setTimeout(() => setJustClaimedMsg(null), 3500);
  };

  const handleEvaluateBadges = async () => {
    setIsEvaluating(true);
    sound.playClick();
    const newlyGainedXp = await checkAndUnlockAchievements();
    setIsEvaluating(false);

    if (newlyGainedXp > 0) {
      sound.playSuccess();
      setJustClaimedMsg(`تعداد مدال جدید آزاد شد و +${toPersianDigits(newlyGainedXp)} XP دریافت کردید!`);
      if (onAddXp) {
        onAddXp(0, 'بررسی خودکار و آنلاک مدال‌های شایسته', 'system');
      }
    } else {
      setJustClaimedMsg('وضعیت تمام مدال‌ها بررسی شد. فعالیت بیشتری انجام دهید!');
    }
    setTimeout(() => setJustClaimedMsg(null), 4000);
  };

  return (
    <>
      {/* Navbar XP Trigger Button */}
      <div
        id="jiyan-xp-bar"
        onClick={() => {
          sound.playClick();
          setShowModal(true);
        }}
        className="cursor-pointer group flex items-center gap-3 px-3 py-1.5 rounded-2xl bg-black/5 dark:bg-[#0e101a]/90 hover:bg-black/10 dark:hover:bg-[#151827] border border-[var(--border-subtle)] hover:border-amber-500/50 transition-all duration-300 shadow-sm"
        title="مشاهده سطح انضباط، امتیاز تجربه و نشان‌های افتخار"
      >
        {/* Level badge */}
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 flex items-center justify-center text-white text-xs font-black shadow-md shadow-amber-500/20 ring-1 ring-white/20 group-hover:scale-105 transition-transform">
              {toPersianDigits(info.level)}
            </div>
            <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping opacity-75" />
          </div>

          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[11px] font-black text-[var(--text-primary)] line-clamp-1 group-hover:text-amber-500 transition">
              سطح {toPersianDigits(info.level)}: {info.title.fa}
            </span>
            <span className="text-[9px] text-amber-600 dark:text-amber-400 font-bold">
              انضباط فردی ({toPersianDigits(xp)} XP)
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-16 md:w-28 hidden md:flex flex-col gap-1">
          <div className="flex justify-between items-center text-[10px] text-[var(--text-muted)] font-medium">
            <span className="text-amber-600 dark:text-amber-400 font-bold">{toPersianDigits(info.progressPercent)}٪</span>
            <span className="text-[var(--text-secondary)]">{toPersianDigits(xp)} XP</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-black/10 dark:bg-black/50 border border-[var(--border-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-400 to-indigo-500 transition-all duration-500 shadow-sm"
              style={{ width: `${info.progressPercent}%` }}
            />
          </div>
        </div>

        {/* Streak */}
        <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-bold shrink-0">
          <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-pulse" />
          <span>{toPersianDigits(streakDays)}</span>
        </div>
      </div>

      {/* Achievements & Level Details Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowModal(false)}
        >
          <div
            id="gamification-details-modal"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 md:p-6 shadow-2xl max-h-[88vh] flex flex-col text-[var(--text-primary)] relative overflow-hidden my-auto"
          >
            {/* Modal Header - Fixed at Top */}
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)] mb-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/30 text-amber-600 dark:text-amber-400">
                  <Trophy className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[var(--text-primary)] tracking-tight">
                    سیستم انضباط و رشد فردی (XP)
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    سطح {toPersianDigits(info.level)} از ۱۰ • {info.title.fa} ({info.title.ku})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-2xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/20 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition border border-[var(--border-subtle)] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Modal Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain pr-1.5 space-y-5">
              {/* Notification Banner */}
              {justClaimedMsg && (
                <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fade-in">
                  <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{justClaimedMsg}</span>
                </div>
              )}

              {/* Current Level Highlight Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-900/20 via-purple-900/10 to-amber-900/15 dark:from-indigo-950/90 dark:via-purple-950/70 dark:to-amber-950/50 border border-indigo-500/30 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="flex items-center gap-4 mb-4 relative z-10">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-indigo-600 flex items-center justify-center text-2xl font-black text-white shadow-xl ring-2 ring-white/20 shrink-0">
                    {toPersianDigits(info.level)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-lg font-black text-[var(--text-primary)]">
                        {info.title.fa}
                      </h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/40">
                        سطح {toPersianDigits(info.level)}
                      </span>
                    </div>
                    <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                      {info.title.ku} • {info.title.desc}
                    </p>
                  </div>
                </div>

                {/* Progress to Next Level */}
                <div className="mt-3 relative z-10">
                  <div className="flex justify-between text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                    <span>پیشرفت تا سطح بعدی ({toPersianDigits(info.level + 1)})</span>
                    <span className="text-amber-600 dark:text-amber-400 font-bold">
                      {toPersianDigits(info.currentLevelXp)} / {toPersianDigits(info.nextLevelXp)} XP ({toPersianDigits(info.progressPercent)}٪)
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-black/10 dark:bg-black/60 border border-[var(--border-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 via-indigo-500 to-purple-500 transition-all duration-700 shadow-md"
                      style={{ width: `${info.progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap gap-2 relative z-10">
                  <button
                    type="button"
                    onClick={handleDailyDisciplineLog}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition active:scale-95 shadow-sm"
                  >
                    <PlusCircle className="w-4 h-4 text-white" />
                    <span>ثبت انضباط روزانه (+۲۰ XP)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleEvaluateBadges}
                    disabled={isEvaluating}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-bold transition active:scale-95"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isEvaluating ? 'animate-spin' : ''}`} />
                    <span>ارزیابی هوشمند مدال‌ها</span>
                  </button>
                </div>
              </div>

              {/* Achievements Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span>مدال‌ها و نشان‌های افتخار ({toPersianDigits(unlockedCount)} از {toPersianDigits(achievements.length)})</span>
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {achievements.map((ach) => (
                    <div
                      key={ach.id}
                      className={`p-3.5 rounded-2xl border transition-all duration-200 flex items-start gap-3 ${
                        ach.unlocked
                          ? 'bg-emerald-500/10 border-emerald-500/30 shadow-sm'
                          : 'bg-black/5 dark:bg-white/5 border-[var(--border-subtle)] opacity-75'
                      }`}
                    >
                      <span className="text-2xl shrink-0 p-1.5 bg-black/5 dark:bg-black/30 rounded-xl border border-[var(--border-subtle)]">{ach.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black text-[var(--text-primary)] truncate">
                            {ach.title}
                          </span>
                          {ach.unlocked ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full border border-emerald-500/30 shrink-0">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              <span>دریافت شد</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-medium text-[var(--text-muted)] bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-full border border-[var(--border-subtle)] shrink-0">
                              قفل شده
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] line-clamp-2 mt-1">
                          {ach.description}
                        </p>
                        <span className="inline-block mt-2 text-[10px] text-amber-600 dark:text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                          +{toPersianDigits(ach.xpReward)} XP
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent XP Timeline */}
              <div>
                <h4 className="text-sm font-bold text-[var(--text-primary)] mb-2.5 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  <span>رویدادهای اخیر XP</span>
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {recentEvents.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] text-center py-3 bg-black/5 dark:bg-white/5 rounded-2xl border border-[var(--border-subtle)]">
                      هنوز فعالیتی ثبت نشده است.
                    </p>
                  ) : (
                    recentEvents.slice(0, 8).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between p-2.5 rounded-xl bg-black/5 dark:bg-white/5 border border-[var(--border-subtle)] text-xs transition"
                      >
                        <span className="text-[var(--text-secondary)] font-medium truncate pl-2">{ev.title}</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                          +{toPersianDigits(ev.xp)} XP
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
