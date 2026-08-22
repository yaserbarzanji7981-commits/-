import React, { useState, useEffect } from 'react';
import {
  BrainCircuit,
  Plus,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Trash2,
  Layers,
  BookOpen,
  ArrowRight,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { FlashcardDeck, Flashcard } from '../../types';

interface FlashcardsPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const FlashcardsPage: React.FC<FlashcardsPageProps> = ({ onAddXp }) => {
  const [decks, setDecks] = useState<FlashcardDeck[]>([]);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [selectedDeck, setSelectedDeck] = useState<FlashcardDeck | null>(null);

  // Study Mode State
  const [isStudying, setIsStudying] = useState(false);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyCards, setStudyCards] = useState<Flashcard[]>([]);

  // Modals
  const [showDeckModal, setShowDeckModal] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);

  // Form State
  const [newDeckTitle, setNewDeckTitle] = useState('');
  const [newDeckDesc, setNewDeckDesc] = useState('');
  const [cardFront, setCardFront] = useState('');
  const [cardBack, setCardBack] = useState('');
  const [cardExample, setCardExample] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const d = await db.flashcardDecks.toArray();
    const c = await db.flashcards.toArray();
    setDecks(d);
    setCards(c);

    if (d.length > 0 && !selectedDeck) {
      setSelectedDeck(d[0]);
    }
  };

  const handleCreateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeckTitle.trim()) return;

    sound.playClick();
    const newDeck: FlashcardDeck = {
      id: `deck_${Date.now()}`,
      title: newDeckTitle,
      description: newDeckDesc,
      color: '#6366f1',
      totalCards: 0,
    };

    await db.flashcardDecks.add(newDeck);
    sound.playSuccess();
    onAddXp(25, `ساخت دسته کارت: ${newDeckTitle}`, 'flashcards');

    setNewDeckTitle('');
    setNewDeckDesc('');
    setShowDeckModal(false);
    loadData();
  };

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeck || !cardFront.trim() || !cardBack.trim()) return;

    sound.playClick();
    const newCard: Flashcard = {
      id: `card_${Date.now()}`,
      deckId: selectedDeck.id,
      front: cardFront,
      back: cardBack,
      example: cardExample.trim() || undefined,
      easeFactor: 2.5,
      interval: 1,
      repetitions: 0,
      nextReviewDate: new Date().toISOString().split('T')[0],
    };

    await db.flashcards.add(newCard);
    await db.flashcardDecks.update(selectedDeck.id, {
      totalCards: (selectedDeck.totalCards || 0) + 1,
    });

    sound.playSuccess();
    onAddXp(15, `افزودن فلش‌کارت جدید`, 'flashcards');

    setCardFront('');
    setCardBack('');
    setCardExample('');
    setShowCardModal(false);
    loadData();
  };

  const startStudy = (deck: FlashcardDeck) => {
    sound.playClick();
    const deckCards = cards.filter((c) => c.deckId === deck.id);
    if (deckCards.length === 0) {
      alert('این دسته هنوز کارتی ندارد! ابتدا چند کارت اضافه کنید.');
      return;
    }

    setStudyCards(deckCards);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setIsStudying(true);
  };

  // SM-2 Spaced Repetition Grading
  const handleGrade = async (grade: 'again' | 'hard' | 'good' | 'easy') => {
    sound.playClick();
    const currentCard = studyCards[currentCardIndex];
    if (!currentCard) return;

    let { easeFactor, interval, repetitions } = currentCard;

    if (grade === 'again') {
      repetitions = 0;
      interval = 1;
    } else {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions += 1;

      if (grade === 'easy') easeFactor += 0.15;
      if (grade === 'hard') easeFactor = Math.max(1.3, easeFactor - 0.15);
    }

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + interval);

    await db.flashcards.update(currentCard.id, {
      easeFactor,
      interval,
      repetitions,
      nextReviewDate: nextDate.toISOString().split('T')[0],
    });

    onAddXp(10, 'مرور موفق کارت حافظه', 'flashcards');

    // Move to next card
    if (currentCardIndex + 1 < studyCards.length) {
      setCurrentCardIndex((prev) => prev + 1);
      setIsFlipped(false);
    } else {
      // Completed session
      sound.playSuccess();
      confetti({ particleCount: 50, spread: 60 });
      setIsStudying(false);
      loadData();
    }
  };

  const currentStudyCard = studyCards[currentCardIndex];

  return (
    <div id="jiyan-flashcards-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">فلش‌کارت و یادگیری تکرار فاصله‌دار (SRS)</h1>
              <p className="text-xs text-white/40">
                الگوریتم علمی SM-2 برای انتقال بدون فراموشی به حافظه بلندمدت
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2.5 relative z-10 w-full sm:w-auto">
          <button
            id="add-deck-btn"
            type="button"
            onClick={() => setShowDeckModal(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl glass-panel card-gradient hover:bg-white/10 text-white/80 text-xs font-bold border border-white/10 transition"
          >
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>دسته‌بندی جدید</span>
          </button>

          <button
            id="add-card-btn"
            type="button"
            onClick={() => setShowCardModal(true)}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black glow-effect-subtle transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>کارت جدید</span>
          </button>
        </div>
      </div>

      {/* If Study Mode is Active */}
      {isStudying && currentStudyCard ? (
        <div className="p-8 md:p-10 rounded-3xl glass-panel card-gradient border border-cyan-500/20 space-y-6 max-w-xl mx-auto text-center shadow-2xl glow-effect-subtle animate-fade-in">
          <div className="flex items-center justify-between text-xs text-white/40">
            <span>
              کارت {toPersianDigits(currentCardIndex + 1)} از {toPersianDigits(studyCards.length)}
            </span>
            <button
              type="button"
              onClick={() => setIsStudying(false)}
              className="text-rose-400 hover:text-rose-300 font-bold transition"
            >
              خروج از تمرین
            </button>
          </div>

          {/* Flip Card Container */}
          <div
            onClick={() => {
              sound.playClick();
              setIsFlipped(!isFlipped);
            }}
            className="min-h-[240px] p-8 rounded-3xl bg-black/40 border border-white/10 hover:border-cyan-500/40 flex flex-col items-center justify-center cursor-pointer transition select-none relative overflow-hidden"
          >
            <div className="absolute -top-16 -left-16 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
            {!isFlipped ? (
              <div className="space-y-4">
                <span className="text-xs text-cyan-400 font-bold uppercase tracking-wider block">
                  صورت سوال / واژه
                </span>
                <p className="text-2xl md:text-3xl font-light text-white">{currentStudyCard.front}</p>
                <p className="text-[11px] text-white/30 pt-2">برای مشاهده پاسخ کلیک کنید 👆</p>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider block">
                  پاسخ و ترجمه
                </span>
                <p className="text-xl md:text-2xl font-medium text-white">{currentStudyCard.back}</p>
                {currentStudyCard.example && (
                  <p className="text-xs text-white/70 italic bg-black/50 p-3 rounded-xl border border-white/5 max-w-md mx-auto">
                    «{currentStudyCard.example}»
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Rating Buttons */}
          {isFlipped && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 animate-fade-in">
              <button
                type="button"
                onClick={() => handleGrade('again')}
                className="py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-400 border border-rose-500/20 text-xs font-bold transition"
              >
                دوباره (۱ روز)
              </button>
              <button
                type="button"
                onClick={() => handleGrade('hard')}
                className="py-3 rounded-xl bg-amber-500/10 hover:bg-amber-500 hover:text-black text-amber-400 border border-amber-500/20 text-xs font-bold transition"
              >
                سخت
              </button>
              <button
                type="button"
                onClick={() => handleGrade('good')}
                className="py-3 rounded-xl bg-blue-500/10 hover:bg-blue-500 hover:text-white text-blue-400 border border-blue-500/20 text-xs font-bold transition"
              >
                خوب
              </button>
              <button
                type="button"
                onClick={() => handleGrade('easy')}
                className="py-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500 hover:text-black text-emerald-400 border border-emerald-500/20 text-xs font-bold transition"
              >
                آسان (+۴ روز)
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Decks Grid */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {decks.map((deck) => {
            const deckCardsCount = cards.filter((c) => c.deckId === deck.id).length;

            return (
              <div
                key={deck.id}
                className="p-6 md:p-7 rounded-3xl glass-panel card-gradient border border-white/10 hover:border-cyan-500/30 transition space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
                      <Layers className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-white">{deck.title}</h3>
                  </div>
                  <p className="text-xs text-white/40 leading-relaxed mb-4">
                    {deck.description || 'بدون توضیحات اضافی'}
                  </p>
                  <span className="text-xs px-3 py-1 rounded-xl bg-black/40 border border-white/5 text-white/60 font-bold">
                    {toPersianDigits(deckCardsCount)} کارت
                  </span>
                </div>

                <div className="flex gap-2 pt-3 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => startStudy(deck)}
                    className="flex-1 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black transition flex items-center justify-center gap-2 glow-effect-subtle"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>شروع تمرین SRS</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Deck Modal */}
      {showDeckModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowDeckModal(false)}
        >
          <form
            onSubmit={handleCreateDeck}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">ایجاد دسته فلش‌کارت جدید</h3>
              <button
                type="button"
                onClick={() => setShowDeckModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عنوان دسته</label>
              <input
                type="text"
                placeholder="مثلاً: لغات زبان انگلیسی، اصطلاحات کوردی، مفاهیم..."
                value={newDeckTitle}
                onChange={(e) => setNewDeckTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">توضیحات کوتاه</label>
              <input
                type="text"
                value={newDeckDesc}
                onChange={(e) => setNewDeckDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black transition glow-effect-subtle"
              >
                ساخت دسته
              </button>
              <button
                type="button"
                onClick={() => setShowDeckModal(false)}
                className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 text-xs transition"
              >
                انصراف
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Card Modal */}
      {showCardModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowCardModal(false)}
        >
          <form
            onSubmit={handleCreateCard}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">افزودن کارت به دسته</h3>
              <button
                type="button"
                onClick={() => setShowCardModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">دسته کارت</label>
              <select
                value={selectedDeck?.id}
                onChange={(e) => {
                  const d = decks.find((item) => item.id === e.target.value);
                  if (d) setSelectedDeck(d);
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 text-xs text-white border border-white/10 focus:outline-none focus:border-cyan-500/50"
              >
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">روی کارت (سوال / لغت)</label>
              <input
                type="text"
                placeholder="مثلاً: Resilience"
                value={cardFront}
                onChange={(e) => setCardFront(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">پشت کارت (پاسخ / ترجمه)</label>
              <input
                type="text"
                placeholder="مثلاً: تاب‌آوری و بازگشت‌پذیری پس از سختی‌ها"
                value={cardBack}
                onChange={(e) => setCardBack(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">مثال کاربردی (اختیاری)</label>
              <input
                type="text"
                placeholder="مثلاً: Building resilience helps overcome life challenges"
                value={cardExample}
                onChange={(e) => setCardExample(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-black transition glow-effect-subtle"
              >
                افزودن کارت
              </button>
              <button
                type="button"
                onClick={() => setShowCardModal(false)}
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

