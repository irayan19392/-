import { Calendar as CalendarIcon, CloudSun } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ActiveView, LanguageCode, OccasionItem, OccasionKind } from '../types/encyclopedia';
import { convertGregorianToHijri, daysUntilDate, formatShortDate } from '../lib/calendar';
import { getUiStrings, isRtlLanguage, pickText } from '../lib/i18n';

interface CalendarViewProps {
  occasions: OccasionItem[];
  lang: LanguageCode;
  onNavigate: (view: ActiveView) => void;
}

export function CalendarView({ occasions, lang, onNavigate }: CalendarViewProps) {
  const t = getUiStrings(lang);
  const isRtl = isRtlLanguage(lang);
  const [filter, setFilter] = useState<'all' | OccasionKind>('all');

  const kindLabel = (kind: OccasionKind) => {
    switch (kind) {
      case 'national':
        return pickText(lang, 'مناسبة وطنية', 'National');
      case 'islamic':
        return pickText(lang, 'مناسبة إسلامية', 'Islamic');
      case 'regional':
        return pickText(lang, 'موسم بالقصيم', 'Regional');
    }
  };

  const filtered = useMemo(() => {
    const list = filter === 'all' ? occasions : occasions.filter((o) => o.kind === filter);
    return [...list].sort((a, b) => a.nextDateGregorian.localeCompare(b.nextDateGregorian));
  }, [occasions, filter]);

  const filterOptions: Array<{ id: 'all' | OccasionKind; label: string }> = [
    { id: 'all', label: t.allCategories },
    { id: 'national', label: pickText(lang, 'الوطنية', 'National') },
    { id: 'islamic', label: pickText(lang, 'الإسلامية', 'Islamic') },
    { id: 'regional', label: pickText(lang, 'مواسم القصيم', 'Qassim Seasons') },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E5DDD0] dark:border-[#2E2924] pb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#8F5A2B] dark:text-[#D9A773] uppercase mb-2">
            {pickText(lang, 'التقويم الوطني والإسلامي والمواسم المحلية', 'Saudi National, Islamic & Regional Calendar')}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
            {t.calendarHeading}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('weather')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B4D3E] dark:text-[#7FBFA7] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CloudSun className="w-4 h-4" />
          <span>{t.weatherHeading}</span>
        </button>
      </div>

      {/* Clean segmented filter tabs */}
      <div className="flex items-center gap-6 overflow-x-auto no-scrollbar border-b border-[#E5DDD0] dark:border-[#2E2924]">
        {filterOptions.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`pb-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              filter === opt.id
                ? 'text-[#1B4D3E] dark:text-[#7FBFA7] border-b-2 border-[#1B4D3E] dark:border-[#7FBFA7]'
                : 'text-[#6B6054] dark:text-[#A99C8E] hover:text-[#1E1915] dark:hover:text-[#F2ECE3]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-[#6B6054] dark:text-[#A99C8E]">
          {pickText(lang, 'لا توجد مناسبات مسجلة ضمن هذا التصنيف حالياً.', 'No occasions listed in this category.')}
        </div>
      ) : (
        <div className="divide-y divide-[#E5DDD0] dark:divide-[#2E2924] border-b border-[#E5DDD0] dark:border-[#2E2924]">
          {filtered.map((item) => {
            const diff = daysUntilDate(item.nextDateGregorian);
            const [y, m, d] = item.nextDateGregorian.split('-').map(Number);
            const hijri = y && m && d ? convertGregorianToHijri(y, m, d) : null;

            const countdownText =
              diff === 0
                ? pickText(lang, 'اليوم', 'Today')
                : diff > 0
                ? pickText(lang, `بعد ${diff} يوماً`, `In ${diff} days`)
                : pickText(lang, `مضى منذ ${Math.abs(diff)} يوماً`, `${Math.abs(diff)} days ago`);

            return (
              <article
                key={item.id}
                className="py-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
              >
                <div className="md:col-span-3 space-y-1">
                  <p className="text-xs font-medium text-[#8F5A2B] dark:text-[#D9A773]">
                    {kindLabel(item.kind)} · {isRtl ? item.dateLabelAr : item.dateLabelEn}
                  </p>
                  <p className="font-mono-tabular text-sm font-medium text-[#1E1915] dark:text-[#F2ECE3]">
                    {formatShortDate(item.nextDateGregorian, isRtl)}
                  </p>
                  {hijri && (
                    <p className="text-xs text-[#6B6054] dark:text-[#A99C8E]">
                      {isRtl ? hijri.formattedAr : hijri.formattedEn}
                    </p>
                  )}
                </div>

                <div className="md:col-span-6 space-y-2">
                  <h2 className="font-display text-2xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
                    {isRtl ? item.titleAr : item.titleEn}
                  </h2>
                  {(item.descriptionAr || item.descriptionEn) && (
                    <p className="text-sm leading-relaxed text-[#4D443B] dark:text-[#CFC4B6]">
                      {pickText(lang, item.descriptionAr ?? '', item.descriptionEn ?? '')}
                    </p>
                  )}
                </div>

                <div className="md:col-span-3 md:text-end flex md:flex-col md:items-end items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-mono-tabular font-semibold ${
                      diff === 0
                        ? 'text-[#1B4D3E] dark:text-[#7FBFA7]'
                        : diff > 0
                        ? 'text-[#1E1915] dark:text-[#F2ECE3]'
                        : 'text-[#8C8073] dark:text-[#8E8275]'
                    }`}
                  >
                    <CalendarIcon className="w-4 h-4" />
                    <span>{countdownText}</span>
                  </span>
                  <span className="text-[11px] text-[#6B6054] dark:text-[#A99C8E]">
                    {item.calendarSystem === 'hijri'
                      ? pickText(lang, 'يعتمد على التقويم الهجري', 'Hijri-based date')
                      : pickText(lang, 'يعتمد على التقويم الميلادي', 'Gregorian-based date')}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
