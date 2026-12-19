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
import { usePathname } from 'next/navigation';
import { COMPANY_INFO } from '@/lib/stackearn-data';
import { fetchPublicBundleOnce } from '@/lib/public-bundle-client';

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
  const pathname = usePathname();
  const [assistantEnabled, setAssistantEnabled] = useState(true);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unconfiguredFallback, setUnconfiguredFallback] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const msgSeqRef = useRef(0);
  const configLoadedRef = useRef(false);

  useEffect(() => {
    if (pathname?.startsWith('/admin') || configLoadedRef.current) return;
    let active = true;
    fetchPublicBundleOnce()
      .then((d) => {
        if (!active || !d?.aiSettings) return;
        configLoadedRef.current = true;
        setAssistantEnabled(d.aiSettings.enabled !== false);
        if (d.aiSettings.welcomeMessage) {
          const welcomeMsg = d.aiSettings.welcomeMessage;
          setMessages((prev) =>
            prev.length === 1 && prev[0].id === 'welcome'
              ? [{ ...prev[0], content: welcomeMsg }]
              : prev
          );
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, messages, loading, errorMsg]);

  if (pathname?.startsWith('/admin') || !assistantEnabled) {
    return null;
  }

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
        if (
          res.status === 503 ||
          res.status === 429 ||
          res.status >= 500 ||
          data.configured === false
        ) {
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
      setUnconfiguredFallback(true);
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
          className="flex max-h-[75vh] w-[min(92vw,390px)] flex-col overflow-hidden rounded-2xl border border-[#DCE7F5] bg-white shadow-[0_24px_60px_rgba(0,32,96,0.2)] sm:h-[510px]"
        >
          {/* Corporate Navy-to-Blue Drawer Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-[#002060] to-[#1274C0] px-4 py-3 text-white">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative h-10 w-10 shrink-0">
                <Image
                  src="/images/stackearn-ai-assistant-avatar.jpg"
                  alt="StackEarn AI Assistant"
                  width={1024}
                  height={1024}
                  referrerPolicy="no-referrer"
                  className="h-10 w-10 rounded-full border-2 border-white object-cover"
                />
                <span
                  aria-hidden="true"
                  className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-[#002060] bg-[#10B981]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 font-display text-sm font-bold text-white">
                  <span className="truncate">StackEarn AI Assistant</span>
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FFB37A]" />
                </div>
                <div className="truncate text-[11px] text-white/85">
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
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-[#F7FAFF] p-4 text-sm"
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
                      ? 'bg-[#1274C0] text-white shadow-xs'
                      : 'border border-[#DCE7F5] bg-white text-[#002060] shadow-xs'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#DCE7F5] bg-white px-3.5 py-2.5 text-xs text-[#4C6285]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1274C0]" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="space-y-2 rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
              >
                <p>{errorMsg}</p>
                {unconfiguredFallback && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href="/contact#quote-section"
                      onClick={() => setOpen(false)}
                      className="rounded border border-[#1274C0]/30 bg-white px-2.5 py-1 font-semibold text-[#1274C0] hover:bg-[#EAF3FE]"
                    >
                      Open Quote Form
                    </Link>
                    <Link
                      href="/hire-me#hire-form"
                      onClick={() => setOpen(false)}
                      className="rounded border border-[#1274C0]/30 bg-white px-2.5 py-1 font-semibold text-[#1274C0] hover:bg-[#EAF3FE]"
                    >
                      Hire StackEarn
                    </Link>
                  </div>
                )}
              </div>
            )}

            {messages.length <= 2 && !loading && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[11px] font-semibold text-[#4C6285]">
                  Suggested questions:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="rounded-lg border border-[#DCE7F5] bg-white px-2.5 py-1.5 text-left text-[11px] font-medium text-[#1274C0] transition-colors hover:border-[#1274C0] hover:bg-[#EAF3FE] hover:text-[#002060]"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact CTA Bar + Input */}
          <div className="space-y-2.5 border-t border-[#DCE7F5] bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#4C6285]">
              <div className="flex items-center gap-3">
                <Link
                  href="/contact#quote-section"
                  onClick={() => setOpen(false)}
                  className="font-semibold text-[#FF6C00] hover:underline"
                >
                  Request A Quote →
                </Link>
                <Link
                  href="/hire-me#hire-form"
                  onClick={() => setOpen(false)}
                  className="font-semibold text-[#002060] hover:text-[#1274C0]"
                >
                  Hire Us
                </Link>
              </div>
              <a
                href={COMPANY_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#16A34A] hover:underline"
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
                className="flex-1 rounded-lg border border-[#D4E2F4] bg-[#F7FAFF] px-3 py-2 text-xs text-[#002060] placeholder:text-[#6E84A3] focus:border-[#1274C0] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1274C0] sm:text-sm"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg btn-orange-primary text-white disabled:cursor-not-allowed disabled:opacity-50"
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
        <div className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-white bg-white shadow-[0_10px_28px_rgba(18,116,192,0.3)] ring-1 ring-[#1274C0]/25 transition-transform duration-150 group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-[#1274C0]">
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
            className="absolute right-0 bottom-0 h-4 w-4 rounded-full border-2 border-white bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.7)]"
          />
        </div>
        <span className="rounded-md border border-[#DCE7F5] bg-white px-2.5 py-0.5 text-xs font-bold tracking-tight text-[#002060] shadow-md">
          AI Assistant
        </span>
      </button>
    </div>
  );
}
