import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  User,
  Zap,
  Flame,
  Brain,
  RotateCcw,
  Compass,
  Coins,
} from 'lucide-react';
import { sound } from '../../lib/audio';
import { NovaMessage } from '../../types';

interface NovaPageProps {
  onAddXp: (amount: number, title: string, type: string) => void;
}

export const NovaPage: React.FC<NovaPageProps> = ({ onAddXp }) => {
  const [messages, setMessages] = useState<NovaMessage[]>([
    {
      id: 'm_welcome',
      role: 'assistant',
      content:
        'سلام و درود! من **نوا (Nova)** هستم، همیار هوش مصنوعی و کوچ اختصاصی شما در پلتفرم جامع **ژیان**.\n\nدر چه زمینه‌ای مایلید با هم گفتگو و برنامه‌ریزی کنیم؟ (توسعه فردی، تعادل مالی، روتین خواب و انرژی، ورزش یا بهره‌وری)',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activePersona, setActivePersona] = useState('life_coach');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const quickPrompts = [
    'یک برنامه روزانه پربازده بر اساس اهداف امروز من پیشنهاد بده.',
    'چطور پس‌انداز و سرمایه‌گذاری ماهانه‌ام را ۳۰٪ افزایش دهم؟',
    'یک روتین علمی برای ترشح ملاتونین و خواب عمیق بنویس.',
    'یک چالش ۳۰ روزه برای افزایش نظم و حذف عادات مخرب طراحی کن.',
  ];

  const personas = [
    { id: 'life_coach', label: 'مربی جامع رشد', icon: Sparkles },
    { id: 'finance', label: 'مشاور خزانه‌داری و بودجه', icon: Coins },
    { id: 'habits', label: 'متخصص عادات و خواب', icon: Brain },
  ];

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || loading) return;

    sound.playClick();

    const userMsg: NovaMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/nova/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          context: { persona: activePersona },
        }),
      });

      const data = await res.json();
      const assistantText = data.text || 'پاسخی از سمت هوش مصنوعی دریافت نشد.';

      const assistantMsg: NovaMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: assistantText,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      sound.playSuccess();
      onAddXp(20, 'گفتگو و همفکری با هوش مصنوعی نوا', 'nova');
    } catch {
      const fallbackMsg: NovaMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content:
          'پاسخ هوشمند آفلاین: برای رسیدن به اهداف پایدار، حفظ پیوستگی در ثبت عادات و خزانه‌داری روزانه بالاترین بازدهی را دارد.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="jiyan-nova-page" className="space-y-4 animate-fade-in pb-16 max-w-4xl mx-auto flex flex-col h-[calc(100vh-8.5rem)]">
      {/* Top Controls */}
      <div className="p-4 md:p-5 rounded-3xl glass-panel card-gradient border border-white/10 flex flex-wrap items-center justify-between gap-3 glow-effect-subtle shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm md:text-base font-bold text-white">دستیار هوشمند ژیان (Nova AI)</h2>
            <p className="text-[11px] text-white/40">قدرت‌گرفته از مدل چندوجهی هوش مصنوعی ژیان</p>
          </div>
        </div>

        {/* Persona Switcher */}
        <div className="flex gap-1.5 p-1 rounded-2xl bg-black/40 border border-white/5">
          {personas.map((p) => {
            const Icon = p.icon;
            const isActive = activePersona === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePersona(p.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-indigo-500 text-white glow-effect-subtle'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 rounded-3xl glass-panel card-gradient border border-white/10 space-y-4">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3.5 ${
              m.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                m.role === 'user'
                  ? 'bg-indigo-500 text-white glow-effect-subtle'
                  : 'bg-white/5 border border-white/10 text-indigo-400'
              }`}
            >
              {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`p-4 md:p-5 rounded-2xl max-w-[85%] sm:max-w-[75%] text-xs md:text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-indigo-500 text-white glow-effect-subtle font-medium'
                  : 'bg-white/5 border border-white/5 text-white/90 whitespace-pre-line shadow-sm'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-white/5 border border-white/10 text-indigo-400 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-xs text-white/50 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span>نوا در حال تفکر و پردازش پاسخ است...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="flex gap-2 overflow-x-auto pb-1 shrink-0 no-scrollbar">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleSend(qp)}
            className="px-3.5 py-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/15 text-[11px] text-white/60 hover:text-white whitespace-nowrap transition"
          >
            {qp}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 p-2 rounded-3xl glass-panel card-gradient border border-white/10 shadow-2xl shrink-0"
      >
        <input
          type="text"
          placeholder="از نوا بپرسید (مثلاً: چطور برای هفته آینده برنامه‌ریزی کنم؟)..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          className="flex-1 px-4 py-2.5 bg-transparent text-xs md:text-sm text-white placeholder-white/30 focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-3.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-30 text-white transition active:scale-95 glow-effect-subtle"
        >
          <Send className="w-4 h-4 rotate-180" />
        </button>
      </form>
    </div>
  );
};

