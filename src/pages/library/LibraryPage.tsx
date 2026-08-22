import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Quote,
  Search,
  CheckCircle2,
  Trash2,
  Bookmark,
  Sparkles,
  TrendingUp,
  X,
  Image as ImageIcon,
  Camera,
} from 'lucide-react';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { BookItem } from '../../types';
import { NotionCardModal } from '../../components/common/NotionCardModal';
import { StoredImageView } from '../../components/common/StoredImageView';
import { MediaUpload } from '../../components/common/MediaUpload';

interface LibraryPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const LibraryPage: React.FC<LibraryPageProps> = ({ onAddXp }) => {
  const [books, setBooks] = useState<BookItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'reading' | 'completed' | 'wishlist'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [selectedBookForQuote, setSelectedBookForQuote] = useState<BookItem | null>(null);
  const [selectedBookForNotion, setSelectedBookForNotion] = useState<BookItem | null>(null);
  const [newQuoteText, setNewQuoteText] = useState('');
  const [newQuotePage, setNewQuotePage] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState('300');
  const [currentPage, setCurrentPage] = useState('0');
  const [status, setStatus] = useState<BookItem['status']>('reading');
  const [addModalCover, setAddModalCover] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const b = await db.books.toArray();
    setBooks(b);
  };

  const handleSaveBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !author.trim()) return;

    sound.playClick();

    const newBook: BookItem = {
      id: `b_${Date.now()}`,
      title,
      author,
      totalPages: parseInt(totalPages) || 100,
      currentPage: parseInt(currentPage) || 0,
      status,
      quotes: [],
      coverUrl: addModalCover || undefined,
      images: addModalCover ? [addModalCover] : [],
    };

    await db.books.add(newBook);
    sound.playSuccess();
    onAddXp(30, `افزودن کتاب: ${title}`, 'library');

    setTitle('');
    setAuthor('');
    setAddModalCover('');
    setShowModal(false);
    loadData();
  };

  const handleSaveNotionItem = async (updated: BookItem) => {
    await db.books.put(updated);
    sound.playSuccess();
    loadData();
  };

  const handleUpdatePage = async (e: React.MouseEvent, book: BookItem) => {
    e.stopPropagation();
    const pageStr = prompt(`شماره صفحه کنونی برای «${book.title}» (کل صفحات: ${book.totalPages}):`, String(book.currentPage));
    if (!pageStr) return;
    const pageNum = parseInt(pageStr);
    if (isNaN(pageNum) || pageNum < 0) return;

    const isCompleted = pageNum >= book.totalPages;

    await db.books.update(book.id, {
      currentPage: pageNum,
      status: isCompleted ? 'completed' : book.status,
    });

    sound.playSuccess();
    onAddXp(15, `مطالعه تا صفحه ${pageNum} کتاب ${book.title}`, 'library');
    loadData();
  };

  const handleDeleteBook = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    sound.playClick();
    await db.books.delete(id);
    loadData();
  };

  const handleAddQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookForQuote || !newQuoteText.trim()) return;

    const quoteObj = {
      id: `q_${Date.now()}`,
      text: newQuoteText.trim(),
      pageNumber: newQuotePage ? parseInt(newQuotePage) : undefined,
    };

    const existingQuotes = selectedBookForQuote.quotes || [];
    await db.books.update(selectedBookForQuote.id, {
      quotes: [...existingQuotes, quoteObj],
    });

    sound.playSuccess();
    onAddXp(20, `ثبت نقل‌قول ناب از کتاب ${selectedBookForQuote.title}`, 'library');

    setNewQuoteText('');
    setNewQuotePage('');
    setShowQuoteModal(false);
    loadData();
  };

  const filteredBooks = books.filter((b) => {
    const matchesStatus = filterStatus === 'all' || b.status === filterStatus;
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalPagesRead = books.reduce((sum, b) => sum + b.currentPage, 0);

  return (
    <div id="jiyan-library-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">کتابخانه و آگاهی (Library)</h1>
              <p className="text-xs text-white/40">
                ثبت پیشرفت مطالعه، آرشیو نقل‌قول‌های عمیق و اندوخته‌های خرد
              </p>
            </div>
          </div>
        </div>

        <button
          id="add-book-btn"
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black glow-effect-subtle transition active:scale-95 relative z-10 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن کتاب جدید</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-3xl glass-panel card-gradient border border-white/10 space-y-1">
          <span className="text-xs font-bold text-white/40 block">
            کتاب‌های در حال مطالعه
          </span>
          <div className="text-3xl font-light text-white">
            {toPersianDigits(books.filter((b) => b.status === 'reading').length)} <span className="text-xs text-white/40">جلد</span>
          </div>
          <p className="text-[11px] text-white/30 pt-1">در جریان رشد ذهنی</p>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient border border-white/10 space-y-1">
          <span className="text-xs font-bold text-white/40 block">
            کل صفحات خوانده‌شده
          </span>
          <div className="text-3xl font-light text-emerald-400">
            {toPersianDigits(totalPagesRead)} <span className="text-xs text-white/40">صفحه</span>
          </div>
          <p className="text-[11px] text-emerald-400/60 pt-1">اندوخته‌های ثبت‌شده</p>
        </div>

        <div className="p-6 rounded-3xl glass-panel card-gradient border border-white/10 space-y-1">
          <span className="text-xs font-bold text-white/40 block">
            کتاب‌های تمام‌شده
          </span>
          <div className="text-3xl font-light text-white">
            {toPersianDigits(books.filter((b) => b.status === 'completed').length)} <span className="text-xs text-white/40">جلد</span>
          </div>
          <p className="text-[11px] text-white/30 pt-1">دوره‌های به پایان رسیده</p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex rounded-2xl p-1 bg-black/40 border border-white/5">
          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              filterStatus === 'all' ? 'bg-emerald-500 text-black glow-effect-subtle' : 'text-white/40 hover:text-white'
            }`}
          >
            همه
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('reading')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              filterStatus === 'reading' ? 'bg-emerald-500 text-black glow-effect-subtle' : 'text-white/40 hover:text-white'
            }`}
          >
            در حال خواندن
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('completed')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              filterStatus === 'completed' ? 'bg-emerald-500 text-black glow-effect-subtle' : 'text-white/40 hover:text-white'
            }`}
          >
            تکمیل‌شده
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-white/30 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجوی کتاب یا نویسنده..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-3.5 pr-10 py-2 rounded-2xl glass-panel card-gradient text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {filteredBooks.length === 0 ? (
          <div className="col-span-full p-12 text-center glass-panel card-gradient border border-white/10 rounded-3xl space-y-3">
            <BookOpen className="w-12 h-12 text-emerald-400/30 mx-auto" />
            <h3 className="text-sm font-bold text-white">کتابی یافت نشد</h3>
            <p className="text-xs text-white/40 max-w-sm mx-auto">
              کتاب مورد علاقه خود را اضافه کنید و روزانه دقایقی را به رشد ذهنی و مطالعه اختصاص دهید.
            </p>
          </div>
        ) : (
          filteredBooks.map((book) => {
            const percent = Math.min(100, Math.round((book.currentPage / book.totalPages) * 100));
            const cardCover = book.coverUrl || (book.images && book.images[0]);

            return (
              <div
                key={book.id}
                onClick={() => setSelectedBookForNotion(book)}
                className="rounded-3xl glass-panel card-gradient border border-white/10 hover:border-emerald-500/40 transition cursor-pointer overflow-hidden flex flex-col justify-between group relative"
              >
                {/* Cover Box Header - Always visible */}
                <div className="h-40 w-full overflow-hidden relative bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border-b border-white/10 group-hover:border-emerald-500/30 transition">
                  {cardCover ? (
                    <>
                      <StoredImageView src={cardCover} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent opacity-85" />
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center space-y-1.5 bg-gradient-to-b from-emerald-500/10 via-transparent to-black/40">
                      <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300 group-hover:scale-110 transition">
                        <Camera className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-white/60 group-hover:text-emerald-300 transition">افزودن جلد یا عکس</span>
                    </div>
                  )}

                  {/* Quick Cover MediaUpload Trigger */}
                  <div className="absolute top-2.5 right-2.5 z-10" onClick={(e) => e.stopPropagation()}>
                    <MediaUpload
                      onImageStored={async (blobId) => {
                        const updatedImages = Array.from(new Set([...(book.images || []), blobId]));
                        await db.books.update(book.id, {
                          coverUrl: blobId,
                          images: updatedImages,
                        });
                        sound.playSuccess();
                        loadData();
                      }}
                      buttonClassName="px-2.5 py-1 rounded-xl bg-black/70 hover:bg-emerald-500 hover:text-black text-emerald-300 backdrop-blur-md text-[10px] font-bold transition flex items-center gap-1 border border-emerald-500/40 shadow-lg"
                      label="عکس"
                    />
                  </div>

                  <span className="absolute bottom-2 left-3 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-black/70 text-emerald-300/90 border border-emerald-500/30 backdrop-blur-md">
                    Notion Page ↗
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition">{book.title}</h3>
                      <p className="text-xs text-white/40 mt-0.5">نویسنده: {book.author}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteBook(e, book.id)}
                      className="p-1.5 rounded-lg text-white/30 hover:text-rose-400 hover:bg-white/5 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-white/50">
                      <span>
                        صفحه {toPersianDigits(book.currentPage)} از {toPersianDigits(book.totalPages)}
                      </span>
                      <span className="text-emerald-400 font-bold">{toPersianDigits(percent)}٪</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-black/40 border border-white/5 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Quotes inside book */}
                  {book.quotes && book.quotes.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-white/5">
                      <span className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                        <Quote className="w-3 h-3 text-emerald-400" />
                        نقل‌قول‌های ثبت‌شده:
                      </span>
                      {book.quotes.slice(0, 2).map((q) => (
                        <p key={q.id} className="text-xs text-white/70 italic line-clamp-2 bg-black/30 p-2.5 rounded-xl border border-white/5">
                          «{q.text}» {q.pageNumber ? `(ص ${toPersianDigits(q.pageNumber)})` : ''}
                        </p>
                      ))}
                    </div>
                  )}
                </div>

                <div className="px-6 pb-6 pt-2 flex gap-2 border-t border-white/5">
                  <button
                    type="button"
                    onClick={(e) => handleUpdatePage(e, book)}
                    className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-emerald-500 hover:text-black text-xs font-bold text-white/80 transition"
                  >
                    بروزرسانی صفحه
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBookForQuote(book);
                      setShowQuoteModal(true);
                    }}
                    className="px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 text-xs font-bold transition flex items-center gap-1"
                    title="ثبت جمله ناب"
                  >
                    <Quote className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Notion Card Modal */}
      {selectedBookForNotion && (
        <NotionCardModal
          item={selectedBookForNotion}
          isOpen={!!selectedBookForNotion}
          onClose={() => setSelectedBookForNotion(null)}
          onSave={handleSaveNotionItem}
          onDelete={(id) => {
            db.books.delete(id);
            loadData();
          }}
          typeLabel="کتابخانه و دانش (Library)"
          renderCustomProperties={(curr, onChange) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-white/50 block mb-1">نویسنده</label>
                <input
                  type="text"
                  value={curr.author}
                  onChange={(e) => onChange('author', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-white/50 block mb-1">وضعیت مطالعه</label>
                <select
                  value={curr.status}
                  onChange={(e) => onChange('status', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white"
                >
                  <option value="reading">در حال خواندن</option>
                  <option value="completed">تکمیل‌شده</option>
                  <option value="wishlist">لیست مطالعه</option>
                </select>
              </div>
              <div>
                <label className="text-white/50 block mb-1">صفحه کنونی</label>
                <input
                  type="number"
                  value={curr.currentPage}
                  onChange={(e) => onChange('currentPage', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-white/50 block mb-1">کل صفحات</label>
                <input
                  type="number"
                  value={curr.totalPages}
                  onChange={(e) => onChange('totalPages', parseInt(e.target.value) || 100)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                />
              </div>
            </div>
          )}
        />
      )}

      {/* Book Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleSaveBook}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">افزودن کتاب جدید</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">تصویر جلد / کاور (عکاسی یا آپلود)</label>
              <div className="flex items-center gap-3">
                <MediaUpload onImageStored={(blobId) => setAddModalCover(blobId)} />
                {addModalCover && (
                  <div className="h-10 w-10 rounded-xl overflow-hidden border border-emerald-500/50">
                    <StoredImageView src={addModalCover} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عنوان کتاب</label>
              <input
                type="text"
                placeholder="مثلاً: انسان در جستجوی معنا، چنین گفت زرتشت..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">نام نویسنده</label>
              <input
                type="text"
                placeholder="مثلاً: ویکتور فرانکل"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/60 block mb-1.5">کل صفحات</label>
                <input
                  type="number"
                  value={totalPages}
                  onChange={(e) => setTotalPages(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-emerald-500/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/60 block mb-1.5">صفحه کنونی</label>
                <input
                  type="number"
                  value={currentPage}
                  onChange={(e) => setCurrentPage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-emerald-500/50"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black transition glow-effect-subtle"
              >
                ثبت کتاب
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

      {/* Quote Modal */}
      {showQuoteModal && selectedBookForQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowQuoteModal(false)}
        >
          <form
            onSubmit={handleAddQuote}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">
                ثبت جمله ناب از «{selectedBookForQuote.title}»
              </h3>
              <button
                type="button"
                onClick={() => setShowQuoteModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">متن نقل‌قول</label>
              <textarea
                rows={3}
                placeholder="جمله‌ای که در ذهنتان طنین‌انداز شد..."
                value={newQuoteText}
                onChange={(e) => setNewQuoteText(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">شماره صفحه (اختیاری)</label>
              <input
                type="number"
                value={newQuotePage}
                onChange={(e) => setNewQuotePage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black transition glow-effect-subtle"
              >
                افزودن به گنجینه
              </button>
              <button
                type="button"
                onClick={() => setShowQuoteModal(false)}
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

