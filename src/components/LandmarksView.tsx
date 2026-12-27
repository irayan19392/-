import { ArrowLeft, ArrowRight, ExternalLink, Map as MapIcon } from 'lucide-react';
import { useState } from 'react';
import { GOVERNORATE_FACTS } from '../data/verifiedData';
import type { Landmark, LandmarkCategory, LanguageCode } from '../types/encyclopedia';
import { getUiStrings, isRtlLanguage, pickText } from '../lib/i18n';
import { GoogleMapsView } from './GoogleMapsView';
import { RealPhotoFrame } from './RealPhotoFrame';

interface LandmarksViewProps {
  landmarks: Landmark[];
  lang: LanguageCode;
  initialLandmarkId?: string | null;
  onClearInitialLandmark?: () => void;
}

const CATEGORY_LABELS: Record<LandmarkCategory, { ar: string; en: string }> = {
  heritage: { ar: 'معلم تراثي', en: 'Heritage' },
  mosque: { ar: 'مسجد تاريخي', en: 'Historic Mosque' },
  market: { ar: 'سوق شعبي', en: 'Market' },
  nature: { ar: 'طبيعة ووادي', en: 'Nature' },
  park: { ar: 'حديقة عامة', en: 'Park' },
  boulevard: { ar: 'جادة ووجهة حديثة', en: 'Boulevard' },
};

export function LandmarksView({
  landmarks,
  lang,
  initialLandmarkId,
  onClearInitialLandmark,
}: LandmarksViewProps) {
  const t = getUiStrings(lang);
  const isRtl = isRtlLanguage(lang);
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [category, setCategory] = useState<'all' | LandmarkCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(initialLandmarkId ?? null);
  const [showOverviewMap, setShowOverviewMap] = useState(false);

  const selected = landmarks.find((l) => l.id === selectedId) ?? null;

  const handleBack = () => {
    setSelectedId(null);
    onClearInitialLandmark?.();
  };

  if (selected) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B4D3E] dark:text-[#7FBFA7] hover:underline cursor-pointer"
        >
          <BackIcon className="w-4 h-4" />
          {t.backToList}
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6">
            <RealPhotoFrame
              src={selected.imageUrl}
              alt={pickText(lang, selected.nameAr, selected.nameEn)}
              sourceLabel={selected.imageSource}
              sourceUrl={selected.imageSourceUrl}
              lang={lang}
              aspectClass="aspect-[4/3]"
              showCaption
            />
          </div>
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-2 text-xs text-[#8F5A2B] dark:text-[#D9A773]">
              <span>
                {pickText(
                  lang,
                  CATEGORY_LABELS[selected.category].ar,
                  CATEGORY_LABELS[selected.category].en
                )}
              </span>
              {selected.era && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{selected.era}</span>
                </>
              )}
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
              {pickText(lang, selected.nameAr, selected.nameEn)}
            </h1>
            <p className="text-base text-[#3B332C] dark:text-[#D7CCC0] leading-[1.9]">
              {pickText(lang, selected.descriptionAr, selected.descriptionEn)}
            </p>
            <dl className="pt-4 border-t border-[#E5DDD0] dark:border-[#2E2924] space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#6E6358] dark:text-[#A3988C]">{t.statCoordinates}</dt>
                <dd className="font-mono-tabular text-[#1E1915] dark:text-[#F2ECE3]" dir="ltr">
                  {selected.lat.toFixed(4)}° N, {selected.lng.toFixed(4)}° E
                </dd>
              </div>
              {selected.sourceName && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#6E6358] dark:text-[#A3988C]">{t.sourcePrefix}</dt>
                  <dd>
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
                  </dd>
                </div>
              )}
              {selected.imageRights && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#6E6358] dark:text-[#A3988C]">
                    {pickText(lang, 'حقوق الصورة', 'Photo Rights')}
                  </dt>
                  <dd className="text-xs text-[#5C5248] dark:text-[#ABA093] text-end">
                    {selected.imageRights}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        <section className="pt-8 border-t border-[#E5DDD0] dark:border-[#2E2924]">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1915] dark:text-[#F2ECE3] mb-4">
            {pickText(lang, 'موقع المعلم والوصول إليه عبر خرائط Google', 'Location & Directions on Google Maps')}
          </h2>
          <GoogleMapsView
            centerLat={selected.lat}
            centerLng={selected.lng}
            zoom={15}
            lang={lang}
            heightClass="h-[420px]"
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
    category === 'all' ? landmarks : landmarks.filter((l) => l.category === category);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <header className="border-b border-[#E5DDD0] dark:border-[#2E2924] pb-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-[#8F5A2B] dark:text-[#D9A773]">{t.heroEyebrow}</p>
            <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
              {t.featuredLandmarks}
            </h1>
            <p className="mt-3 text-base text-[#4A4139] dark:text-[#CCC1B4] leading-relaxed">
              {pickText(
                lang,
                'تضم هذه القائمة المعالم التراثية والتاريخية والطبيعية الموثقة في محافظة رياض الخبراء والخبراء. تظهر الصور الحقيقية فقط عند توفرها وموثوقيتها، ويُشار بوضوح عند عدم توفر صورة موثقة.',
                'Documented heritage, religious, natural, and modern destinations across Riyad Al-Khabra and Al-Khabra. Only verified real photographs are displayed.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOverviewMap((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#1B4D3E] text-[#1B4D3E] dark:border-[#7FBFA7] dark:text-[#7FBFA7] hover:bg-[#1B4D3E] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MapIcon className="w-4 h-4" />
            {showOverviewMap
              ? pickText(lang, 'إخفاء الخريطة العامة', 'Hide Map')
              : pickText(lang, 'عرض جميع المعالم على الخريطة', 'Show All on Map')}
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === 'all'
                ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                : 'border-[#D2C7B5] dark:border-[#3A332C] text-[#3B332C] dark:text-[#DFD5C8]'
            }`}
          >
            {t.allCategories}
          </button>
          {(Object.keys(CATEGORY_LABELS) as LandmarkCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                  : 'border-[#D2C7B5] dark:border-[#3A332C] text-[#3B332C] dark:text-[#DFD5C8]'
              }`}
            >
              {pickText(lang, CATEGORY_LABELS[cat].ar, CATEGORY_LABELS[cat].en)}
            </button>
          ))}
        </div>
      </header>

      {showOverviewMap && (
        <section>
          <GoogleMapsView
            centerLat={GOVERNORATE_FACTS.centerLat + 0.008}
            centerLng={GOVERNORATE_FACTS.centerLng + 0.03}
            zoom={12}
            lang={lang}
            heightClass="h-[460px]"
            markers={filtered.map((lm) => ({
              id: lm.id,
              title: pickText(lang, lm.nameAr, lm.nameEn),
              subtitle: pickText(lang, lm.summaryAr, lm.summaryEn),
              lat: lm.lat,
              lng: lm.lng,
            }))}
          />
        </section>
      )}

      {filtered.length === 0 ? (
        <div className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4]/60 dark:bg-[#1C1916] p-14 text-center space-y-2">
          <p className="font-display text-2xl text-[#1E1915] dark:text-[#F2ECE3]">
            {pickText(lang, 'لا توجد معالم مضافة حالياً', 'No landmarks added yet')}
          </p>
          <p className="text-sm text-[#6E6358] dark:text-[#A3988C]">
            {pickText(
              lang,
              'سيتم عرض المعالم السياحية والتراثية هنا فور إضافتها.',
              'Landmarks and heritage sites will appear here once added.'
            )}
          </p>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {filtered.map((lm) => (
          <article
            key={lm.id}
            onClick={() => setSelectedId(lm.id)}
            className="flex flex-col border-b border-[#E5DDD0] dark:border-[#2E2924] pb-6 cursor-pointer group"
          >
            <RealPhotoFrame
              src={lm.imageUrl}
              alt={pickText(lang, lm.nameAr, lm.nameEn)}
              sourceLabel={lm.imageSource}
              sourceUrl={lm.imageSourceUrl}
              lang={lang}
              aspectClass="aspect-[4/3]"
              showCaption={Boolean(lm.imageUrl)}
            />
            <div className="mt-4 flex items-center gap-2 text-xs text-[#8F5A2B] dark:text-[#D9A773]">
              <span>
                {pickText(lang, CATEGORY_LABELS[lm.category].ar, CATEGORY_LABELS[lm.category].en)}
              </span>
              {lm.era && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#6E6358] dark:text-[#A3988C]">{lm.era}</span>
                </>
              )}
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#1E1915] dark:text-[#F2ECE3] group-hover:text-[#1B4D3E] dark:group-hover:text-[#7FBFA7] transition-colors">
              {pickText(lang, lm.nameAr, lm.nameEn)}
            </h2>
            <p className="mt-2 text-sm text-[#4A4139] dark:text-[#CCC1B4] leading-relaxed flex-1">
              {pickText(lang, lm.summaryAr, lm.summaryEn)}
            </p>
          </article>
        ))}
      </div>
      )}
    </div>
  );
}
