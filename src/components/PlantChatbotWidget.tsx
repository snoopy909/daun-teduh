'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Leaf, MessageCircleHeart, Send, Sparkles, X } from 'lucide-react';
import type { ChatMessage } from '@/types';

interface PlantChatbotWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
}

const QUICK_PROMPTS = [
  'Rekomendasi tanaman untuk kamar ber-AC',
  'Kenapa daun tanaman saya menguning?',
  'Tanaman yang jarang disiram',
  'Tanaman yang aman untuk kucing/anjing',
];

const INITIAL_WELCOME: ChatMessage = {
  id: 'welcome-msg',
  role: 'assistant',
  content:
    'Halo! Saya **Asisten Tanaman Daun Teduh** 🌿\nTanyakan apa saja—mulai dari rekomendasi tanaman untuk kamar ber-AC, pilihan ramah kucing/anjing, hingga solusi daun menguning.',
  timestamp: new Date().toISOString(),
};

function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-forest">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedBotMessage({ content }: { content: string }) {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = (keyPrefix: string) => {
    if (bulletBuffer.length === 0) return;
    blocks.push(
      <ul key={`ul-${keyPrefix}`} className="my-1.5 space-y-1.5 pl-1">
        {bulletBuffer.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta" />
            <span className="leading-relaxed">{renderInlineBold(item)}</span>
          </li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushBullets(`empty-${index}`);
      return;
    }

    if (line.startsWith('- ') || line.startsWith('• ') || line.startsWith('* ')) {
      bulletBuffer.push(line.slice(2).trim());
    } else {
      flushBullets(`text-${index}`);
      blocks.push(
        <p key={`p-${index}`} className="mb-1.5 leading-relaxed last:mb-0">
          {renderInlineBold(line)}
        </p>
      );
    }
  });

  flushBullets('end');
  return <div className="text-xs sm:text-[13px]">{blocks}</div>;
}

export default function PlantChatbotWidget({
  isOpen,
  onToggle,
  pendingPrompt,
  onConsumePendingPrompt,
}: PlantChatbotWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_WELCOME]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const scrollAnchorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome-msg')
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          sessionId: sessionId || undefined,
          history: historyPayload,
        }),
      });

      const data = await response.json();
      if (data.sessionId && !sessionId) {
        setSessionId(data.sessionId);
      }

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        content:
          data.reply ||
          'Maaf, saya belum bisa memproses pesanmu saat ini. Coba tanyakan kembali ya 🌿',
        timestamp: new Date().toISOString(),
        usedFallback: Boolean(data.usedFallback),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            'Koneksi sedang kurang stabil. Silakan kirim ulang pertanyaanmu sebentar lagi ya 🌿',
          timestamp: new Date().toISOString(),
          usedFallback: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      const promptToSend = pendingPrompt;
      onConsumePendingPrompt();
      void sendMessage(promptToSend);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingPrompt]);

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            key="chatbot-window"
            initial={{ opacity: 0, scale: 0.85, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 20 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            aria-label="Asisten Tanaman AI Daun Teduh"
            className="mb-3.5 flex h-[540px] max-h-[80vh] w-[calc(100vw-2.5rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border border-forest/15 bg-cream shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-forest px-5 py-4 text-cream">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream/15 text-cream">
                  <Leaf className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-serif text-base font-semibold leading-tight">
                    Asisten Tanaman AI
                  </h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-sage-light">
                    <Sparkles className="h-3 w-3 text-terracotta-light" />
                    Kurator Botani • Daun Teduh
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Tutup jendela chatbot"
                className="flex h-8 w-8 items-center justify-center rounded-full text-cream/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-sm ${
                        isUser
                          ? 'rounded-br-sm bg-forest text-xs text-cream sm:text-[13px]'
                          : 'rounded-bl-sm border border-forest/10 bg-white text-charcoal'
                      }`}
                    >
                      {isUser ? (
                        <p className="leading-relaxed">{msg.content}</p>
                      ) : (
                        <FormattedBotMessage content={msg.content} />
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {/* Typing Indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-forest/10 bg-white px-4 py-3 shadow-sm">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{
                          duration: 0.7,
                          repeat: Infinity,
                          delay: dot * 0.15,
                        }}
                        className="h-2 w-2 rounded-full bg-sage"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div ref={scrollAnchorRef} />
            </div>

            {/* Quick Prompts */}
            <div className="border-t border-forest/10 bg-cream-50 px-4 py-2.5">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-sage">
                Pertanyaan Populer
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isLoading}
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-full border border-forest/15 bg-white px-3 py-1 text-[11px] font-medium text-forest transition-colors hover:border-forest hover:bg-sage-soft disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-center gap-2 border-t border-forest/10 bg-white px-3.5 py-3"
            >
              <input
                id="chatbot-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Tanya rekomendasi atau perawatan..."
                disabled={isLoading}
                className="flex-1 rounded-full bg-cream px-4 py-2 text-xs text-charcoal placeholder:text-charcoal-subtle focus:outline-none focus:ring-2 focus:ring-sage-light sm:text-sm"
              />
              <button
                id="chatbot-send-btn"
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Kirim pesan"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-terracotta text-white transition-all hover:bg-terracotta-hover disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button with Gentle Pulse */}
      <div className="relative">
        {!isOpen && (
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.24, 1], opacity: [0.55, 0, 0.55] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute inset-0 rounded-full bg-terracotta"
          />
        )}
        <motion.button
          id="chatbot-toggle-btn"
          type="button"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onToggle(!isOpen)}
          aria-label={isOpen ? 'Tutup Asisten Tanaman' : 'Buka Asisten Tanaman AI'}
          className="relative flex items-center gap-2.5 rounded-full bg-forest px-5 py-3.5 text-sm font-semibold text-cream shadow-botanical-lg transition-colors hover:bg-forest-700"
        >
          {isOpen ? (
            <>
              <X className="h-5 w-5" />
              <span className="hidden sm:inline">Tutup Chat</span>
            </>
          ) : (
            <>
              <MessageCircleHeart className="h-5 w-5 text-terracotta-light" />
              <span className="hidden sm:inline">Asisten Tanaman</span>
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
