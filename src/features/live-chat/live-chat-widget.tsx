'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';

import { Honeypot } from '@/features/forms/ui';
import { Turnstile, turnstileEnabled } from '@/features/contact/turnstile';
import {
  readChatAction,
  sendChatAction,
  startChatAction,
  type ChatMessage,
} from './live-chat.action';

/** This browser's chat (id + secret token) — lets the visitor continue across pages. */
const STORAGE_KEY = 'tp-live-chat';
const POLL_OPEN_MS = 5_000;
const POLL_CLOSED_MS = 30_000;

interface ChatRef {
  chatId: string;
  token: string;
}

function readRef(): ChatRef | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (raw && typeof raw === 'object' && 'chatId' in raw && 'token' in raw) {
      const { chatId, token } = raw as ChatRef;
      if (typeof chatId === 'string' && typeof token === 'string') return { chatId, token };
    }
  } catch {
    // storage blocked — the chat simply isn't remembered
  }
  return null;
}

function writeRef(ref: ChatRef | null) {
  try {
    if (ref) localStorage.setItem(STORAGE_KEY, JSON.stringify(ref));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage blocked
  }
}

function mergeMessages(current: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const seen = new Set(current.map((m) => m.id));
  const added = incoming.filter((m) => !seen.has(m.id));
  return added.length ? [...current, ...added] : current;
}

export function LiveChatWidget() {
  const t = useTranslations('LiveChat');
  const locale = useLocale();
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [ref, setRef] = useState<ChatRef | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [unread, setUnread] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [honeypot, setHoneypot] = useState('');
  const [startedAt] = useState(() => Date.now());
  const [turnstileToken, setTurnstileToken] = useState('');
  const [tokenKey, setTokenKey] = useState(0);
  const [draft, setDraft] = useState('');

  const listRef = useRef<HTMLDivElement>(null);
  const lastSeenCount = useRef(0);

  useEffect(() => {
    setRef(readRef());
  }, []);

  const lastAt = messages.length ? messages[messages.length - 1].createdAt : undefined;

  const poll = useCallback(async () => {
    if (!ref) return;
    const res = await readChatAction(ref.chatId, ref.token, lastAt);
    if (!res.ok) {
      // The chat is gone (or the token no longer matches) — start fresh next time.
      if (res.error === 'notFound') {
        writeRef(null);
        setRef(null);
        setMessages([]);
      }
      return;
    }
    if (res.data.messages.length) setMessages((cur) => mergeMessages(cur, res.data.messages));
  }, [ref, lastAt]);

  useEffect(() => {
    if (!ref) return;
    void poll();
    const id = window.setInterval(() => void poll(), open ? POLL_OPEN_MS : POLL_CLOSED_MS);
    return () => window.clearInterval(id);
  }, [ref, open, poll]);

  // A new agent reply while the panel is closed shows the dot on the button.
  useEffect(() => {
    if (open) {
      lastSeenCount.current = messages.length;
      setUnread(false);
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
      return;
    }
    const fresh = messages.slice(lastSeenCount.current);
    if (fresh.some((m) => m.author === 'agent')) setUnread(true);
  }, [messages, open]);

  // Same rule as the WhatsApp bubble: never over the signed-in portal.
  if (pathname && pathname.includes('/portal')) return null;

  const errorText = (code: string) => {
    if (code === 'invalid') return t('errorInvalid');
    if (code === 'unreachable' || code === 'generic' || code === 'notFound') return t('errorGeneric');
    if (code === 'rateLimited') return t('errorRateLimited');
    return code;
  };

  const start = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (turnstileEnabled && !turnstileToken) {
      setError(t('errorVerify'));
      return;
    }
    setBusy(true);
    const res = await startChatAction({
      input: form,
      turnstileToken,
      locale,
      sourcePage: pathname ?? '',
      website: honeypot,
      startedAt,
    });
    setBusy(false);
    setTokenKey((k) => k + 1);
    if (!res.ok) {
      setError(errorText(res.error));
      return;
    }
    if (!res.data) return;
    const next = { chatId: res.data.chatId, token: res.data.token };
    writeRef(next);
    setRef(next);
    setMessages(res.data.messages);
    setForm({ name: '', email: '', message: '' });
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !ref) return;
    setError('');
    setDraft('');
    setBusy(true);
    const res = await sendChatAction(ref.chatId, ref.token, text);
    setBusy(false);
    if (!res.ok) {
      setDraft(text);
      setError(errorText(res.error));
      return;
    }
    await poll();
  };

  const inputClass =
    'w-full bg-surface-2 border border-line p-2.5 rounded-lg text-fg text-sm placeholder:text-fg-subtle focus:outline-none focus:border-brand';

  return (
    <div className="fixed bottom-6 end-5 z-50">
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t('open')}
          className="relative bg-[#ef4444] hover:bg-red-500 text-white p-4 rounded-full shadow-[0_0_20px_rgba(232,25,44,0.4)] transition-all"
        >
          <MessageSquare className="w-6 h-6" />
          {unread && (
            <span className="absolute top-0.5 end-0.5 size-3 rounded-full bg-emerald-400 ring-2 ring-[#ef4444]" />
          )}
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label={t('title')}
          className="bg-surface text-fg border border-line w-[22rem] max-w-[calc(100vw-2.5rem)] h-[30rem] max-h-[calc(100vh-6rem)] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="bg-surface-2 border-b border-line p-4 flex justify-between items-center">
            <div>
              <h3 className="text-fg font-bold text-sm tracking-wide">{t('title')}</h3>
              <p className="text-[11px] text-fg-muted">{t('subtitle')}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t('close')}
              className="text-fg-muted hover:text-fg"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div ref={listRef} className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {!ref ? (
              <form onSubmit={start} className="space-y-3 relative">
                <p className="text-xs text-fg-muted leading-relaxed">{t('intro')}</p>
                <input
                  required
                  minLength={2}
                  maxLength={120}
                  type="text"
                  placeholder={t('name')}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass}
                />
                <input
                  required
                  maxLength={160}
                  type="email"
                  placeholder={t('email')}
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className={inputClass}
                />
                <textarea
                  required
                  maxLength={2000}
                  rows={3}
                  placeholder={t('message')}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className={`${inputClass} resize-none`}
                />
                <Honeypot value={honeypot} onChange={setHoneypot} />
                <Turnstile action="live-chat" onToken={setTurnstileToken} resetKey={tokenKey} />
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full bg-[#ef4444] hover:bg-red-500 disabled:opacity-60 text-white p-2.5 rounded-lg text-sm font-bold uppercase tracking-wider"
                >
                  {busy ? t('starting') : t('start')}
                </button>
                <p className="text-[10px] text-fg-subtle leading-relaxed">{t('privacy')}</p>
              </form>
            ) : (
              <>
                {messages.map((m) => (
                  <div key={m.id} className={`flex ${m.author === 'agent' ? 'justify-start' : 'justify-end'}`}>
                    <div
                      className={`px-3 py-2 rounded-xl max-w-[85%] text-sm whitespace-pre-wrap break-words ${
                        m.author === 'agent' ? 'bg-surface-2 text-fg' : 'bg-brand text-white'
                      }`}
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
                {!messages.some((m) => m.author === 'agent') && (
                  <p className="text-xs text-fg-subtle text-center">{t('waiting')}</p>
                )}
              </>
            )}
            {error && (
              <p role="alert" className="text-xs text-brand text-center">
                {error}
              </p>
            )}
          </div>

          {ref && (
            <form onSubmit={send} className="p-3 bg-surface-2 border-t border-line flex gap-2">
              <input
                type="text"
                value={draft}
                maxLength={2000}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t('typeMessage')}
                aria-label={t('typeMessage')}
                className="flex-1 bg-transparent border-none text-fg placeholder:text-fg-subtle text-sm focus:outline-none"
              />
              <button type="submit" disabled={busy} aria-label={t('send')} className="text-brand hover:text-brand-hover disabled:opacity-50">
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
