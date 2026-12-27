import { Archive, Calendar, ExternalLink, MapPin } from 'lucide-react';
import { useState } from 'react';
import type { EventItem, LanguageCode } from '../types/encyclopedia';
import { formatShortDate, getRiyadhTodayIso } from '../lib/calendar';
import { getUiStrings, isRtlLanguage, pickText } from '../lib/i18n';
import { RealPhotoFrame } from './RealPhotoFrame';

interface EventsViewProps {
  events: EventItem[];
  lang: LanguageCode;
}

export function EventsView({ events, lang }: EventsViewProps) {
  const t = getUiStrings(lang);
  const isRtl = isRtlLanguage(lang);
  const todayIso = getRiyadhTodayIso();
  const [tab, setTab] = useState<'active' | 'archive'>('active');

  const activeEvents = events
    .filter((ev) => ev.endDate >= todayIso)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const archivedEvents = events
    .filter((ev) => ev.endDate < todayIso)
    .sort((a, b) => b.endDate.localeCompare(a.endDate));

  const visible = tab === 'active' ? activeEvents : archivedEvents;

  const getStatusLabel = (ev: EventItem) => {
    if (ev.endDate < todayIso) return pickText(lang, 'فعالية منتهية (أرشيف)', 'Ended (Archived)');
    if (ev.startDate <= todayIso && ev.endDate >= todayIso) {
      return pickText(lang, 'جارية الآن', 'Ongoing Now');
    }
    return pickText(lang, 'قادمة', 'Upcoming');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <header className="max-w-3xl border-b border-[#E5DDD0] dark:border-[#2E2924] pb-8">
        <p className="text-xs font-medium text-[#8F5A2B] dark:text-[#D9A773]">{t.heroEyebrow}</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
          {pickText(lang, 'الفعاليات والمهرجانات والأرشيف', 'Events, Festivals & Archive')}
        </h1>
        <p className="mt-3 text-base text-[#4A4139] dark:text-[#CCC1B4] leading-relaxed">
          {pickText(
            lang,
            'تُفرز الفعاليات تلقائياً حسب تاريخ اليوم بتوقيت المملكة؛ حيث تنتقل الفعالية تلقائياً إلى الأرشيف فور انتهاء مدتها المحددة مع الاحتفاظ بكامل توثيقها.',
            'Events are automatically sorted against today’s date in Riyadh time. Once an event’s end date passes, it moves into the permanent archive.'
          )}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'active'
                ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                : 'border-[#D2C7B5] dark:border-[#3A332C] text-[#3B332C] dark:text-[#DFD5C8]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            {t.upcomingEvents} ({activeEvents.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('archive')}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              tab === 'archive'
                ? 'bg-[#8F5A2B] text-white border-[#8F5A2B]'
                : 'border-[#D2C7B5] dark:border-[#3A332C] text-[#3B332C] dark:text-[#DFD5C8]'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            {t.archivedEvents} ({archivedEvents.length})
          </button>
        </div>
      </header>

      {visible.length === 0 ? (
        <div className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4] dark:bg-[#1C1916] p-12 text-center">
          <p className="font-display text-2xl text-[#1E1915] dark:text-[#F2ECE3]">
            {tab === 'active'
              ? pickText(lang, 'لا توجد فعاليات نشطة مسجلة حالياً.', 'No active events scheduled right now.')
              : pickText(lang, 'الأرشيف فارغ حالياً.', 'No archived events yet.')}
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {visible.map((ev) => (
            <article
              key={ev.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-[#E5DDD0] dark:border-[#2E2924] items-start"
            >
              <div className="lg:col-span-5">
                <RealPhotoFrame
                  src={ev.imageUrl}
                  alt={pickText(lang, ev.titleAr, ev.titleEn)}
                  sourceLabel={ev.imageSource}
                  sourceUrl={ev.imageSourceUrl}
                  lang={lang}
                  aspectClass="aspect-[16/10]"
                  showCaption={Boolean(ev.imageUrl)}
                />
              </div>
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E6358] dark:text-[#A3988C]">
                  <span className="font-medium text-[#1B4D3E] dark:text-[#7FBFA7]">
                    {getStatusLabel(ev)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {formatShortDate(ev.startDate, isRtl)} – {formatShortDate(ev.endDate, isRtl)}
                  </span>
                  {ev.hours && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{ev.hours}</span>
                    </>
                  )}
                </div>
                <h2 className="font-display text-3xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
                  {pickText(lang, ev.titleAr, ev.titleEn)}
                </h2>
                <p className="text-base text-[#3B332C] dark:text-[#D7CCC0] leading-[1.85]">
                  {pickText(lang, ev.descriptionAr, ev.descriptionEn)}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-[#5C5248] dark:text-[#ABA093]">
                  {(ev.locationAr || ev.locationEn) && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8F5A2B]" />
                      {pickText(lang, ev.locationAr || '', ev.locationEn || '')}
                    </span>
                  )}
                  {ev.organizer && (
                    <span>
                      {pickText(lang, 'الجهة المنظمة', 'Organizer')}: {ev.organizer}
                    </span>
                  )}
                  {typeof ev.lat === 'number' && typeof ev.lng === 'number' && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${ev.lat},${ev.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline text-[#1B4D3E] dark:text-[#7FBFA7] font-medium"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {t.openInMaps}
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
