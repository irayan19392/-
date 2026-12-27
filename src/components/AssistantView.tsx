import { ExternalLink, Globe, Send, Sparkles } from 'lucide-react';
import { FormEvent, useMemo, useRef, useState } from 'react';
import type {
  EventItem,
  HistoryEntry,
  Landmark,
  LanguageCode,
  Neighborhood,
} from '../types/encyclopedia';
import { GOVERNORATE_FACTS } from '../data/verifiedData';
import { getUiStrings, isRtlLanguage, pickText } from '../lib/i18n';
import { getRiyadhTodayIso } from '../lib/calendar';

interface AssistantViewProps {
  landmarks: Landmark[];
  neighborhoods: Neighborhood[];
  events: EventItem[];
  historyEntries: HistoryEntry[];
  lang: LanguageCode;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: Array<{ url: string; title?: string }>;
}

export function AssistantView({
  landmarks,
  neighborhoods,
  events,
  historyEntries,
  lang,
}: AssistantViewProps) {
  const t = getUiStrings(lang);
  const isRtl = isRtlLanguage(lang);
  const [useSearch, setUseSearch] = useState(true);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: pickText(
        lang,
        'مرحباً بك في المساعد السياحي والتراثي لمحافظة رياض الخبراء والخبراء. يمكنك سؤالي عن تاريخ البلدة التراثية، المعالم السياحية، الأحياء والخدمات، أو طلب برنامج زيارة مخصص ليوم واحد أو نهاية أسبوع.',
        'Welcome to the Riyad Al-Khabra & Al-Khabra tourism and heritage guide. Ask me about the circular mud-brick village, documented landmarks, districts, events, or a custom visit itinerary.'
      ),
    },
  ]);

  // Build verified factual context from current encyclopedia dataset
  const contextString = useMemo(() => {
    const today = getRiyadhTodayIso();
    const lines: string[] = [
      `تاريخ اليوم بتوقيت الرياض: ${today}`,
      `حقائق المحافظة: إحداثيات ${GOVERNORATE_FACTS.centerLat}, ${GOVERNORATE_FACTS.centerLng}، عدد السكان (تعداد 2022): ${GOVERNORATE_FACTS.population2022} نسمة، تبعد ${GOVERNORATE_FACTS.distanceFromBuraidahKm} كم عن بريدة، معتمدة كمدينة صحية من منظمة الصحة العالمية عام ${GOVERNORATE_FACTS.whoHealthyCityYearHijri} (${GOVERNORATE_FACTS.whoHealthyCityYearGreg}).`,
      'المعالم الموثقة:',
      ...landmarks.map((l) => `- ${l.nameAr} (${l.nameEn}): ${l.summaryAr} [${l.lat}, ${l.lng}]`),
      'الأحياء والمراكز:',
      ...neighborhoods.map((n) => `- ${n.nameAr} (${n.type}): ${n.summaryAr}`),
      'الفعاليات المسجلة:',
      ...events.map(
        (e) =>
          `- ${e.titleAr} (${e.startDate} إلى ${e.endDate}) ${
            e.endDate < today ? '[منتهية - أرشيف]' : '[نشطة/قادمة]'
          }: ${e.summaryAr}`
      ),
      'محطات التاريخ:',
      ...historyEntries.map((h) => `- ${h.yearLabelAr}: ${h.titleAr} — ${h.bodyAr.slice(0, 260)}`),
    ];
    return lines.join('\n').slice(0, 13500);
  }, [landmarks, neighborhoods, events, historyEntries]);

  const quickPrompts = [
    pickText(
      lang,
      'خطط لي رحلة نصف يوم في بلدة الخبراء التراثية',
      'Plan a half-day heritage itinerary in Old Al-Khabra'
    ),
    pickText(
      lang,
      'ما هو تاريخ تأسيس الخبراء ولماذا خططت بشكل دائري؟',
      'When was Al-Khabra founded and why is it circular?'
    ),
    pickText(
      lang,
      'ما أبرز الفعاليات الحالية والقادمة في المحافظة؟',
      'What are the active and upcoming events?'
    ),
    pickText(
      lang,
      'أعطني نبذة عن قرية النفيد التراثية ووادي الرمة',
      'Tell me about Al-Nufayd Heritage Village and Wadi Al-Rummah'
    ),
  ];

  const sendMessage = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;
    setError(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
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
          message: clean,
          history: messages
            .filter((m) => m.id !== 'welcome')
            .slice(-6)
            .map((m) => ({ role: m.role, text: m.text })),
          language: lang,
          context: contextString,
          useSearch,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        sources?: Array<{ url: string; title?: string }>;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      const uniqueSources = (data.sources ?? []).filter(
        (s, idx, arr) => arr.findIndex((o) => o.url === s.url) === idx
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || pickText(lang, 'لم تصل إجابة.', 'No response received.'),
          sources: uniqueSources.length > 0 ? uniqueSources : undefined,
        },
      ]);
      window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : pickText(lang, 'تعذر الاتصال بالمساعد السياحي.', 'Failed to reach the tourism assistant.')
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="border-b border-[#E5DDD0] dark:border-[#2E2924] pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wider text-[#8F5A2B] dark:text-[#D9A773] uppercase inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{pickText(lang, 'مستند إلى بيانات الموسوعة الموثقة', 'Grounded in Verified Encyclopedia Records')}</span>
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
            {t.assistantHeading}
          </h1>
          <p className="text-sm text-[#5C5248] dark:text-[#B8ACA0] max-w-2xl">
            {t.assistantSubtitle}
          </p>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#3B332C] dark:text-[#DFD5C8] cursor-pointer whitespace-nowrap shrink-0">
          <input
            type="checkbox"
            checked={useSearch}
            onChange={(e) => setUseSearch(e.target.checked)}
            className="accent-[#1B4D3E] w-4 h-4 cursor-pointer"
          />
          <Globe className="w-3.5 h-3.5 text-[#1B4D3E] dark:text-[#7FBFA7]" />
          <span>{pickText(lang, 'التحقق عبر بحث الويب', 'Verify with Web Search')}</span>
        </label>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {quickPrompts.map((q) => (
          <button
            key={q}
            type="button"
            disabled={loading}
            onClick={() => void sendMessage(q)}
            className="text-xs font-medium px-3.5 py-2 border border-[#D2C7B5] dark:border-[#3A332C] text-[#3B332C] dark:text-[#DFD5C8] hover:border-[#1B4D3E] hover:text-[#1B4D3E] dark:hover:border-[#7FBFA7] dark:hover:text-[#7FBFA7] transition-colors cursor-pointer disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation Feed */}
      <div className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#FAF8F4] dark:bg-[#191613] divide-y divide-[#EDE6DA] dark:divide-[#26221D]">
        <div className="p-5 sm:p-8 space-y-6 max-h-[520px] overflow-y-auto">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <p className="text-[11px] font-medium text-[#7A6F63] dark:text-[#9E9285] mb-1.5">
                  {isUser
                    ? pickText(lang, 'سؤالك', 'You')
                    : pickText(lang, 'المساعد السياحي', 'Tourism Guide')}
                </p>
                <div
                  className={`max-w-3xl text-sm leading-relaxed whitespace-pre-wrap px-4 py-3.5 ${
                    isUser
                      ? 'bg-[#1B4D3E] text-white'
                      : 'bg-[#F2EDE4] dark:bg-[#24201C] text-[#1E1915] dark:text-[#F2ECE3] border border-[#E5DDD0] dark:border-[#332D27]'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-3 text-xs">
                    {msg.sources.map((src) => (
                      <a
                        key={src.url}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#1B4D3E] dark:text-[#7FBFA7] hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>{src.title || src.url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 32)}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {loading && (
            <div className="flex flex-col items-start">
              <p className="text-[11px] font-medium text-[#7A6F63] dark:text-[#9E9285] mb-1.5">
                {pickText(lang, 'المساعد السياحي', 'Tourism Guide')}
              </p>
              <div className="bg-[#F2EDE4] dark:bg-[#24201C] text-[#6B6054] dark:text-[#A99C8E] border border-[#E5DDD0] dark:border-[#332D27] px-4 py-3 text-sm">
                {pickText(lang, 'جارٍ إعداد الإجابة الموثقة...', 'Preparing a verified response...')}
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {error && (
          <div className="px-6 py-3 text-xs text-[#8F5A2B] dark:text-[#D9A773] bg-[#F4EBE1] dark:bg-[#282019]">
            {error}
          </div>
        )}

        {/* Composer */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-5 flex items-center gap-3 bg-white/60 dark:bg-[#141210]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.assistantPlaceholder}
            disabled={loading}
            className="flex-1 min-w-0 px-4 py-3 text-sm border border-[#D2C7B5] dark:border-[#3A332C] bg-[#FAF8F4] dark:bg-[#1C1916] text-[#1E1915] dark:text-[#F2ECE3] focus:outline-none focus:border-[#1B4D3E] dark:focus:border-[#7FBFA7]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#1B4D3E] text-white hover:bg-[#11352A] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            <span>{t.assistantSend}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
