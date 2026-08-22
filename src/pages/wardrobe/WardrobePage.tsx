import React, { useState, useEffect } from 'react';
import {
  Shirt,
  Plus,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  Trash2,
  Tag,
  Zap,
  X,
  Image as ImageIcon,
  Camera,
} from 'lucide-react';
import { db } from '../../db/db';
import { formatToman, toPersianDigits } from '../../lib/format';
import { sound } from '../../lib/audio';
import { WardrobeItem, OutfitSuggestion } from '../../types';
import { NotionCardModal } from '../../components/common/NotionCardModal';
import { StoredImageView } from '../../components/common/StoredImageView';
import { MediaUpload } from '../../components/common/MediaUpload';

interface WardrobePageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const WardrobePage: React.FC<WardrobePageProps> = ({ onAddXp }) => {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [suggestion, setSuggestion] = useState<OutfitSuggestion | null>(null);
  const [selectedItemForNotionModal, setSelectedItemForNotionModal] = useState<WardrobeItem | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState<WardrobeItem['category']>('top');
  const [color, setColor] = useState('سرمه‌ای');
  const [season, setSeason] = useState<WardrobeItem['season']>('all');
  const [formality, setFormality] = useState<WardrobeItem['formality']>('casual');
  const [price, setPrice] = useState('');
  const [addModalCover, setAddModalCover] = useState('');

  const categories = [
    { id: 'all', label: 'همه لباس‌ها' },
    { id: 'top', label: 'پیراهن و بالاتنه' },
    { id: 'bottom', label: 'شلوار و پایین‌تنه' },
    { id: 'outerwear', label: 'کت و پالتو' },
    { id: 'shoes', label: 'کفش و کتانی' },
    { id: 'traditional', label: 'لباس اصیل کردی' },
    { id: 'accessory', label: 'اکسسوری و ساعت' },
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const w = await db.wardrobe.toArray();
    setItems(w);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    sound.playClick();

    const newItem: WardrobeItem = {
      id: `ward_${Date.now()}`,
      name,
      category,
      color,
      season,
      formality,
      timesWorn: 0,
      purchasePrice: price ? parseFloat(price) : undefined,
      lastWornDate: undefined,
      coverUrl: addModalCover || undefined,
      images: addModalCover ? [addModalCover] : [],
    };

    await db.wardrobe.add(newItem);
    sound.playSuccess();
    onAddXp(25, `افزودن لباس به کمد: ${name}`, 'wardrobe');

    setName('');
    setPrice('');
    setAddModalCover('');
    setShowAddModal(false);
    loadData();
  };

  const handleSaveNotionItem = async (updated: WardrobeItem) => {
    await db.wardrobe.put(updated);
    sound.playSuccess();
    loadData();
  };

  const handleWearItem = async (e: React.MouseEvent, item: WardrobeItem) => {
    e.stopPropagation();
    sound.playClick();
    const updatedTimes = item.timesWorn + 1;
    await db.wardrobe.update(item.id, {
      timesWorn: updatedTimes,
      lastWornDate: new Date().toISOString().split('T')[0],
    });
    sound.playSuccess();
    onAddXp(10, `پوشیدن لباس: ${item.name}`, 'wardrobe');
    loadData();
  };

  const handleDeleteItem = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    sound.playClick();
    await db.wardrobe.delete(id);
    loadData();
  };

  const generateSmartOutfit = (occasion: 'formal' | 'casual' | 'sport') => {
    sound.playClick();
    const suitableTops = items.filter((i) => (i.category === 'top' || i.category === 'traditional') && (i.formality === occasion || i.formality === 'casual'));
    const suitableBottoms = items.filter((i) => i.category === 'bottom');
    const suitableShoes = items.filter((i) => i.category === 'shoes');

    const top = suitableTops[Math.floor(Math.random() * suitableTops.length)];
    const bottom = suitableBottoms[Math.floor(Math.random() * suitableBottoms.length)];
    const shoe = suitableShoes[Math.floor(Math.random() * suitableShoes.length)];

    const selectedItems = [top, bottom, shoe].filter(Boolean);

    setSuggestion({
      id: `outfit_${Date.now()}`,
      name: 'پیشنهاد هوشمند ژیان',
      occasion: occasion === 'formal' ? 'مراسم رسمی و کاری' : occasion === 'casual' ? 'استایل روزمره شهری' : 'ورزشی و راحتی',
      items: selectedItems,
      season: 'all',
      rating: 5,
      favorite: true,
    });
  };

  const filteredItems = items.filter(
    (i) => selectedCategory === 'all' || i.category === selectedCategory
  );

  return (
    <div id="jiyan-wardrobe-page" className="space-y-6 animate-fade-in pb-16">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-white/10 glow-effect-subtle relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Shirt className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">کمد لباس هوشمند (Smart Wardrobe)</h1>
              <p className="text-xs text-white/40">
                مدیریت پوشاک، ست‌ساز هوشمند و محاسبه هزینه به ازای هر بار پوشیدن (CPW)
              </p>
            </div>
          </div>
        </div>

        <button
          id="add-clothing-btn"
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black glow-effect-subtle transition active:scale-95 relative z-10 w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>افزودن لباس به کمد</span>
        </button>
      </div>

      {/* Smart Outfit Suggester */}
      <div className="p-6 md:p-8 rounded-3xl glass-panel card-gradient border border-amber-500/20 space-y-4 glow-effect-subtle relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            <h2 className="text-sm font-bold text-white">پیشنهاد هوشمند ست لباس امروز</h2>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => generateSmartOutfit('formal')}
              className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-amber-500/20 hover:text-amber-300 text-xs text-white/80 font-bold border border-white/5 transition"
            >
              ست رسمی
            </button>
            <button
              type="button"
              onClick={() => generateSmartOutfit('casual')}
              className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-amber-500/20 hover:text-amber-300 text-xs text-white/80 font-bold border border-white/5 transition"
            >
              ست روزمره
            </button>
            <button
              type="button"
              onClick={() => generateSmartOutfit('sport')}
              className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-amber-500/20 hover:text-amber-300 text-xs text-white/80 font-bold border border-white/5 transition"
            >
              ست ورزشی
            </button>
          </div>
        </div>

        {suggestion ? (
          <div className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4 animate-fade-in">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-amber-400">
                مناسبت: {suggestion.occasion}
              </span>
              <span className="text-emerald-400 font-bold">
                تطابق استایل: {toPersianDigits(suggestion.score)}٪
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {suggestion.items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl glass-panel card-gradient border border-white/10 flex items-center justify-between"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white">{item.name}</h4>
                    <p className="text-[10px] text-white/40 mt-0.5">
                      رنگ: {item.color} • بارها پوشیده شده: {toPersianDigits(item.timesWorn)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleWearItem(e, item)}
                    className="text-[10px] px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/30 font-bold transition"
                  >
                    پوشیدم ✓
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-white/40">
            برای دریافت استایل هماهنگ روز، یکی از گزینه‌های بالا (رسمی، روزمره، ورزشی) را انتخاب کنید.
          </p>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setSelectedCategory(c.id)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold transition ${
              selectedCategory === c.id
                ? 'bg-amber-500 text-black glow-effect-subtle'
                : 'glass-panel card-gradient border border-white/5 text-white/40 hover:text-white'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {filteredItems.length === 0 ? (
          <div className="col-span-full p-12 text-center glass-panel card-gradient border border-white/10 rounded-3xl space-y-3">
            <Shirt className="w-12 h-12 text-amber-400/30 mx-auto" />
            <h3 className="text-sm font-bold text-white">لباسی در این دسته نیست</h3>
            <p className="text-xs text-white/40 max-w-sm mx-auto">
              با افزودن لباس‌های خود، کمد هوشمند و محاسبه هزینه بر استفاده (CPW) را فعال کنید.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const costPerWear =
              item.purchasePrice && item.timesWorn > 0
                ? Math.round(item.purchasePrice / item.timesWorn)
                : item.purchasePrice;

            const cardCover = item.coverUrl || (item.images && item.images[0]);

            return (
              <div
                key={item.id}
                onClick={() => setSelectedItemForNotionModal(item)}
                className="rounded-3xl glass-panel card-gradient border border-white/10 hover:border-amber-500/40 transition cursor-pointer overflow-hidden flex flex-col justify-between group relative"
              >
                {/* Cover Box Header - Always visible */}
                <div className="h-40 w-full overflow-hidden relative bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border-b border-white/10 group-hover:border-amber-500/30 transition">
                  {cardCover ? (
                    <>
                      <StoredImageView src={cardCover} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent opacity-85" />
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center space-y-1.5 bg-gradient-to-b from-amber-500/10 via-transparent to-black/40">
                      <div className="w-9 h-9 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 group-hover:scale-110 transition">
                        <Camera className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-bold text-white/60 group-hover:text-amber-300 transition">افزودن عکس یا کاور</span>
                    </div>
                  )}

                  {/* Quick Cover MediaUpload Trigger */}
                  <div className="absolute top-2.5 right-2.5 z-10" onClick={(e) => e.stopPropagation()}>
                    <MediaUpload
                      onImageStored={async (blobId) => {
                        const updatedImages = Array.from(new Set([...(item.images || []), blobId]));
                        await db.wardrobe.update(item.id, {
                          coverUrl: blobId,
                          images: updatedImages,
                        });
                        sound.playSuccess();
                        loadData();
                      }}
                      buttonClassName="px-2.5 py-1 rounded-xl bg-black/70 hover:bg-amber-500 hover:text-black text-amber-300 backdrop-blur-md text-[10px] font-bold transition flex items-center gap-1 border border-amber-500/40 shadow-lg"
                      label="عکس"
                    />
                  </div>

                  <span className="absolute bottom-2 left-3 text-[10px] font-bold px-2 py-0.5 rounded-lg bg-black/70 text-amber-300/90 border border-amber-500/30 backdrop-blur-md">
                    Notion Page ↗
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-amber-300 transition">{item.name}</h3>
                      <p className="text-[11px] text-white/40 mt-0.5">
                        رنگ: {item.color} • فصل: {item.season}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteItem(e, item.id)}
                      className="p-1.5 rounded-lg text-white/30 hover:text-rose-400 hover:bg-white/5 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-white/60 pt-2">
                    <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/5 text-white/70">
                      {toPersianDigits(item.timesWorn)} بار پوشیده شده
                    </span>
                    {costPerWear && (
                      <span className="text-amber-400 font-bold">
                        CPW: {formatToman(costPerWear)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2">
                  <button
                    type="button"
                    onClick={(e) => handleWearItem(e, item)}
                    className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-amber-500 hover:text-black text-xs font-bold text-white/80 transition"
                  >
                    + ثبت پوشیدن امروز
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Notion Card Modal */}
      {selectedItemForNotionModal && (
        <NotionCardModal
          item={selectedItemForNotionModal}
          isOpen={!!selectedItemForNotionModal}
          onClose={() => setSelectedItemForNotionModal(null)}
          onSave={handleSaveNotionItem}
          onDelete={(id) => {
            db.wardrobe.delete(id);
            loadData();
          }}
          typeLabel="کمد کپسولی (Capsule Wardrobe)"
          renderCustomProperties={(curr, onChange) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-white/50 block mb-1">رنگ</label>
                <input
                  type="text"
                  value={curr.color}
                  onChange={(e) => onChange('color', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-white/50 block mb-1">فصل</label>
                <select
                  value={curr.season}
                  onChange={(e) => onChange('season', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-white/10 text-white"
                >
                  <option value="all">همه فصول</option>
                  <option value="spring">بهار</option>
                  <option value="summer">تابستان</option>
                  <option value="autumn">پاییز</option>
                  <option value="winter">زمستان</option>
                </select>
              </div>
              <div>
                <label className="text-white/50 block mb-1">قیمت خرید (تومان)</label>
                <input
                  type="number"
                  value={curr.purchasePrice || ''}
                  onChange={(e) => onChange('purchasePrice', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                />
              </div>
              <div>
                <label className="text-white/50 block mb-1">تعداد دفعات پوشیدن</label>
                <input
                  type="number"
                  value={curr.timesWorn}
                  onChange={(e) => onChange('timesWorn', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/10 text-white"
                />
              </div>
            </div>
          )}
        />
      )}

      {/* Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddItem}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 max-h-[82vh] overflow-y-auto my-auto text-[var(--text-primary)]"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">افزودن لباس جدید به کمد</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-white/40 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">تصویر کاور (عکاسی یا آپلود)</label>
              <div className="flex items-center gap-3">
                <MediaUpload onImageStored={(blobId) => setAddModalCover(blobId)} />
                {addModalCover && (
                  <div className="h-10 w-10 rounded-xl overflow-hidden border border-amber-500/50">
                    <StoredImageView src={addModalCover} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">نام لباس</label>
              <input
                type="text"
                placeholder="مثلاً: پالتو فوتر ذغالی، که‌وا و پاتۆڵی کوردی، پیراهن کتان..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-amber-500/50"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-white/60 block mb-1.5">دسته‌بندی</label>
                <select
                  value={category}
                  onChange={(e: any) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-900 text-xs text-white border border-white/10 focus:outline-none focus:border-amber-500/50"
                >
                  <option value="tops">پیراهن و بالاتنه</option>
                  <option value="bottoms">شلوار و پایین‌تنه</option>
                  <option value="outerwear">کت و کاپشن</option>
                  <option value="shoes">کفش و کتانی</option>
                  <option value="kurdish">لباس اصیل کردی</option>
                  <option value="accessories">اکسسوری</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-white/60 block mb-1.5">رنگ</label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white border border-white/10 focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-white/60 block mb-1.5">قیمت خرید (تومان - اختیاری برای محاسبه CPW)</label>
              <input
                type="number"
                placeholder="مثلاً: 1200000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 text-xs text-white placeholder-white/30 border border-white/10 focus:outline-none focus:border-amber-500/50"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black transition glow-effect-subtle"
              >
                ثبت در کمد
              </button>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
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

