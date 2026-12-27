import { ExternalLink } from 'lucide-react';
import type { HistoryEntry, LanguageCode } from '../types/encyclopedia';
import { getUiStrings, pickText } from '../lib/i18n';
import { RealPhotoFrame } from './RealPhotoFrame';

interface HistoryViewProps {
  entries: HistoryEntry[];
  lang: LanguageCode;
}

export function HistoryView({ entries, lang }: HistoryViewProps) {
  const t = getUiStrings(lang);

  const sorted = [...entries].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  const architecturalFacts = [
    {
      labelAr: 'التخطيط العمراني',
      labelEn: 'Urban Layout',
      valAr: 'نسيج دائري فريد تتوسطه ساحة سوق المجلس والمسجد التاريخي',
      valEn: 'Circular defensive layout centered on Souq Al-Majlis and the historic mosque',
    },
    {
      labelAr: 'المساحة التقديرية',
      labelEn: 'Estimated Area',
      valAr: '80,000 – 120,000 م² تضم نحو 400 منزل طيني',
      valEn: '80,000 – 120,000 m² containing ~400 mud-brick dwellings',
    },
    {
      labelAr: 'مواد البناء الأصيلة',
      labelEn: 'Building Materials',
      valAr: 'الطين واللبن، الحجر، خشب الأثل، وسعف وجريد النخيل',
      valEn: 'Sun-dried mud-brick, stone, tamarix timber, and palm fronds',
    },
    {
      labelAr: 'الأبواب التاريخية الأربعة',
      labelEn: 'Four Historic Gates',
      valAr: 'الباب القبلي، باب مكة، باب عنيزة (المحمل)، وباب الشعفة (كركوك)',
      valEn: 'Al-Qibli, Makkah, Unaizah (Al-Mahmal), and Al-Shafah gates',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <header className="max-w-3xl border-b border-[#E5DDD0] dark:border-[#2E2924] pb-8">
        <p className="text-xs font-medium text-[#8F5A2B] dark:text-[#D9A773]">{t.heroEyebrow}</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3] text-balance">
          {t.historyHeading}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-[#4A4139] dark:text-[#CCC1B4] leading-relaxed">
          {t.historyLead}
        </p>
      </header>

      {/* Architectural Spec Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4] dark:bg-[#1C1916] divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#E5DDD0] dark:divide-[#2E2924]">
        {architecturalFacts.map((fact, idx) => (
          <div key={idx} className="p-6">
            <p className="text-xs text-[#6E6358] dark:text-[#A3988C]">
              {pickText(lang, fact.labelAr, fact.labelEn)}
            </p>
            <p className="mt-2 text-sm font-medium text-[#1E1915] dark:text-[#F2ECE3] leading-relaxed">
              {pickText(lang, fact.valAr, fact.valEn)}
            </p>
          </div>
        ))}
      </section>

      {/* Chronological Timeline */}
      <section className="space-y-12">
        {sorted.length === 0 ? (
          <div className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4]/60 dark:bg-[#1C1916] p-14 text-center space-y-2">
            <p className="font-display text-2xl text-[#1E1915] dark:text-[#F2ECE3]">
              {pickText(lang, 'لا توجد محطات تاريخية مضافة حالياً', 'No history entries added yet')}
            </p>
            <p className="text-sm text-[#6E6358] dark:text-[#A3988C]">
              {pickText(
                lang,
                'سيتم عرض الأحداث والمحطات التاريخية الموثقة هنا فور إضافتها.',
                'Documented historical milestones will appear here once added.'
              )}
            </p>
          </div>
        ) : (
        sorted.map((entry, idx) => (
          <article
            key={entry.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-[#E5DDD0] dark:border-[#2E2924] items-start"
          >
            <div className="lg:col-span-3">
              <span className="font-mono-tabular text-xs text-[#8F5A2B] dark:text-[#D9A773]">
                {String(idx + 1).padStart(2, '0')}.
              </span>
              <p className="mt-1 font-display text-2xl font-bold text-[#1B4D3E] dark:text-[#7FBFA7]">
                {pickText(lang, entry.yearLabelAr, entry.yearLabelEn)}
              </p>
            </div>
            <div className={entry.imageUrl ? 'lg:col-span-5' : 'lg:col-span-9 max-w-3xl'}>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
                {pickText(lang, entry.titleAr, entry.titleEn)}
              </h2>
              <p className="mt-3 text-base text-[#3B332C] dark:text-[#D7CCC0] leading-[1.9]">
                {pickText(lang, entry.bodyAr, entry.bodyEn)}
              </p>
              {entry.sourceName && (
                <div className="mt-4 flex items-center gap-2 text-xs text-[#6E6358] dark:text-[#A3988C]">
                  <span>{t.sourcePrefix}:</span>
                  {entry.sourceUrl ? (
                    <a
                      href={entry.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline text-[#1B4D3E] dark:text-[#7FBFA7]"
                    >
                      {entry.sourceName}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span>{entry.sourceName}</span>
                  )}
                </div>
              )}
            </div>
            {entry.imageUrl && (
              <div className="lg:col-span-4">
                <RealPhotoFrame
                  src={entry.imageUrl}
                  alt={pickText(lang, entry.titleAr, entry.titleEn)}
                  sourceLabel={entry.imageSource}
                  sourceUrl={entry.sourceUrl}
                  lang={lang}
                  aspectClass="aspect-[4/3]"
                  showCaption
                />
              </div>
            )}
          </article>
        ))
        )}
      </section>

      {/* Agricultural Heritage Note */}
      <section className="max-w-3xl py-8 border-y border-[#D2C7B5] dark:border-[#3A332C] text-center mx-auto">
        <blockquote className="font-display text-2xl sm:text-3xl text-[#1E1915] dark:text-[#F2ECE3] leading-relaxed">
          {pickText(
            lang,
            '«اشتهرت الخبراء ورياضها تاريخياً بإنتاج أجود أنواع القمح البلدي المعروف بعيش الخبراء والمَعِيّة، إلى جانب بساتين النخيل وإنتاج التمور الفاخرة على ضفاف وادي الرمة.»',
            '“Al-Khabra and its gardens have long been celebrated for their heritage wheat (‘Maiyah’) and lush date palm groves nourished by Wadi Al-Rummah.”'
          )}
        </blockquote>
        <p className="mt-4 text-xs text-[#6E6358] dark:text-[#A3988C]">
          {pickText(lang, 'المصادر: سعوديبيديا، صحيفة الجزيرة، وسبق', 'Sources: Saudipedia, Al-Jazirah, Sabq')}
        </p>
      </section>
    </div>
  );
}
