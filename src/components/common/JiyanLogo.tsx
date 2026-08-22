import React, { useState } from 'react';
import abstractLogoImg from '../../assets/images/jiyan_abstract_logo_1787379661482.jpg';
import vitalitySymbolImg from '../../assets/images/jiyan_vitality_symbol_1787379676322.jpg';
import { Sparkles, Info, X, Download } from 'lucide-react';

export interface JiyanLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | number;
  variant?: 'icon' | 'full' | 'compact' | 'symbol' | 'abstract-ai';
  showSubtitle?: boolean;
  animated?: boolean;
  className?: string;
  clickable?: boolean;
}

/**
 * Jiyan Signature Abstract & Minimalist Logo (نشان مینیمال و انتزاعی ژیـان)
 * 
 * Design Concepts:
 * 1. Cycle of Life & Balance (چرخه زندگی و تعادل): حلقه‌ی بی‌نهایت موبیوس بیانگر جریان پیوسته رشد، تمرکز و ریکاوری.
 * 2. Organic Meets Geometric (تلفیق فرم‌های ارگانیک و هندسی): انحنای طبیعی جوانه و گیاه با دقت خطوط هندسی مقدس.
 * 3. Jiyan Purple Brand Accent (پالت بنفش اختصاصی): طیف فراطبیعی بنفش سلطنتی، ویولت، ایندیگو و فیروزه‌ای.
 * 4. Sacred Triad (سه گانه نورانی ژ): نماد خرد (Wisdom)، تندرستی (Vitality)، و ثروت/انضباط (Wealth).
 */
export const JiyanLogo: React.FC<JiyanLogoProps> = ({
  size = 'md',
  variant = 'full',
  showSubtitle = true,
  animated = true,
  className = '',
  clickable = true,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [activeImageTab, setActiveImageTab] = useState<'abstract' | 'vitality'>('abstract');

  // Dimension mapping
  const getDimension = () => {
    if (typeof size === 'number') return size;
    switch (size) {
      case 'xs':
        return 24;
      case 'sm':
        return 32;
      case 'md':
        return 42;
      case 'lg':
        return 56;
      case 'xl':
        return 80;
      case '2xl':
        return 120;
      default:
        return 42;
    }
  };

  const dim = getDimension();
  const idPrefix = React.useId().replace(/:/g, '');

  const EmblemSVG = (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none flex-shrink-0 ${animated ? 'hover:scale-105 transition-transform duration-500' : ''}`}
    >
      <defs>
        {/* Soft Ambient Glow Filter */}
        <filter id={`glow-${idPrefix}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>

        {/* Jiyan Signature Royal Purple Gradient */}
        <linearGradient id={`primaryGrad-${idPrefix}`} x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#818CF8" />
          <stop offset="35%" stopColor="#A855F7" />
          <stop offset="70%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>

        {/* Life Sprout & Bloom Gradient */}
        <linearGradient id={`sproutGrad-${idPrefix}`} x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C084FC" />
          <stop offset="50%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#34D399" />
        </linearGradient>

        {/* Sun & Gold Life Shimmer */}
        <linearGradient id={`sunGrad-${idPrefix}`} x1="30" y1="20" x2="70" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="60%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>

        {/* Background Obsidian Shield */}
        <linearGradient id={`bgShield-${idPrefix}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E1B4B" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#090514" stopOpacity="0.95" />
        </linearGradient>

        {/* Border Ring Gradient */}
        <linearGradient id={`borderGrad-${idPrefix}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A855F7" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#6366F1" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.8" />
        </linearGradient>
      </defs>

      {/* 1. Geometric Outer Harmony Ring / Shield */}
      <path
        d="M50 8C70 8 88 18 92 35C96 52 89 72 75 84C61 96 39 96 25 84C11 72 4 52 8 35C12 18 30 8 50 8Z"
        fill={`url(#bgShield-${idPrefix})`}
        stroke={`url(#borderGrad-${idPrefix})`}
        strokeWidth="2.2"
      />

      {/* 2. Abstract Geometric Orbit of Life Cycle */}
      <circle
        cx="50"
        cy="52"
        r="34"
        stroke={`url(#primaryGrad-${idPrefix})`}
        strokeWidth="1.2"
        strokeDasharray="4 4"
        opacity="0.5"
      />

      {/* 3. The Mobius Infinity & Organic Life Curve (تلفیق فرم موبیوس و جوانه حیات) */}
      <path
        d="M32 40C32 30 45 25 56 30C67 35 70 50 58 62C47 73 30 73 24 64C18 55 24 46 32 46C42 46 48 54 54 58C60 62 68 62 74 54C78 48 76 38 70 34"
        stroke={`url(#primaryGrad-${idPrefix})`}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 4. Organic Vitality Leaf Petal inside the loop */}
      <path
        d="M50 42C55 34 66 32 72 37C74 46 67 55 58 57C54 53 51 47 50 42Z"
        fill={`url(#sproutGrad-${idPrefix})`}
        opacity="0.9"
      />

      {/* 5. Center Vitality Singularity Core */}
      <circle
        cx="50"
        cy="50"
        r="4"
        fill={`url(#sunGrad-${idPrefix})`}
        filter={`url(#glow-${idPrefix})`}
      />

      {/* 6. Sacred Triad Constellation (نقطه‌های سه گانه نورانی حرف «ژ») */}
      <g filter={`url(#glow-${idPrefix})`}>
        {/* Top Apex Node */}
        <circle cx="50" cy="18" r="3.2" fill="#FDE047" />
        <circle cx="50" cy="18" r="1.5" fill="#FFFFFF" />

        {/* Left Harmonic Node */}
        <circle cx="38" cy="23" r="2.8" fill="#C084FC" />
        <circle cx="38" cy="23" r="1.2" fill="#FFFFFF" />

        {/* Right Radiant Node */}
        <circle cx="62" cy="23" r="2.8" fill="#22D3EE" />
        <circle cx="62" cy="23" r="1.2" fill="#FFFFFF" />
      </g>
    </svg>
  );

  const renderVisual = () => {
    if (variant === 'abstract-ai') {
      return (
        <div
          style={{ width: dim, height: dim }}
          className="relative rounded-2xl overflow-hidden border border-purple-500/30 p-0.5 shadow-lg shadow-purple-950/40 bg-purple-950/20 group"
        >
          <img
            src={abstractLogoImg}
            alt="Jiyan Abstract AI Logo"
            className="w-full h-full object-cover rounded-xl transition duration-500 group-hover:scale-110"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-600/20 to-transparent pointer-events-none" />
        </div>
      );
    }
    return EmblemSVG;
  };

  const handleOpenModal = (e: React.MouseEvent) => {
    if (clickable) {
      e.stopPropagation();
      setShowModal(true);
    }
  };

  return (
    <>
      {variant === 'icon' || variant === 'symbol' ? (
        <div
          onClick={handleOpenModal}
          className={`relative inline-flex items-center justify-center ${clickable ? 'cursor-pointer hover:opacity-90' : ''} ${className}`}
          title="نشان هویت و چرخه زندگی ژیان (کلیک برای مشاهده فلسفه طراحی)"
        >
          {renderVisual()}
        </div>
      ) : (
        <div
          onClick={handleOpenModal}
          className={`flex items-center gap-3 select-none ${clickable ? 'cursor-pointer group' : ''} ${className}`}
          title="نشان هویت و چرخه زندگی ژیان (کلیک برای مشاهده فلسفه طراحی)"
        >
          {/* Emblem with ambient purple glow wrapper */}
          <div className="relative flex-shrink-0">
            <div className="absolute -inset-1.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-400 rounded-3xl opacity-35 group-hover:opacity-75 blur-md transition duration-500" />
            <div className="relative flex items-center justify-center">{renderVisual()}</div>
          </div>

          {/* Brand Typography */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center gap-2">
              <span className="text-xl md:text-2xl font-black text-white tracking-tight font-sans bg-gradient-to-r from-white via-white to-purple-200 bg-clip-text text-transparent">
                ژیـان
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-purple-600/20 via-indigo-500/20 to-cyan-500/20 text-purple-300 border border-purple-500/30 tracking-wider">
                JIYAN
              </span>
            </div>
            {showSubtitle && (
              <p className="text-[11px] text-white/50 font-medium flex items-center gap-1 mt-0.5">
                <span>ئیکۆسیستەمی ژیان</span>
                <span className="w-1 h-1 rounded-full bg-purple-400 inline-block" />
                <span className="text-white/40">اکوسیستم تعادل و رشد</span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Brand Identity & AI Logo Explorer Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md animate-fade-in overscroll-none"
          onClick={() => setShowModal(false)}
        >
          <div
            className="w-full max-w-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-3xl p-5 sm:p-6 shadow-2xl text-[var(--text-primary)] relative overflow-hidden max-h-[82vh] overflow-y-auto my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Ambient Background Aura */}
            <div className="absolute -top-32 -right-32 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10 relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">هویت بصری و نشان انتزاعی «ژیـان»</h3>
                  <p className="text-xs text-purple-300/70">Jiyan Abstract Brand Identity & Life Ecosystem</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/70 hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Image Preview & Selector */}
            <div className="my-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10">
              {/* Left Column: Active Image Preview */}
              <div className="md:col-span-6 flex flex-col items-center">
                <div className="relative w-56 h-56 rounded-3xl overflow-hidden border-2 border-purple-500/40 p-1 bg-purple-950/30 shadow-2xl shadow-purple-600/30 group">
                  <img
                    src={activeImageTab === 'abstract' ? abstractLogoImg : vitalitySymbolImg}
                    alt="Jiyan Abstract AI Logo"
                    className="w-full h-full object-cover rounded-2xl transition duration-700 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex items-end justify-center p-3">
                    <span className="text-[11px] font-bold text-purple-200">طراحی‌شده با هوش مصنوعی</span>
                  </div>
                </div>

                {/* Tab switcher */}
                <div className="flex items-center gap-2 mt-4 p-1 rounded-2xl bg-black/40 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setActiveImageTab('abstract')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeImageTab === 'abstract'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/40'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    لوگوی انتزاعی اکوسیستم
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImageTab('vitality')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeImageTab === 'vitality'
                        ? 'bg-purple-600 text-white shadow-md shadow-purple-600/40'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    نشان موبیوس حیات
                  </button>
                </div>
              </div>

              {/* Right Column: Design Philosophy */}
              <div className="md:col-span-6 space-y-3.5 text-xs text-white/80">
                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <div className="flex items-center gap-2 text-purple-300 font-bold text-sm">
                    <span className="w-2 h-2 rounded-full bg-purple-400" />
                    <span>فلسفه چرخه زندگی و تعادل (Life Cycle)</span>
                  </div>
                  <p className="text-white/70 leading-relaxed text-[11px]">
                    الهام از حلقه موبیوس و بی‌نهایت، نشان‌دهنده جریان مستمر و بی‌پایان رشد فردی، خواب، تمرکز و انضباط مالی در یک اکوسیستم واحد.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
                    <span className="w-2 h-2 rounded-full bg-indigo-400" />
                    <span>تلفیق فرم‌های ارگانیک و هندسی</span>
                  </div>
                  <p className="text-white/70 leading-relaxed text-[11px]">
                    پیوند برگ و جوانه سبز حیات (شینایی و ژیانەوە) با مدارهای هندسی دقیق و صورت فلکی ۳ نقطه نورانی حرف «ژ».
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                  <div className="flex items-center gap-2 text-pink-300 font-bold text-sm">
                    <span className="w-2 h-2 rounded-full bg-pink-400" />
                    <span>پالت رنگی بنفش برند (Jiyan Purple Accent)</span>
                  </div>
                  <p className="text-white/70 leading-relaxed text-[11px]">
                    رنگ بنفش سلطنتی و نئون اولتراویولت، تداعی‌کننده بینش عمیق، هوش مصنوعی آینده‌نگر و تمرکز ذهن بر اهداف پایدار.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 relative z-10">
              <div className="flex items-center gap-2 text-[11px] text-white/50">
                <Info className="w-4 h-4 text-purple-400" />
                <span>طراحی شده با الهام از فرهنگ کردی، هوش مصنوعی و طراحی مدرن</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <a
                  href={activeImageTab === 'abstract' ? abstractLogoImg : vitalitySymbolImg}
                  download="jiyan-brand-logo.jpg"
                  className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition"
                >
                  <Download className="w-4 h-4" />
                  <span>دانلود تصویر باکیفیت</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
