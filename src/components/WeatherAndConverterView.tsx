import {
  ArrowLeftRight,
  Calendar as CalendarIcon,
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudSun,
  Droplets,
  RefreshCw,
  Sun,
  Wind,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { ActiveView, LanguageCode, WeatherData } from '../types/encyclopedia';
import {
  convertGregorianToHijri,
  convertHijriToGregorian,
  HIJRI_MONTHS_AR,
  HIJRI_MONTHS_EN,
} from '../lib/calendar';
import { getUiStrings, isRtlLanguage, pickText } from '../lib/i18n';

interface WeatherAndConverterViewProps {
  lang: LanguageCode;
  onNavigate: (view: ActiveView) => void;
}

function renderWeatherIcon(code: string, className = 'w-6 h-6') {
  const upper = code.toUpperCase();
  if (upper.includes('STORM') || upper.includes('THUNDER')) {
    return <CloudLightning className={className} />;
  }
  if (upper.includes('RAIN') || upper.includes('DRIZZLE') || upper.includes('SHOWER')) {
    return <CloudDrizzle className={className} />;
  }
  if (upper.includes('PARTLY')) {
    return <CloudSun className={className} />;
  }
  if (upper.includes('CLOUD') || upper.includes('OVERCAST') || upper.includes('FOG') || upper.includes('HAZE')) {
    return <Cloud className={className} />;
  }
  return <Sun className={className} />;
}

export function WeatherAndConverterView({ lang, onNavigate }: WeatherAndConverterViewProps) {
  const t = getUiStrings(lang);
  const isRtl = isRtlLanguage(lang);

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  // Converter state
  const [mode, setMode] = useState<'g2h' | 'h2g'>('g2h');
  const todayParts = (() => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'Asia/Riyadh',
    }).formatToParts(new Date());
    return {
      year: Number(parts.find((p) => p.type === 'year')?.value ?? 2026),
      month: Number(parts.find((p) => p.type === 'month')?.value ?? 1),
      day: Number(parts.find((p) => p.type === 'day')?.value ?? 1),
    };
  })();

  const todayHijri = convertGregorianToHijri(todayParts.year, todayParts.month, todayParts.day);

  const [gregInput, setGregInput] = useState(
    `${todayParts.year}-${String(todayParts.month).padStart(2, '0')}-${String(todayParts.day).padStart(2, '0')}`
  );
  const [hijriYear, setHijriYear] = useState(todayHijri.year);
  const [hijriMonth, setHijriMonth] = useState(todayHijri.month);
  const [hijriDay, setHijriDay] = useState(todayHijri.day);
  const [convertedResult, setConvertedResult] = useState<{
    primary: string;
    secondary: string;
  } | null>(null);

  const fetchWeather = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/weather');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as WeatherData;
      setWeather(data);
    } catch {
      setError(
        pickText(
          lang,
          'تعذّر تحميل بيانات الطقس الحية حالياً. يرجى المحاولة لاحقاً.',
          'Unable to load live weather right now. Please try again.'
        )
      );
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    void fetchWeather();
  }, [fetchWeather]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Compute live Riyadh clock & dates
  const riyadhTime = new Intl.DateTimeFormat(isRtl ? 'ar-SA-u-nu-latn' : 'en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZone: 'Asia/Riyadh',
  }).format(now);

  const riyadhGregDate = new Intl.DateTimeFormat(isRtl ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Riyadh',
  }).format(now);

  const riyadhHijriDate = isRtl ? todayHijri.formattedAr : todayHijri.formattedEn;

  const handleConvert = () => {
    if (mode === 'g2h') {
      const [y, m, d] = gregInput.split('-').map(Number);
      if (!y || !m || !d) return;
      const res = convertGregorianToHijri(y, m, d);
      setConvertedResult({
        primary: isRtl ? res.formattedAr : res.formattedEn,
        secondary: isRtl ? res.formattedEn : res.formattedAr,
      });
    } else {
      const safeY = Math.max(1300, Math.min(1600, Number(hijriYear) || todayHijri.year));
      const safeM = Math.max(1, Math.min(12, Number(hijriMonth) || 1));
      const safeD = Math.max(1, Math.min(30, Number(hijriDay) || 1));
      const res = convertHijriToGregorian(safeY, safeM, safeD);
      setConvertedResult({
        primary: isRtl ? res.formattedAr : res.formattedEn,
        secondary: res.iso,
      });
    }
  };

  useEffect(() => {
    handleConvert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const formatDayLabel = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    if (!y || !m || !d) return iso;
    const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    return new Intl.DateTimeFormat(isRtl ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      timeZone: 'Asia/Riyadh',
    }).format(dt);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E5DDD0] dark:border-[#2E2924] pb-8">
        <div>
          <p className="text-xs font-medium tracking-wider text-[#8F5A2B] dark:text-[#D9A773] uppercase mb-2">
            {pickText(lang, 'محافظة رياض الخبراء · بتوقيت الرياض (AST)', 'Riyad Al-Khabra · Asia/Riyadh (AST)')}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
            {t.weatherHeading}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('calendar')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1B4D3E] dark:text-[#7FBFA7] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          <CalendarIcon className="w-4 h-4" />
          <span>{t.calendarHeading}</span>
        </button>
      </div>

      {/* Live Weather + Clock Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Weather Card */}
        <div className="lg:col-span-7 border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4]/60 dark:bg-[#1C1916] p-6 sm:p-8 flex flex-col justify-between gap-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#6B6054] dark:text-[#A99C8E] mb-1">
                {pickText(lang, 'الحالة الجوية الآن · رياض الخبراء', 'Current Conditions · Riyad Al-Khabra')}
              </p>
              {weather && (
                <p className="text-xs text-[#8F5A2B] dark:text-[#D9A773]">
                  {pickText(lang, 'المصدر:', 'Source:')} {weather.sourceLabel}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => void fetchWeather()}
              disabled={loading}
              aria-label={pickText(lang, 'تحديث الطقس', 'Refresh weather')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B4D3E] dark:text-[#7FBFA7] hover:opacity-80 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{pickText(lang, 'تحديث', 'Refresh')}</span>
            </button>
          </div>

          {loading && !weather ? (
            <div className="py-12 text-center text-sm text-[#6B6054] dark:text-[#A99C8E]">
              {pickText(lang, 'جارٍ جلب بيانات الطقس الحية...', 'Loading live weather data...')}
            </div>
          ) : error && !weather ? (
            <div className="py-10 text-sm text-[#8F5A2B] dark:text-[#D9A773]">{error}</div>
          ) : weather ? (
            <>
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-4">
                  <div className="text-[#8F5A2B] dark:text-[#D9A773]">
                    {renderWeatherIcon(weather.conditionCode, 'w-14 h-14')}
                  </div>
                  <div className="font-mono-tabular text-6xl font-bold text-[#1E1915] dark:text-[#F2ECE3] leading-none">
                    {weather.temperatureC}°
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="font-display text-2xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
                    {isRtl ? weather.conditionTextAr : weather.conditionTextEn}
                  </p>
                  <p className="text-sm text-[#5C5248] dark:text-[#B8ACA0]">
                    {pickText(lang, 'الإحساس الحراري:', 'Feels like:')}{' '}
                    <span className="font-mono-tabular font-medium">{weather.feelsLikeC}°C</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 pt-6 border-t border-[#DFD6C7] dark:border-[#2E2924]">
                <div className="flex items-center gap-3">
                  <Droplets className="w-5 h-5 text-[#1B4D3E] dark:text-[#7FBFA7] shrink-0" />
                  <div>
                    <p className="text-xs text-[#6B6054] dark:text-[#A99C8E]">
                      {pickText(lang, 'الرطوبة', 'Humidity')}
                    </p>
                    <p className="font-mono-tabular text-lg font-semibold text-[#1E1915] dark:text-[#F2ECE3]">
                      {weather.humidityPercent}%
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Wind className="w-5 h-5 text-[#1B4D3E] dark:text-[#7FBFA7] shrink-0" />
                  <div>
                    <p className="text-xs text-[#6B6054] dark:text-[#A99C8E]">
                      {pickText(lang, 'الرياح', 'Wind')}
                    </p>
                    <p className="font-mono-tabular text-lg font-semibold text-[#1E1915] dark:text-[#F2ECE3]">
                      {weather.windKmh} {pickText(lang, 'كم/س', 'km/h')}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Sun className="w-5 h-5 text-[#8F5A2B] dark:text-[#D9A773] shrink-0" />
                  <div>
                    <p className="text-xs text-[#6B6054] dark:text-[#A99C8E]">
                      {pickText(lang, 'مؤشر UV', 'UV Index')}
                    </p>
                    <p className="font-mono-tabular text-lg font-semibold text-[#1E1915] dark:text-[#F2ECE3]">
                      {weather.uvIndex !== null ? weather.uvIndex : '—'}
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Live Riyadh Time & Dates */}
        <div className="lg:col-span-5 border border-[#E5DDD0] dark:border-[#2E2924] bg-[#FAF8F4] dark:bg-[#191613] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#6B6054] dark:text-[#A99C8E] mb-3">
              {pickText(lang, 'الوقت الحالي في رياض الخبراء (بتوقيت المملكة)', 'Current Local Time (Saudi Arabia)')}
            </p>
            <div className="font-mono-tabular text-4xl sm:text-5xl font-bold tracking-tight text-[#1B4D3E] dark:text-[#7FBFA7]" dir="ltr">
              {riyadhTime}
            </div>
          </div>

          <div className="space-y-4 pt-6 border-t border-[#E5DDD0] dark:border-[#2E2924]">
            <div>
              <p className="text-xs text-[#6B6054] dark:text-[#A99C8E] mb-1">
                {pickText(lang, 'التاريخ الهجري (أم القرى)', 'Hijri Date (Umm al-Qura)')}
              </p>
              <p className="font-display text-2xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
                {riyadhHijriDate}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B6054] dark:text-[#A99C8E] mb-1">
                {pickText(lang, 'التاريخ الميلادي', 'Gregorian Date')}
              </p>
              <p className="text-base font-medium text-[#3B332C] dark:text-[#DFD5C8]">
                {riyadhGregDate}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Day Forecast */}
      {weather && weather.dailyForecast.length > 0 && (
        <section className="space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
            {pickText(lang, 'توقعات الأيام القادمة', '5-Day Forecast')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 border-t border-b border-[#E5DDD0] dark:border-[#2E2924] divide-y sm:divide-y-0 sm:divide-x divide-[#E5DDD0] dark:divide-[#2E2924]">
            {weather.dailyForecast.map((day) => (
              <div key={day.date} className="p-5 flex flex-col gap-3">
                <p className="text-xs font-medium text-[#6B6054] dark:text-[#A99C8E]">
                  {formatDayLabel(day.date)}
                </p>
                <div className="text-[#8F5A2B] dark:text-[#D9A773]">
                  {renderWeatherIcon(day.conditionCode, 'w-7 h-7')}
                </div>
                <p className="text-xs text-[#4D443B] dark:text-[#CFC4B6]">
                  {isRtl ? day.conditionTextAr : day.conditionTextEn}
                </p>
                <div className="font-mono-tabular text-sm flex items-center gap-2 pt-1">
                  <span className="font-semibold text-[#1E1915] dark:text-[#F2ECE3]">{day.maxC}°</span>
                  <span className="text-[#8C8073] dark:text-[#8E8275]">{day.minC}°</span>
                </div>
                {day.precipitationChance !== null && day.precipitationChance > 0 && (
                  <p className="text-[11px] font-mono-tabular text-[#1B4D3E] dark:text-[#7FBFA7]">
                    {pickText(lang, 'احتمال أمطار', 'Rain')} {day.precipitationChance}%
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bidirectional Hijri <-> Gregorian Converter */}
      <section className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#FAF8F4] dark:bg-[#191613] p-6 sm:p-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#2E2924] pb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
              {t.converterHeading}
            </h2>
            <p className="text-sm text-[#6B6054] dark:text-[#A99C8E] mt-1">
              {pickText(
                lang,
                'تحويل دقيق متوافق مع تقويم أم القرى المعتمد في المملكة العربية السعودية.',
                'Accurate bidirectional conversion aligned with the Umm al-Qura calendar.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMode((prev) => (prev === 'g2h' ? 'h2g' : 'g2h'))}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-[#D2C7B5] dark:border-[#3A332C] text-[#1E1915] dark:text-[#F2ECE3] hover:bg-[#F2EDE4] dark:hover:bg-[#24201C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>{mode === 'g2h' ? t.hijriToGreg : t.gregToHijri}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            {mode === 'g2h' ? (
              <div>
                <label className="block text-xs font-medium text-[#5C5248] dark:text-[#B8ACA0] mb-2">
                  {t.gregToHijri}
                </label>
                <input
                  type="date"
                  value={gregInput}
                  onChange={(e) => setGregInput(e.target.value)}
                  className="w-full px-4 py-3 text-base font-mono-tabular border border-[#D2C7B5] dark:border-[#3A332C] bg-white dark:bg-[#141210] text-[#1E1915] dark:text-[#F2ECE3] focus:outline-none focus:border-[#1B4D3E] dark:focus:border-[#7FBFA7]"
                />
              </div>
            ) : (
              <div>
                <p className="text-xs font-medium text-[#5C5248] dark:text-[#B8ACA0] mb-2">
                  {t.hijriToGreg}
                </p>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#6B6054] dark:text-[#A99C8E] mb-1">
                      {pickText(lang, 'اليوم', 'Day')}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={hijriDay}
                      onChange={(e) => setHijriDay(Number(e.target.value))}
                      className="w-full px-3 py-3 text-base font-mono-tabular border border-[#D2C7B5] dark:border-[#3A332C] bg-white dark:bg-[#141210] text-[#1E1915] dark:text-[#F2ECE3] focus:outline-none focus:border-[#1B4D3E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6054] dark:text-[#A99C8E] mb-1">
                      {pickText(lang, 'الشهر', 'Month')}
                    </label>
                    <select
                      value={hijriMonth}
                      onChange={(e) => setHijriMonth(Number(e.target.value))}
                      className="w-full px-3 py-3 text-sm border border-[#D2C7B5] dark:border-[#3A332C] bg-white dark:bg-[#141210] text-[#1E1915] dark:text-[#F2ECE3] focus:outline-none focus:border-[#1B4D3E]"
                    >
                      {(isRtl ? HIJRI_MONTHS_AR : HIJRI_MONTHS_EN).map((name, idx) => (
                        <option key={name} value={idx + 1}>
                          {idx + 1} - {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6054] dark:text-[#A99C8E] mb-1">
                      {pickText(lang, 'السنة الهجرية', 'Hijri Year')}
                    </label>
                    <input
                      type="number"
                      min={1300}
                      max={1600}
                      value={hijriYear}
                      onChange={(e) => setHijriYear(Number(e.target.value))}
                      className="w-full px-3 py-3 text-base font-mono-tabular border border-[#D2C7B5] dark:border-[#3A332C] bg-white dark:bg-[#141210] text-[#1E1915] dark:text-[#F2ECE3] focus:outline-none focus:border-[#1B4D3E]"
                    />
                  </div>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleConvert}
              className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium bg-[#1B4D3E] text-white hover:bg-[#11352A] transition-colors cursor-pointer"
            >
              {t.convertBtn}
            </button>
          </div>

          <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-s border-[#E5DDD0] dark:border-[#2E2924] pt-6 lg:pt-0 lg:ps-8">
            <p className="text-xs font-medium text-[#6B6054] dark:text-[#A99C8E] mb-2">
              {pickText(lang, 'النتيجة المقابلة', 'Converted Result')}
            </p>
            {convertedResult ? (
              <div className="space-y-1">
                <p className="font-display text-3xl font-bold text-[#1B4D3E] dark:text-[#7FBFA7]">
                  {convertedResult.primary}
                </p>
                <p className="text-sm font-mono-tabular text-[#6B6054] dark:text-[#A99C8E]">
                  {convertedResult.secondary}
                </p>
              </div>
            ) : (
              <p className="text-sm text-[#6B6054] dark:text-[#A99C8E]">—</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
