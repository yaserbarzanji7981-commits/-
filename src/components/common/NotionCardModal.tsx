import React, { useState } from 'react';
import {
  X,
  Image as ImageIcon,
  Plus,
  Trash2,
  Sparkles,
  Save,
  FileText,
} from 'lucide-react';
import { sound } from '../../lib/audio';
import { StoredImageView } from './StoredImageView';
import { MediaUpload } from './MediaUpload';

interface NotionCardModalProps<T> {
  item: T;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedItem: T) => void;
  onDelete?: (id: string) => void;
  titleKey?: keyof T;
  coverKey?: keyof T;
  imagesKey?: keyof T;
  notesKey?: keyof T;
  typeLabel?: string;
  renderCustomProperties?: (item: T, onChange: (field: keyof T, value: any) => void) => React.ReactNode;
}

export function NotionCardModal<T extends { id: string; title?: string; name?: string; coverUrl?: string; images?: string[]; notes?: string }>({
  item,
  isOpen,
  onClose,
  onSave,
  onDelete,
  typeLabel = 'صفحه Notion',
  renderCustomProperties,
}: NotionCardModalProps<T>) {
  if (!isOpen) return null;

  const [formData, setFormData] = useState<T>({ ...item });
  const [newImageUrl, setNewImageUrl] = useState('');
  const [showCoverSelector, setShowCoverSelector] = useState(false);

  const presetCovers = [
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=1200&auto=format&fit=crop&q=80',
  ];

  const handleFieldChange = (field: keyof T, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageStored = (blobId: string) => {
    sound.playSuccess();
    const currentImages = formData.images || [];
    const updatedImages = Array.from(new Set([...currentImages, blobId]));
    const updatedItem = {
      ...formData,
      images: updatedImages,
      coverUrl: blobId,
    };
    setFormData(updatedItem);
    onSave(updatedItem);
  };

  const handleAddImage = () => {
    if (!newImageUrl.trim()) return;
    sound.playSuccess();
    const currentImages = formData.images || [];
    const updatedImages = Array.from(new Set([...currentImages, newImageUrl.trim()]));
    const updatedItem = {
      ...formData,
      images: updatedImages,
      coverUrl: formData.coverUrl || newImageUrl.trim(),
    };
    setFormData(updatedItem);
    onSave(updatedItem);
    setNewImageUrl('');
  };

  const handleRemoveImage = (imgUrl: string) => {
    sound.playClick();
    const currentImages = formData.images || [];
    const updatedImages = currentImages.filter((url) => url !== imgUrl);
    const newCover = formData.coverUrl === imgUrl ? (updatedImages[0] || '') : formData.coverUrl;
    const updatedItem = {
      ...formData,
      images: updatedImages,
      coverUrl: newCover,
    };
    setFormData(updatedItem);
    onSave(updatedItem);
  };

  const handleSelectCover = (coverUrl: string) => {
    sound.playSuccess();
    const currentImages = formData.images || [];
    const updatedImages = Array.from(new Set([...currentImages, coverUrl]));
    const updatedItem = {
      ...formData,
      coverUrl,
      images: updatedImages,
    };
    setFormData(updatedItem);
    onSave(updatedItem);
    setShowCoverSelector(false);
  };

  const handleSave = () => {
    sound.playSuccess();
    onSave(formData);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl shadow-2xl overflow-hidden relative text-[var(--text-primary)] my-auto flex flex-col max-h-[82vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Notion Cover Banner */}
        <div className="relative h-36 sm:h-44 w-full bg-gradient-to-r from-purple-900/40 via-indigo-900/40 to-neutral-900 overflow-hidden flex-shrink-0 group">
          {formData.coverUrl ? (
            <div key={formData.coverUrl} className="w-full h-full">
              <StoredImageView
                src={formData.coverUrl}
                alt="Cover"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-indigo-950 via-purple-950 to-neutral-900 flex items-center justify-center">
              <span className="text-white/20 text-xs tracking-widest uppercase font-bold">No Cover Image</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent opacity-80" />

          {/* Cover Control Buttons */}
          <div className="absolute top-4 right-4 flex items-center gap-2 opacity-90 group-hover:opacity-100 transition">
            <MediaUpload
              onImageStored={handleImageStored}
              buttonClassName="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 backdrop-blur-md text-xs font-bold text-white shadow-lg transition flex items-center gap-1.5"
            />
            <button
              type="button"
              onClick={() => setShowCoverSelector(!showCoverSelector)}
              className="px-3 py-1.5 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md text-xs font-bold text-white/90 border border-white/10 transition flex items-center gap-1.5"
            >
              <ImageIcon className="w-3.5 h-3.5 text-purple-400" />
              <span>پیش‌فرض</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-black/60 hover:bg-black/80 backdrop-blur-md flex items-center justify-center text-white/90 border border-white/10 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Preset Cover Selector dropdown */}
          {showCoverSelector && (
            <div className="absolute top-16 right-4 p-3 rounded-2xl bg-neutral-900/95 border border-white/20 shadow-2xl w-72 z-20 space-y-2 backdrop-blur-xl">
              <div className="flex items-center justify-between text-xs text-white/70 pb-1 border-b border-white/10">
                <span>انتخاب تصویر کاور پیش‌فرض</span>
                <button type="button" onClick={() => setShowCoverSelector(false)}>✕</button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {presetCovers.map((url, idx) => (
                  <div
                    key={idx}
                    onClick={() => handleSelectCover(url)}
                    className="h-14 rounded-lg overflow-hidden border border-white/10 cursor-pointer hover:border-purple-400 transition"
                  >
                    <img src={url} alt="preset" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Badge Type */}
          <div className="absolute bottom-4 left-6">
            <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-bold tracking-wide backdrop-blur-md">
              {typeLabel}
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1">
          {/* Notion Title & Icon */}
          <div className="space-y-2">
            <input
              type="text"
              value={formData.title || formData.name || ''}
              onChange={(e) => {
                const val = e.target.value;
                if ('title' in formData) handleFieldChange('title', val);
                if ('name' in formData) handleFieldChange('name', val);
              }}
              className="w-full text-2xl sm:text-3xl font-black bg-transparent text-white border-b border-white/10 pb-2 focus:outline-none focus:border-purple-500 transition placeholder-white/30"
              placeholder="عنوان صفحه..."
            />
          </div>

          {/* Properties Table (Notion Style Properties) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-white/50 uppercase tracking-wider pb-2 border-b border-white/5">
              <span>مشخصات و متاپیدیا (Properties)</span>
              <span className="text-[10px] text-purple-400 font-normal">قابلیت ویرایش آنی</span>
            </div>

            {renderCustomProperties && renderCustomProperties(formData, handleFieldChange)}
          </div>

          {/* Photos & Image Gallery Section with IndexedDB storage */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white">گالری تصاویر (IndexedDB Blob Gallery)</h3>
              </div>
              <span className="text-xs text-white/40">({formData.images?.length || 0} تصویر)</span>
            </div>

            {/* Unified MediaUpload component */}
            <div className="flex items-center gap-3 flex-wrap">
              <MediaUpload onImageStored={handleImageStored} />
              <div className="flex gap-2 flex-1 min-w-[200px]">
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="یا لینک اینترنتی تصویر..."
                  className="flex-1 px-3 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={handleAddImage}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition"
                >
                  افزودن لینک
                </button>
              </div>
            </div>

            {/* Images Grid */}
            {formData.images && formData.images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="relative group rounded-xl overflow-hidden border border-white/10 h-28 bg-black/40">
                    <StoredImageView src={img} alt="Gallery" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectCover(img)}
                        className={`p-1.5 rounded-lg text-[10px] font-bold shadow transition ${formData.coverUrl === img ? 'bg-emerald-600 text-white' : 'bg-purple-600 hover:bg-purple-500 text-white'}`}
                        title="تنظیم به عنوان کاور اصلی"
                      >
                        {formData.coverUrl === img ? 'کاور اصلی ✓' : 'کاور کن'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(img)}
                        className="p-1.5 rounded-lg bg-rose-600 text-white shadow"
                        title="حذف تصویر"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-dashed border-white/10 text-center text-xs text-white/40">
                هنوز تصویری ذخیره نشده است. از دکمه دوربین یا آپلود برای ذخیره مستقیم فایل در IndexedDB استفاده کنید.
              </div>
            )}
          </div>

          {/* Notion Rich Notes Editor */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white">یادداشت‌ها و نقد شخصی (Notion Page Notes)</h3>
            </div>
            <textarea
              value={formData.notes || ''}
              onChange={(e) => handleFieldChange('notes', e.target.value)}
              rows={5}
              placeholder="نکات، افکار، مشخصات سایز، نقد فیلم یا بخش‌های مهم کتاب را اینجا یادداشت کنید..."
              className="w-full p-4 rounded-2xl bg-black/40 border border-white/10 text-xs text-white focus:outline-none focus:border-purple-500 leading-relaxed resize-y placeholder-white/30"
            />
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-6 bg-black/60 border-t border-white/10 flex items-center justify-between flex-shrink-0">
          <div>
            {onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (confirm('آیا از حذف این مورد اطمینان دارید؟')) {
                    onDelete(formData.id);
                    onClose();
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>حذف مورد</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-bold transition"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 transition flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>ذخیره تغییرات</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
