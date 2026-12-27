import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import type { FigureItem, LanguageCode } from '../types/encyclopedia';
import { getUiStrings, isRtlLanguage, pickText } from '../lib/i18n';
import { RealPhotoFrame } from './RealPhotoFrame';

interface FiguresViewProps {
  figures: FigureItem[];
  lang: LanguageCode;
}

export function FiguresView({ figures, lang }: FiguresViewProps) {
  const t = getUiStrings(lang);
  const isRtl = isRtlLanguage(lang);
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = figures.find((f) => f.id === selectedId) ?? null;

  if (selected) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B4D3E] dark:text-[#7FBFA7] hover:underline cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          {t.backToList}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <RealPhotoFrame
              src={selected.imageUrl}
              alt={pickText(lang, selected.nameAr, selected.nameEn)}
              sourceLabel={selected.imageSource}
              sourceUrl={selected.imageSourceUrl}
              lang={lang}
              aspectClass="aspect-[4/5]"
              showCaption={Boolean(selected.imageUrl)}
            />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8F5A2B] dark:text-[#D9A773]">
              <span>{pickText(lang, selected.roleAr, selected.roleEn)}</span>
              {(selected.eraAr || selected.eraEn) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{pickText(lang, selected.eraAr ?? '', selected.eraEn ?? '')}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
              {pickText(lang, selected.nameAr, selected.nameEn)}
            </h1>
            <p className="text-base text-[#3B332C] dark:text-[#D7CCC0] leading-[1.9] whitespace-pre-wrap">
              {pickText(lang, selected.bioAr, selected.bioEn)}
            </p>
            {selected.sourceName && (
              <div className="pt-4 border-t border-[#E5DDD0] dark:border-[#2E2924] flex items-center gap-2 text-xs text-[#6E6358] dark:text-[#A3988C]">
                <span>{t.sourcePrefix}:</span>
                {selected.sourceUrl ? (
                  <a
                    href={selected.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline text-[#1B4D3E] dark:text-[#7FBFA7]"
                  >
                    {selected.sourceName}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  <span>{selected.sourceName}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <header className="max-w-3xl border-b border-[#E5DDD0] dark:border-[#2E2924] pb-8">
        <p className="text-xs font-medium text-[#8F5A2B] dark:text-[#D9A773]">{t.heroEyebrow}</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
          {t.figuresHeading}
        </h1>
        <p className="mt-3 text-base text-[#4A4139] dark:text-[#CCC1B4] leading-relaxed">
          {t.figuresLead}
        </p>
      </header>

      {figures.length === 0 ? (
        <div className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4]/60 dark:bg-[#1C1916] p-14 text-center space-y-2">
          <p className="font-display text-2xl text-[#1E1915] dark:text-[#F2ECE3]">
            {pickText(lang, 'لا توجد شخصيات مضافة حالياً', 'No prominent figures added yet')}
          </p>
          <p className="text-sm text-[#6E6358] dark:text-[#A3988C]">
            {pickText(
              lang,
              'سيتم تحديث هذا القسم بسِيَر الشخصيات البارزة الموثقة قريباً.',
              'Verified biographies will appear here once added.'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {figures.map((fig) => (
            <article
              key={fig.id}
              onClick={() => setSelectedId(fig.id)}
              className="flex flex-col border-b border-[#E5DDD0] dark:border-[#2E2924] pb-6 cursor-pointer group"
            >
              <RealPhotoFrame
                src={fig.imageUrl}
                alt={pickText(lang, fig.nameAr, fig.nameEn)}
                sourceLabel={fig.imageSource}
                sourceUrl={fig.imageSourceUrl}
                lang={lang}
                aspectClass="aspect-[4/3]"
                showCaption={Boolean(fig.imageUrl)}
              />
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#8F5A2B] dark:text-[#D9A773]">
                <span>{pickText(lang, fig.roleAr, fig.roleEn)}</span>
                {(fig.eraAr || fig.eraEn) && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#6E6358] dark:text-[#A3988C]">
                      {pickText(lang, fig.eraAr ?? '', fig.eraEn ?? '')}
                    </span>
                  </>
                )}
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#1E1915] dark:text-[#F2ECE3] group-hover:text-[#1B4D3E] dark:group-hover:text-[#7FBFA7] transition-colors">
                {pickText(lang, fig.nameAr, fig.nameEn)}
              </h2>
              <p className="mt-2 text-sm text-[#4A4139] dark:text-[#CCC1B4] leading-relaxed line-clamp-3 flex-1">
                {pickText(lang, fig.bioAr, fig.bioEn)}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
