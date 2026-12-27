import { ArrowLeft, ArrowRight, ExternalLink, MapPin } from 'lucide-react';
import { useState } from 'react';
import type { LanguageCode, Neighborhood, NeighborhoodType } from '../types/encyclopedia';
import { getUiStrings, isRtlLanguage, pickText } from '../lib/i18n';
import { GoogleMapsView } from './GoogleMapsView';
import { RealPhotoFrame } from './RealPhotoFrame';

interface NeighborhoodsViewProps {
  neighborhoods: Neighborhood[];
  lang: LanguageCode;
}

export function NeighborhoodsView({ neighborhoods, lang }: NeighborhoodsViewProps) {
  const t = getUiStrings(lang);
  const isRtl = isRtlLanguage(lang);
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [filterType, setFilterType] = useState<'all' | NeighborhoodType>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selected = neighborhoods.find((n) => n.id === selectedId) ?? null;

  const typeLabel = (type: NeighborhoodType) => {
    if (type === 'historical') return t.historicalQuarters;
    if (type === 'modern') return t.modernDistricts;
    return t.centersAndVillages;
  };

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
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium text-[#8F5A2B] dark:text-[#D9A773]">
              {typeLabel(selected.type)}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
              {pickText(lang, selected.nameAr, selected.nameEn)}
            </h1>
            <p className="text-base text-[#3B332C] dark:text-[#D7CCC0] leading-[1.85]">
              {pickText(lang, selected.descriptionAr, selected.descriptionEn)}
            </p>
            {selected.sourceUrl && (
              <a
                href={selected.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs underline text-[#1B4D3E] dark:text-[#7FBFA7]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {t.sourcePrefix}
              </a>
            )}
          </div>
          <div className="lg:col-span-6">
            <RealPhotoFrame
              src={selected.imageUrl}
              alt={pickText(lang, selected.nameAr, selected.nameEn)}
              sourceLabel={selected.imageSource}
              sourceUrl={selected.imageSourceUrl}
              lang={lang}
              aspectClass="aspect-[16/10]"
              showCaption
            />
          </div>
        </div>

        <section className="pt-8 border-t border-[#E5DDD0] dark:border-[#2E2924]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1915] dark:text-[#F2ECE3] mb-4">
            {pickText(lang, 'الموقع على خرائط Google والخدمات القريبة', 'Google Maps Location & Nearby Services')}
          </h2>
          <GoogleMapsView
            centerLat={selected.lat}
            centerLng={selected.lng}
            zoom={15}
            lang={lang}
            heightClass="h-[440px]"
            enableNearbySearch
            markers={[
              {
                id: selected.id,
                title: pickText(lang, selected.nameAr, selected.nameEn),
                subtitle: pickText(lang, selected.summaryAr, selected.summaryEn),
                lat: selected.lat,
                lng: selected.lng,
              },
            ]}
          />
        </section>
      </div>
    );
  }

  const filtered =
    filterType === 'all'
      ? neighborhoods
      : neighborhoods.filter((n) => n.type === filterType);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <header className="max-w-3xl border-b border-[#E5DDD0] dark:border-[#2E2924] pb-8">
        <p className="text-xs font-medium text-[#8F5A2B] dark:text-[#D9A773]">{t.heroEyebrow}</p>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
          {pickText(lang, 'أحياء ومراكز محافظة رياض الخبراء', 'Neighborhoods & Centers of Riyad Al-Khabra')}
        </h1>
        <p className="mt-3 text-base text-[#4A4139] dark:text-[#CCC1B4] leading-relaxed">
          {pickText(
            lang,
            'تصفح الأحياء التاريخية والأحياء السكنية الحديثة والمراكز الإدارية التابعة، مع صفحة مستقلة لكل حي تعرض موقعه على خرائط Google والخدمات القريبة الحقيقية. (ملاحظة: يعتمد التخطيط البلدي الرسمي أيضاً على منصة بلدي والمخططات التنظيمية المعتمدة).',
            'Explore historical quarters, modern residential districts, and affiliated administrative centers. Select any district for an independent view with live Google Maps and nearby services.'
          )}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          {(
            [
              { key: 'all', label: t.allCategories },
              { key: 'historical', label: t.historicalQuarters },
              { key: 'modern', label: t.modernDistricts },
              { key: 'center', label: t.centersAndVillages },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterType(tab.key)}
              className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterType === tab.key
                  ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] dark:bg-[#236350] dark:border-[#236350]'
                  : 'border-[#D2C7B5] dark:border-[#3A332C] text-[#3B332C] dark:text-[#DFD5C8] hover:border-[#1B4D3E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4]/60 dark:bg-[#1C1916] p-14 text-center space-y-2">
          <p className="font-display text-2xl text-[#1E1915] dark:text-[#F2ECE3]">
            {pickText(lang, 'لا توجد أحياء مضافة حالياً', 'No neighborhoods added yet')}
          </p>
          <p className="text-sm text-[#6E6358] dark:text-[#A3988C]">
            {pickText(
              lang,
              'سيتم عرض الأحياء والمراكز مع خرائط Google فور إضافتها.',
              'Districts and centers will appear here once added.'
            )}
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
        {filtered.map((item) => (
          <article
            key={item.id}
            onClick={() => setSelectedId(item.id)}
            className="flex flex-col border-b border-[#E5DDD0] dark:border-[#2E2924] pb-6 cursor-pointer group"
          >
            <RealPhotoFrame
              src={item.imageUrl}
              alt={pickText(lang, item.nameAr, item.nameEn)}
              lang={lang}
              aspectClass="aspect-[16/10]"
            />
            <div className="mt-4 flex items-center gap-2 text-xs text-[#8F5A2B] dark:text-[#D9A773]">
              <span>{typeLabel(item.type)}</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#1E1915] dark:text-[#F2ECE3] group-hover:text-[#1B4D3E] dark:group-hover:text-[#7FBFA7] transition-colors">
              {pickText(lang, item.nameAr, item.nameEn)}
            </h2>
            <p className="mt-2 text-sm text-[#4A4139] dark:text-[#CCC1B4] leading-relaxed flex-1">
              {pickText(lang, item.summaryAr, item.summaryEn)}
            </p>
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-[#1B4D3E] dark:text-[#7FBFA7] font-medium">
                <MapPin className="w-3.5 h-3.5" />
                {pickText(lang, 'عرض الصفحة والخريطة والخدمات', 'View map & nearby services')}
              </span>
            </div>
          </article>
        ))}
      </div>
      )}
    </div>
  );
}
