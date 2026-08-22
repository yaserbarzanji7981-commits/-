import React, { useState, useEffect } from 'react';
import {
  Film,
  Plus,
  Tv,
  Star,
  Search,
  CheckCircle2,
  Trash2,
  Play,
  Clock,
  Sparkles,
  X,
  Image as ImageIcon,
  Camera,
} from 'lucide-react';
import { db } from '../../db/db';
import { toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { MediaItem } from '../../types';
import { NotionCardModal } from '../../components/common/NotionCardModal';
import { StoredImageView } from '../../components/common/StoredImageView';
import { MediaUpload } from '../../components/common/MediaUpload';

interface MediaPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const MediaPage: React.FC<MediaPageProps> = ({ onAddXp }) => {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'watching' | 'completed' | 'plan_to_watch'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedMediaForNotion, setSelectedMediaForNotion] = useState<MediaItem | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [type, setType] = useState<MediaItem['type']>('movie');
  const [genre, setGenre] = useState('درام');
  const [totalEpisodes, setTotalEpisodes] = useState('');
  const [currentEpisode, setCurrentEpisode] = useState('0');
  const [rating, setRating] = useState('8');
  const [status, setStatus] = useState<MediaItem['status']>('watching');
  const [notes, setNotes] = useState('');
  const [addModalCover, setAddModalCover] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const m = await db.media.toArray();
    setItems(m);
  };

  const handleSaveMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    sound.playClick();

    const newItem: MediaItem = {
      id: `m_${Date.now()}`,
      title,
      type,
      genre: genre,
      totalEpisodes: totalEpisodes ? parseInt(totalEpisodes) : undefined,
      currentEpisode: parseInt(currentEpisode) || 0,
      rating: parseFloat(rating) || 8,
      status,
      notes: notes.trim() || undefined,
      updatedAt: new Date().toISOString().split('T')[0],
      coverUrl: addModalCover || undefined,
      images: addModalCover ? [addModalCover] : [],
    };

    await db.media.add(newItem);
    sound.playSuccess();
    onAddXp(20, `ثبت رسانه: ${title}`, 'media');

    setTitle('');
    setNotes('');
    setAddModalCover('');
    setShowModal(false);
    loadData();
  };

  const handleSaveNotionItem = async (updated: MediaItem) => {
    await db.media.put(updated);
    sound.playSuccess();
    loadData();
  };

  const handleIncrementEpisode = async (e: React.MouseEvent, item: MediaItem) => {
    e.stopPropagation();
    sound.playClick();
    const nextEp = (item.currentEpisode || 0) + 1;
    const isFinished = item.totalEpisodes && nextEp >= item.totalEpisodes;

    await db.media.update(item.id, {
      currentEpisode: nextEp,
      status: isFinished ? 'completed' : item.status,
      updatedAt: new Date().toISOString().split('T')[0],
    });

    sound.playSuccess();
    onAddXp(15, `تماشای قسمت ${nextEp} از ${item.title}`, 'media');
    loadData();
  };

  const handleDeleteMedia = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    sound.playClick();
    await db.media.delete(id);
    loadData();
  };

  const filteredItems = items.filter((i) => {
    const matchesStatus = filterStatus === 'all' || i.status === filterStatus;
    const matchesSearch = i.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div id="jiyan-media-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">سینما، سریال و مدیا (Media Hub)</h1>
              <p className="text-xs text-white/40">
                ثبت و ردیابی اپیزودها، یادداشت‌های سینمایی، نقد شخصی و فهرست تماشا
              </p>
            </div>
          </div>
        </div>

        <button
          id="add-media-btn"
          type="button"
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-black glow-effect-subtle transition active:scale-95 relative z-10 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن فیلم / سریال</span>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex rounded-2xl p-1 bg-black/40 border border-white/5">
          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              filterStatus === 'all' ? 'bg-indigo-500 text-white glow-effect-subtle' : 'text-white/40 hover:text-white'
            }`}
          >
            همه
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('watching')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              filterStatus === 'watching' ? 'bg-indigo-500 text-white glow-effect-subtle' : 'text-white/40 hover:text-white'
            }`}
          >
            در حال تماشا
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('completed')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              filterStatus === 'completed' ? 'bg-indigo-500 text-white glow-effect-subtle' : 'text-white/40 hover:text-white'
            }`}
          >
            دیده‌شده
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('plan_to_watch')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              filterStatus === 'plan_to_watch' ? 'bg-indigo-500 text-white glow-effect-subtle' : 'text-white/40 hover:text-white'
            }`}
          >
            در لیست انتظار
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-white/30 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="جستجوی عنوان اثر..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-3.5 pr-10 py-2 rounded-2xl glass-panel card-gradient text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
          />
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {filteredItems.length === 0 ? (
          <div className="col-span-full p-12 text-center glass-panel card-gradient border border-white/10 rounded-3xl space-y-3">
            <Film className="w-12 h-12 text-indigo-400/30 mx-auto" />
            <h3 className="text-sm font-bold text-white">اثری یافت نشد</h3>
            <p className="text-xs text-white/40 max-w-sm mx-auto">
              فیلم‌ها و سریال‌های محبوب خود را اضافه کرده و سیر تماشای آنها را ثبت کنید.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const cardCover = item.coverUrl || (item.images && item.images[0]);

            return (
              <div
                key={item.id}
                onClick={() => setSelectedMediaForNotion(item)}
                className="rounded-3xl glass-panel card-gradient border border-white/10 hover:border-indigo-500/40 transition cursor-pointer overflow-hidden flex flex-col justify-between group relative"
              >
                {/* Cover Box Header - Always visible */}
                <div className="h-40 w-full overflow-hidden relative bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border-b border-white/10 group-hover:border-indigo-500/30 transition">
                  {cardCover ? (
                    <>
                      <StoredImageView src={cardCover} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent opacity-85" />
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center space-y-1.5 bg-gradient-to-b from-indigo-500/10 via-transparent to-black/40">
                      <div className="w-9 h-9 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-300 group-hover:scale-110 transition">
                        <Camera className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-white/60 group-hover:text-indigo-300 transition">افزودن پوستر یا کاور</span>
                    </div>
                  )}

                  {/* Quick Cover MediaUpload Trigger */}
                  <div className="absolute top-2.5 right-2.5 z-10" onClick={(e) => e.stopPropagation()}>
                    <MediaUpload
                      onImageStored={async (blobId) => {
                        const updatedImages = Array.from(new Set([...(item.images || []), blobId]));
                        await db.media.update(item.id, {
                          coverUrl: blobId,
                          images: updatedImages,
                        });
                        sound.playSuccess();
                        loadData();
                      }}
                      buttonClassName="px-2.5 py-1 rounded-xl bg-black/70 hover:bg-indigo-500 hover:text-white text-indigo-300 backdrop-blur-md text-[10px] font-bold transition flex items-center gap-1 border border-indigo-500/40 shadow-lg"
                      label="عکس"
                    />
                  </div>

                  <span className="absolute bottom-2 left-3 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-black/70 text-indigo-300/90 border border-indigo-500/30 backdrop-blur-md">
                    Notion Page ↗
                  </span>
                </div>

              <div className="p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
                      {item.type === 'movie' ? <Film className="w-4 h-4" /> : <Tv className="w-4 h-4" />}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 transition">{item.title}</h3>
                      <p className="text-[10px] text-white/40">
                        {item.type === 'movie' ? 'فیلم سینمایی' : item.type === 'series' ? 'سریال' : 'مستند'} • {item.genre}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-amber-400 text-xs font-bold bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{toPersianDigits(item.rating || 8)}</span>
                  </div>
                </div>

                {/* Progress for series */}
                {item.type !== 'movie' && (
                  <div className="p-3 rounded-2xl bg-black/40 border border-white/5 flex items-center justify-between text-xs">
                    <span className="text-white/60">
                      قسمت {toPersianDigits(item.currentEpisode || 0)} {item.totalEpisodes ? `از ${toPersianDigits(item.totalEpisodes)}` : ''}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleIncrementEpisode(e, item)}
                      className="px-3 py-1 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs transition"
                    >
                      +۱ تماشا
                    </button>
                  </div>
                )}

                {item.notes && (
                  <p className="text-xs text-white/60 line-clamp-2 leading-relaxed bg-black/30 p-3 rounded-xl border border-white/5">
                    «{item.notes}»
                  </p>
                )}
              </div>

              <div className="px-6 pb-6 pt-2 flex items-center justify-between text-[11px] text-white/30 border-t border-white/5">
                <span>بروزرسانی: {item.updatedAt}</span>
                <button
                  type="button"
                  onClick={(e) => handleDeleteMedia(e, item.id)}
                  className="p-1 rounded-lg text-white/30 hover:text-rose-400 hover:bg-white/5 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            );
          })
        )}
      </div>

      {/* Notion Card Modal */}
      {selectedMediaForNotion && (
        <NotionCardModal
          item={selectedMediaForNotion}
          isOpen={!!selectedMediaForNotion}
          onClose={() => setSelectedMediaForNotion(null)}
          onSave={handleSaveNotionItem}
          onDelete={(id) => {
            db.media.delete(id);
            loadData();
          }}
          typeLabel="سینما و مدیا (Media Hub)"
          renderCustomProperties={(curr, onChange) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-white/50 block mb-1">وضعیت تماشا</label>
                <select
                  value={curr.status}
                  onChange={(e) => onChange('status', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white"
                >
                  <option value="watching">در حال تماشا</option>
                  <option value="completed">تکمیل‌شده</option>
                  <option value="plan_to_watch">لیست تماشا</option>
                  <option value="dropped">متوقف شده</option>
                </select>
              </div>
              <div>
                <label className="text-white/50 block mb-1">امتیاز (از ۱۰)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={curr.rating}
                  onChange={(e) => onChange('rating', parseFloat(e.target.value) || 8)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                />
              </div>
              {curr.type !== 'movie' && (
                <>
                  <div>
                    <label className="text-white/50 block mb-1">قسمت کنونی</label>
                    <input
                      type="number"
                      value={curr.currentEpisode}
                      onChange={(e) => onChange('currentEpisode', parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-white/50 block mb-1">کل قسمت‌ها</label>
                    <input
                      type="number"
                      value={curr.totalEpisodes || ''}
                      onChange={(e) => onChange('totalEpisodes', parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                    />
                  </div>
                </>
              )}
            </div>
          )}
        />
      )}

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowModal(false)}
        >
          <form
            onSubmit={handleSaveMedia}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">ثبت فیلم یا سریال</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">پوستر / کاور (عکاسی یا آپلود)</label>
              <div className="flex items-center gap-3">
                <MediaUpload onImageStored={(blobId) => setAddModalCover(blobId)} />
                {addModalCover && (
                  <div className="h-10 w-10 rounded-xl overflow-hidden border border-indigo-500/50">
                    <StoredImageView src={addModalCover} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">عنوان اثر</label>
              <input
                type="text"
                placeholder="مثلاً: میان‌ستاره‌ای (Interstellar)، بازی مرکب..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/60 block mb-1.5">نوع اثر</label>
                <select
                  value={type}
                  onChange={(e: any) => setType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
                >
                  <option value="movie">فیلم سینمایی</option>
                  <option value="series">سریال تلویزیونی</option>
                  <option value="anime">انیمه / پویانمایی</option>
                  <option value="documentary">مستند</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/60 block mb-1.5">امتیاز شخصی (از ۱۰)</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/60 block mb-1.5">قسمت فعلی تماشا</label>
                <input
                  type="number"
                  value={currentEpisode}
                  onChange={(e) => setCurrentEpisode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
                />
              </div>

              <div>
                <label className="text-xs text-white/60 block mb-1.5">کل قسمت‌ها</label>
                <input
                  type="number"
                  placeholder="مثلاً: 12"
                  value={totalEpisodes}
                  onChange={(e) => setTotalEpisodes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-indigo-500/50"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">نقد یا نکته کلیدی (اختیاری)</label>
              <textarea
                rows={3}
                placeholder="تحلیل کوتاه یا حس و حال تماشا..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-indigo-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-black transition glow-effect-subtle"
              >
                ثبت اثر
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

