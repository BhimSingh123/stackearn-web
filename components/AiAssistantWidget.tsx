'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Loader2,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { COMPANY_INFO } from '@/lib/stackearn-data';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! Welcome to StackEarn IT Solutions. I'm here to help you explore our services, projects and development solutions. What would you like to know?",
};

const SUGGESTED_QUESTIONS = [
  'What services does StackEarn provide?',
  'Show me your mobile app projects.',
  'I need an e-commerce website.',
  'Can you develop a custom CRM?',
  'How can I hire StackEarn?',
  'How do I request a project quotation?',
];

export default function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unconfiguredFallback, setUnconfiguredFallback] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const msgSeqRef = useRef(0);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, messages, loading, errorMsg]);

  const clearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    setErrorMsg(null);
    setUnconfiguredFallback(false);
    setInput('');
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    setUnconfiguredFallback(false);
    msgSeqRef.current += 1;
    const userMsg: ChatMessage = {
      id: `u-${msgSeqRef.current}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        error?: string;
        configured?: boolean;
      };

      if (!res.ok || !data.reply) {
        if (res.status === 503 || data.configured === false) {
          setUnconfiguredFallback(true);
        }
        setErrorMsg(
          data.error ??
            'Unable to reach StackEarn AI Assistant right now. Please contact sales@stackearn.com.'
        );
        return;
      }

      msgSeqRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${msgSeqRef.current}`,
          role: 'assistant',
          content: data.reply!,
        },
      ]);
    } catch {
      setErrorMsg(
        'Network error reaching StackEarn AI Assistant. Please try again or reach sales@stackearn.com.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      {open && (
        <section
          aria-label="StackEarn AI Assistant"
          className="glass-card-elevated flex max-h-[75vh] w-[min(92vw,390px)] flex-col overflow-hidden rounded-2xl border border-[#1B2B43] bg-[#0B1428]/95 shadow-[0_24px_60px_rgba(2,6,18,0.85)] sm:h-[510px]"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-[#1B2B43] bg-[#080E20] px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative h-10 w-10 shrink-0">
                <Image
                  src="/images/stackearn-ai-assistant-avatar.jpg"
                  alt="StackEarn AI Assistant"
                  width={1024}
                  height={1024}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border border-white/80 object-cover"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#080E20] bg-[#10B981]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-white">
                  <span className="truncate">StackEarn AI Assistant</span>
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#00C8F0]" />
                </div>
                <div className="truncate text-[11px] text-[#00C8F0]">
                  English · Hindi · Hinglish Support
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={clearChat}
                aria-label="Clear chat conversation"
                title="Clear chat"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] bg-[#0B1428] text-[#AAB8CC] transition-colors hover:border-[#00C8F0] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1B2B43] bg-[#0B1428] text-[#AAB8CC] transition-colors hover:border-[#00C8F0] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto p-4 text-sm"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap sm:text-sm ${
                    msg.role === 'user'
                      ? 'bg-[#0866D5] text-white'
                      : 'border border-[#1B2B43] bg-[#050816]/90 text-[#CBD5E1]'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#1B2B43] bg-[#050816]/90 px-3.5 py-2.5 text-xs text-[#AAB8CC]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#00C8F0]" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="space-y-2 rounded-lg border border-red-500/40 bg-red-950/45 px-3.5 py-2.5 text-xs text-red-200"
              >
                <p>{errorMsg}</p>
                {unconfiguredFallback && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href="/contact#quote-section"
                      onClick={() => setOpen(false)}
                      className="rounded border border-[#00C8F0]/50 bg-[#050816] px-2.5 py-1 font-semibold text-[#00C8F0] hover:text-white"
                    >
                      Open Quote Form
                    </Link>
                    <Link
                      href="/hire-me#hire-form"
                      onClick={() => setOpen(false)}
                      className="rounded border border-[#00C8F0]/50 bg-[#050816] px-2.5 py-1 font-semibold text-[#00C8F0] hover:text-white"
                    >
                      Hire StackEarn
                    </Link>
                  </div>
                )}
              </div>
            )}

            {messages.length <= 2 && !loading && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[11px] font-semibold text-[#AAB8CC]">
                  Suggested questions:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="rounded-lg border border-[#1B2B43] bg-[#080E20] px-2.5 py-1.5 text-left text-[11px] font-medium text-[#00C8F0] transition-colors hover:border-[#00C8F0] hover:text-white"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact CTA Bar + Input */}
          <div className="space-y-2.5 border-t border-[#1B2B43] bg-[#080E20] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#AAB8CC]">
              <div className="flex items-center gap-3">
                <Link
                  href="/contact#quote-section"
                  onClick={() => setOpen(false)}
                  className="font-semibold text-[#00C8F0] hover:text-white"
                >
                  Request A Quote →
                </Link>
                <Link
                  href="/hire-me#hire-form"
                  onClick={() => setOpen(false)}
                  className="font-semibold text-white/90 hover:text-[#00C8F0]"
                >
                  Hire Us
                </Link>
              </div>
              <a
                href={COMPANY_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#25D366] hover:underline"
              >
                <MessageCircle className="h-3 w-3" />
                <span>WhatsApp</span>
              </a>
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <label htmlFor="ai-assistant-input" className="sr-only">
                Ask StackEarn AI Assistant
              </label>
              <input
                id="ai-assistant-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask in English, Hindi, or Hinglish..."
                disabled={loading}
                className="flex-1 rounded-lg border border-[#1B2B43] bg-[#050816] px-3 py-2 text-xs text-white placeholder:text-[#AAB8CC]/60 focus:border-[#00C8F0] focus:outline-none focus:ring-1 focus:ring-[#00C8F0] sm:text-sm"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg btn-glow-primary text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </section>
      )}

      {/* Floating Circular Avatar Launcher */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close AI Assistant' : 'Open StackEarn AI Assistant'}
        className="group flex flex-col items-center gap-1 focus-visible:outline-none"
      >
        <div className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-white bg-[#0B1428] shadow-[0_10px_30px_rgba(0,200,240,0.38)] transition-transform duration-150 group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-[#00C8F0]">
          <Image
            src="/images/stackearn-ai-assistant-avatar.jpg"
            alt="StackEarn AI Assistant"
            width={1024}
            height={1024}
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute right-0 bottom-0 h-4 w-4 rounded-full border-2 border-[#050816] bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.8)]"
          />
        </div>
        <span className="rounded-md bg-[#050816]/85 px-2 py-0.5 text-xs font-bold tracking-tight text-white shadow-sm backdrop-blur-sm">
          AI Assistant
        </span>
      </button>
    </div>
  );
}
