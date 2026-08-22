import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { verifyPin } from '../../lib/pin';
import { sound } from '../../lib/audio';
import { JiyanLogo } from './JiyanLogo';
import { useLanguage } from '../../lib/i18n';

interface LockScreenProps {
  storedPinHash: string;
  onUnlocked: () => void;
  appName?: string;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  storedPinHash,
  onUnlocked,
}) => {
  const { language, t } = useLanguage();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length < 4) {
      sound.playClick();
      const newPin = pin + digit;
      setPin(newPin);
      setError(false);

      if (newPin.length === 4) {
        checkPin(newPin);
      }
    }
  };

  const handleDelete = () => {
    sound.playClick();
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleClear = () => {
    sound.playClick();
    setPin('');
    setError(false);
  };

  const checkPin = async (enteredPin: string) => {
    setLoading(true);
    const isValid = await verifyPin(enteredPin, storedPinHash);
    setLoading(false);

    if (isValid) {
      sound.playSuccess();
      onUnlocked();
    } else {
      setError(true);
      if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
      setTimeout(() => {
        setPin('');
      }, 600);
    }
  };

  return (
    <div
      id="jiyan-lock-screen"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-neutral-950/95 backdrop-blur-2xl p-6 select-none"
    >
      <div className="w-full max-w-sm flex flex-col items-center text-center">
        {/* App Logo & Protection Badge */}
        <div className="relative mb-6">
          <JiyanLogo size="xl" variant="symbol" animated={true} />
          <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-neutral-900 border-2 border-indigo-500 flex items-center justify-center shadow-lg">
            <Lock className="w-4 h-4 text-indigo-400 animate-pulse" />
          </div>
        </div>

        <h1 className="text-2xl font-black tracking-tight text-white mb-1 flex items-center gap-2">
          <span>{t.appName}</span>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            {t.lock_protected}
          </span>
        </h1>
        <p className="text-xs text-neutral-400 mb-8 max-w-xs leading-relaxed">
          {t.lock_desc}
        </p>

        {/* PIN Indicators */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[0, 1, 2, 3].map((index) => {
            const isFilled = pin.length > index;
            return (
              <div
                key={index}
                className={`w-4 h-4 rounded-full transition-all duration-300 ${
                  error
                    ? 'bg-rose-500 scale-110 animate-bounce'
                    : isFilled
                    ? 'bg-indigo-500 scale-125 shadow-lg shadow-indigo-500/50'
                    : 'bg-neutral-800 border border-neutral-700'
                }`}
              />
            );
          })}
        </div>

        {error && (
          <p className="text-xs font-bold text-rose-400 mb-4 animate-shake">
            {t.lock_wrongPin}
          </p>
        )}

        {/* Numeric Keypad */}
        <div className="grid grid-cols-3 gap-4 w-full max-w-[280px]">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              disabled={loading}
              className="h-14 rounded-2xl bg-neutral-900/80 hover:bg-neutral-800 active:bg-indigo-600/30 text-white font-mono text-xl font-bold border border-neutral-800 transition shadow-sm active:scale-95 flex items-center justify-center"
            >
              {language === 'en' ? digit : ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'][+digit]}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClear}
            className="h-14 rounded-2xl bg-transparent hover:bg-neutral-900/50 text-neutral-400 text-xs font-bold transition flex items-center justify-center"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            disabled={loading}
            className="h-14 rounded-2xl bg-neutral-900/80 hover:bg-neutral-800 active:bg-indigo-600/30 text-white font-mono text-xl font-bold border border-neutral-800 transition shadow-sm active:scale-95 flex items-center justify-center"
          >
            {language === 'en' ? '0' : '۰'}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="h-14 rounded-2xl bg-transparent hover:bg-neutral-900/50 text-neutral-400 text-xs font-bold transition flex items-center justify-center"
          >
            {t.delete}
          </button>
        </div>
      </div>
    </div>
  );
};
