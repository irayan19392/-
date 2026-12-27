import { ArrowLeft, ArrowRight, CloudSun, MapPin, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GOVERNORATE_FACTS } from '../data/verifiedData';
import type {
  ActiveView,
  EventItem,
  Landmark,
  LanguageCode,
  Neighborhood,
  PhotoAsset,
  WeatherData,
} from '../types/encyclopedia';
import { convertGregorianToHijri, formatShortDate, getRiyadhTodayIso } from '../lib/calendar';
import { getUiStrings, isRtlLanguage, pickText } from '../lib/i18n';
import { RealPhotoFrame } from './RealPhotoFrame';

interface HomeViewProps {
  landmarks: Landmark[];
  neighborhoods: Neighborhood[];
  events: EventItem[];
  photos: PhotoAsset[];
  lang: LanguageCode;
  onNavigate: (view: ActiveView) => void;
  onOpenLandmark: (id: string) => void;
}

export function HomeView({
  landmarks,
  neighborhoods,
  events,
  photos,
  lang,
  onNavigate,
  onOpenLandmark,
}: HomeViewProps) {
  const t = getUiStrings(lang);
  const isRtl = isRtlLanguage(lang);
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const todayIso = getRiyadhTodayIso();
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoAsset | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/weather')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: WeatherData | null) => {
        if (active && data && typeof data.temperatureC === 'number') {
          setWeather(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const [ty, tm, td] = todayIso.split('-').map(Number);
  const todayHijri = ty && tm && td ? convertGregorianToHijri(ty, tm, td) : null;

  const featuredLandmarks = landmarks.filter((l) => l.featured).slice(0, 4);
  const displayLandmarks = featuredLandmarks.length > 0 ? featuredLandmarks : landmarks.slice(0, 4);
  const leadLandmark = displayLandmarks[0];
  const secondaryLandmarks = displayLandmarks.slice(1, 4);

  const activeEvents = events
    .filter((ev) => ev.endDate >= todayIso)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 3);

  const featuredNeighborhoods = neighborhoods.slice(0, 6);

  const sectionLinks: Array<{
    num: string;
    view: ActiveView;
    titleAr: string;
    titleEn: string;
    descAr: string;
    descEn: string;
  }> = [
    {
      num: '01',
      view: 'landmarks',
      titleAr: 'المعالم',
      titleEn: 'Landmarks',
      descAr: 'المعالم السياحية والتراثية والطبيعية في محافظة رياض الخبراء والخبراء.',
      descEn: 'Heritage, natural, and cultural landmarks across Riyad Al-Khabra and Al-Khabra.',
    },
    {
      num: '02',
      view: 'history',
      titleAr: 'التاريخ',
      titleEn: 'History',
      descAr: 'تاريخ رياض الخبراء والخبراء وتطورها العمراني والمحطات الموثقة.',
      descEn: 'History, origins, and documented milestones of the governorate.',
    },
    {
      num: '03',
      view: 'events',
      titleAr: 'الفعاليات',
      titleEn: 'Events',
      descAr: 'الفعاليات الحالية والقادمة مع أرشفة تلقائية للمواسم المنتهية.',
      descEn: 'Active and upcoming events with automatic archival after end date.',
    },
    {
      num: '04',
      view: 'figures',
      titleAr: 'الشخصيات البارزة',
      titleEn: 'Notable Figures',
      descAr: 'أعلام وشخصيات بارزة في تاريخ ونهضة محافظة رياض الخبراء والخبراء.',
      descEn: 'Biographies of prominent scholars, leaders, and influential figures.',
    },
    {
      num: '05',
      view: 'neighborhoods',
      titleAr: 'الأحياء والمراكز',
      titleEn: 'Districts & Centers',
      descAr: 'دليل الأحياء والمراكز مع خرائط Google والخدمات القريبة.',
      descEn: 'Directory of districts and centers with Google Maps and nearby services.',
    },
    {
      num: '06',
      view: 'weather',
      titleAr: 'الطقس والتقويم',
      titleEn: 'Weather & Dates',
      descAr: 'حالة الطقس المباشرة والوقت والتحويل بين الهجري والميلادي والمناسبات.',
      descEn: 'Live weather, Riyadh time, Hijri–Gregorian converter, and calendar.',
    },
  ];

  return (
    <div className="space-y-16 sm:space-y-20 pb-16">
      {/* Signature Warm Oasis Info Strip (matching reference portal) */}
      <div
        className="bg-[#E9DFCD] dark:bg-[#0D211B] border-b border-[#D6C9B0] dark:border-[#1E3B31] text-[#12372E] dark:text-[#F5EFE4]"
        role="region"
        aria-label={pickText(lang, 'شريط المعلومات الحية', 'Live Info Bar')}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4 min-w-0 overflow-x-auto no-scrollbar whitespace-nowrap">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#12372E] dark:text-[#E7C686]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C89B54]" aria-hidden="true" />
              {pickText(lang, 'القصيم · رياض الخبراء والخبراء', 'Al-Qassim · Riyad Al-Khabra')}
            </span>
            {todayHijri && (
              <span className="text-[#12372E]/80 dark:text-[#E9DFCD]/80">
                {isRtl ? todayHijri.formattedAr : todayHijri.formattedEn}
              </span>
            )}
            <span className="hidden sm:inline font-mono-tabular text-[#12372E]/75 dark:text-[#E9DFCD]/75">
              {formatShortDate(todayIso, isRtl)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className="inline-flex items-center gap-1.5 font-semibold text-[#12372E] dark:text-[#E7C686] hover:text-[#B3863F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CloudSun className="w-4 h-4 text-[#C89B54]" />
            {weather ? (
              <span className="font-mono-tabular">
                {weather.temperatureC}°C · {isRtl ? weather.conditionTextAr : weather.conditionTextEn}
              </span>
            ) : (
              <span>{pickText(lang, 'الطقس والتاريخ', 'Weather & Dates')}</span>
            )}
          </button>
        </div>
      </div>

      {/* Full-Bleed Vivid Real Photography Hero */}
      <section className="relative -mt-16 sm:-mt-20 w-full min-h-[540px] lg:min-h-[620px] flex items-end overflow-hidden bg-[#E9DFCD]">
        <img
          src="/real-photos/portfolio-5.jpg"
          alt={pickText(
            lang,
            'منظر بانورامي لساحة بلدة الخبراء التراثية والأقواس النجدية والنخيل',
            'Panoramic view of Al-Khabra Heritage Village courtyard and Najdi arches'
          )}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#12372E]/88 via-[#12372E]/35 to-[#12372E]/10"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pb-20">
          <p className="inline-block text-xs font-semibold text-[#E7C686] tracking-wide mb-3">
            {t.heroEyebrow}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#FAF6EE] leading-[1.2] max-w-3xl text-balance">
            {pickText(lang, 'رياض الخبراء | قصتك تبدأ من هنا', 'Riyad Al-Khabra | Your Story Begins Here')}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-[#F5EFE4]/95 max-w-2xl leading-relaxed">
            {pickText(
              lang,
              'حكاية أرضٍ يلتقي فيها عبق التراث النجدي بنخيل القصيم وهدوء الطبيعة. دليلك الشامل لاستكشاف أحياء رياض الخبراء ومعالمها وصورها الحقيقية.',
              'Where Najdi heritage meets Al-Qassim palm groves and serene landscapes. Your guide to Riyad Al-Khabra’s districts, heritage, and verified photography.'
            )}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('neighborhoods')}
              className="px-6 py-3 text-sm font-bold bg-[#C89B54] text-[#12372E] hover:bg-[#E7C686] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              {pickText(lang, 'استكشف الأحياء والمراكز', 'Explore Districts')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="px-6 py-3 text-sm font-semibold bg-[#FAF6EE]/95 text-[#12372E] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {pickText(lang, 'خطّط لرحلتك بالمساعد الذكي', 'Plan Your Trip')}
            </button>
          </div>
          <p className="mt-8 text-xs text-[#E9DFCD]/90">
            {t.photoSourceLabel}:{' '}
            <a
              href="https://alkhabravillage.sa/assets/img/portfolio/portfolio-5.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#E7C686]"
            >
              {pickText(lang, 'الموقع الرسمي لقرية الخبراء التراثية', 'Official Al-Khabra Heritage Village Site')}
            </a>
          </p>
        </div>
      </section>

      {/* Verified Facts Ribbon */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#D6C9B0] dark:border-[#1E3B31] bg-[#FAF6EE] dark:bg-[#0D211B] divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-[#D6C9B0] dark:divide-[#1E3B31] shadow-sm">
          <div className="p-6">
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#12372E] dark:text-[#E7C686]">
              {GOVERNORATE_FACTS.population2022.toLocaleString('en-US')}
            </p>
            <p className="mt-1.5 text-xs text-[#4A5E56] dark:text-[#C5D1CC]">{t.statPopulation}</p>
          </div>
          <div className="p-6">
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#C89B54]">
              {isRtl ? GOVERNORATE_FACTS.whoHealthyCityYearHijri : GOVERNORATE_FACTS.whoHealthyCityYearGreg}
            </p>
            <p className="mt-1.5 text-xs text-[#4A5E56] dark:text-[#C5D1CC]">{t.statHealthyCity}</p>
          </div>
          <div className="p-6">
            <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#12372E] dark:text-[#F5EFE4]">
              ~{GOVERNORATE_FACTS.distanceFromBuraidahKm}
            </p>
            <p className="mt-1.5 text-xs text-[#4A5E56] dark:text-[#C5D1CC]">{t.statDistance}</p>
          </div>
          <div className="p-6">
            <p
              className="font-mono-tabular text-lg sm:text-xl font-bold text-[#12372E] dark:text-[#F5EFE4] mt-1"
              dir="ltr"
            >
              26.0614°N, 43.5519°E
            </p>
            <p className="mt-2 text-xs text-[#4A5E56] dark:text-[#C5D1CC]">{t.statCoordinates}</p>
          </div>
        </div>
      </section>

      {/* Featured Landmarks — shown when user adds landmarks */}
      {leadLandmark && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 pb-5 border-b border-[#D6C9B0] dark:border-[#1E3B31]">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#12372E] dark:text-[#F5EFE4]">
              {t.featuredLandmarks}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('landmarks')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#12372E] dark:text-[#E7C686] hover:text-[#C89B54] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.viewAll}
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <article
              onClick={() => onOpenLandmark(leadLandmark.id)}
              className="lg:col-span-7 flex flex-col cursor-pointer group"
            >
              <RealPhotoFrame
                src={leadLandmark.imageUrl}
                alt={pickText(lang, leadLandmark.nameAr, leadLandmark.nameEn)}
                sourceLabel={leadLandmark.imageSource}
                sourceUrl={leadLandmark.imageSourceUrl}
                lang={lang}
                aspectClass="aspect-[16/10]"
                showCaption
              />
              <h3 className="mt-4 font-display text-3xl font-bold text-[#12372E] dark:text-[#F5EFE4] group-hover:text-[#C89B54] transition-colors">
                {pickText(lang, leadLandmark.nameAr, leadLandmark.nameEn)}
              </h3>
              <p className="mt-2 text-base text-[#354941] dark:text-[#C5D1CC] leading-relaxed max-w-2xl">
                {pickText(lang, leadLandmark.summaryAr, leadLandmark.summaryEn)}
              </p>
            </article>

            <div className="lg:col-span-5 flex flex-col divide-y divide-[#D6C9B0] dark:divide-[#1E3B31]">
              {secondaryLandmarks.map((item) => (
                <article
                  key={item.id}
                  onClick={() => onOpenLandmark(item.id)}
                  className="py-5 first:pt-0 last:pb-0 flex gap-4 items-start cursor-pointer group"
                >
                  <div className="w-28 sm:w-32 shrink-0">
                    <RealPhotoFrame
                      src={item.imageUrl}
                      alt={pickText(lang, item.nameAr, item.nameEn)}
                      lang={lang}
                      aspectClass="aspect-[4/3]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-bold text-[#12372E] dark:text-[#F5EFE4] group-hover:text-[#C89B54] transition-colors leading-snug">
                      {pickText(lang, item.nameAr, item.nameEn)}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#4A5E56] dark:text-[#C5D1CC] line-clamp-2 leading-relaxed">
                      {pickText(lang, item.summaryAr, item.summaryEn)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Active Events — shown when user adds events */}
      {activeEvents.length > 0 && (
        <section className="bg-[#E9DFCD]/70 dark:bg-[#0D211B] border-y border-[#D6C9B0] dark:border-[#1E3B31] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 pb-5 border-b border-[#D6C9B0] dark:border-[#1E3B31]">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#12372E] dark:text-[#F5EFE4]">
                {t.upcomingEvents}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('events')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#12372E] dark:text-[#E7C686] hover:text-[#C89B54] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.viewAll}
                <ArrowIcon className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {activeEvents.map((ev) => (
                <article
                  key={ev.id}
                  onClick={() => onNavigate('events')}
                  className="flex flex-col cursor-pointer group"
                >
                  <RealPhotoFrame
                    src={ev.imageUrl}
                    alt={pickText(lang, ev.titleAr, ev.titleEn)}
                    lang={lang}
                    aspectClass="aspect-[16/10]"
                  />
                  <div className="mt-4 flex items-center gap-2 text-xs text-[#6B5A3F] dark:text-[#E7C686] font-mono-tabular">
                    <span>{formatShortDate(ev.startDate, isRtl)}</span>
                    <span aria-hidden="true">–</span>
                    <span>{formatShortDate(ev.endDate, isRtl)}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#12372E] dark:text-[#F5EFE4] group-hover:text-[#C89B54] transition-colors">
                    {pickText(lang, ev.titleAr, ev.titleEn)}
                  </h3>
                  <p className="mt-2 text-sm text-[#354941] dark:text-[#C5D1CC] leading-relaxed line-clamp-2">
                    {pickText(lang, ev.summaryAr, ev.summaryEn)}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Organized Encyclopedia Sections Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 pb-5 border-b border-[#D6C9B0] dark:border-[#1E3B31]">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#12372E] dark:text-[#F5EFE4]">
            {t.exploreSections}
          </h2>
        </div>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sectionLinks.map((sec) => (
            <button
              key={sec.view}
              type="button"
              onClick={() => onNavigate(sec.view)}
              className="p-6 bg-[#FAF6EE] dark:bg-[#0D211B] border border-[#D6C9B0] dark:border-[#1E3B31] hover:border-[#C89B54] text-start group flex flex-col justify-between transition-colors cursor-pointer"
            >
              <div>
                <span className="font-mono-tabular text-xs font-semibold text-[#C89B54]">
                  {sec.num}
                </span>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#12372E] dark:text-[#F5EFE4] group-hover:text-[#C89B54] transition-colors">
                  {pickText(lang, sec.titleAr, sec.titleEn)}
                </h3>
                <p className="mt-2 text-sm text-[#4A5E56] dark:text-[#C5D1CC] leading-relaxed">
                  {pickText(lang, sec.descAr, sec.descEn)}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#12372E] dark:text-[#E7C686] group-hover:text-[#C89B54]">
                {pickText(lang, 'استعراض القسم', 'Open section')}
                <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Districts Directory Preview */}
      {featuredNeighborhoods.length > 0 && (
        <section className="bg-[#E9DFCD]/55 dark:bg-[#0D211B] border-y border-[#D6C9B0] dark:border-[#1E3B31] py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4 pb-5 border-b border-[#D6C9B0] dark:border-[#1E3B31]">
              <div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#12372E] dark:text-[#F5EFE4]">
                  {pickText(lang, 'دليل الأحياء والمراكز', 'Districts & Centers Directory')}
                </h2>
                <p className="mt-1.5 text-sm text-[#4A5E56] dark:text-[#C5D1CC]">
                  {pickText(
                    lang,
                    `${neighborhoods.length} حياً ومركزاً موثقاً مع الموقع على خرائط Google والخدمات القريبة.`,
                    `${neighborhoods.length} documented districts & centers with Google Maps and nearby services.`
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('neighborhoods')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#12372E] dark:text-[#E7C686] hover:text-[#C89B54] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.viewAll}
                <ArrowIcon className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredNeighborhoods.map((nb) => (
                <button
                  key={nb.id}
                  type="button"
                  onClick={() => onNavigate('neighborhoods')}
                  className="p-5 bg-[#FAF6EE] dark:bg-[#12372E] border border-[#D6C9B0] dark:border-[#275A4B] hover:border-[#C89B54] text-start group transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#C89B54] font-medium">
                    <span>
                      {nb.type === 'historical'
                        ? t.historicalQuarters
                        : nb.type === 'modern'
                        ? t.modernDistricts
                        : t.centersAndVillages}
                    </span>
                    <MapPin className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="mt-2 font-display text-xl font-bold text-[#12372E] dark:text-[#F5EFE4] group-hover:text-[#C89B54] transition-colors">
                    {pickText(lang, nb.nameAr, nb.nameEn)}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#4A5E56] dark:text-[#D5DFDB] line-clamp-2 leading-relaxed">
                    {pickText(lang, nb.summaryAr, nb.summaryEn)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Real Verified Photography Archive of Al-Khabra & Riyad Al-Khabra */}
      {photos.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pb-5 border-b border-[#D6C9B0] dark:border-[#1E3B31]">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#12372E] dark:text-[#F5EFE4]">
              {t.photoGallery}
            </h2>
            <p className="mt-2 text-sm text-[#4A5E56] dark:text-[#C5D1CC]">
              {pickText(
                lang,
                'صور فوتوغرافية حقيقية موثقة لبلدة الخبراء التراثية ووادي الرمة مع حفظ المصدر الأصلي لكل صورة.',
                'Real documentary photographs of Al-Khabra Heritage Village and Wadi Al-Rummah with full source attribution.'
              )}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.slice(0, 9).map((ph) => (
              <RealPhotoFrame
                key={ph.id}
                src={ph.url}
                alt={pickText(lang, ph.titleAr, ph.titleEn)}
                sourceLabel={ph.sourceName}
                sourceUrl={ph.sourceUrl}
                lang={lang}
                aspectClass="aspect-[4/3]"
                showCaption
                onClick={() => setLightboxPhoto(ph)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Viewer */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#12372E]/88 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#0D211B] border border-[#C89B54]/40 p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxPhoto(null)}
              aria-label="Close"
              className="absolute top-3 end-3 w-9 h-9 flex items-center justify-center text-[#FAF6EE] hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxPhoto.url}
              alt={pickText(lang, lightboxPhoto.titleAr, lightboxPhoto.titleEn)}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain mx-auto"
            />
            <div className="mt-4 text-[#F5EFE4]">
              <h3 className="font-display text-xl font-bold">
                {pickText(lang, lightboxPhoto.titleAr, lightboxPhoto.titleEn)}
              </h3>
              <p className="mt-1 text-xs text-[#E9DFCD]/80">
                {t.photoSourceLabel}:{' '}
                <a
                  href={lightboxPhoto.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline text-[#E7C686]"
                >
                  {lightboxPhoto.sourceName}
                </a>
                {lightboxPhoto.rights ? ` · ${lightboxPhoto.rights}` : ''}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
