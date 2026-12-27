export const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

export const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  'Rabi Al-Awwal',
  'Rabi Al-Thani',
  'Jumada Al-Ula',
  'Jumada Al-Akhirah',
  'Rajab',
  'Shaban',
  'Ramadan',
  'Shawwal',
  'Dhu Al-Qadah',
  'Dhu Al-Hijjah',
];

/**
 * Astronomical tabular Islamic <-> Gregorian conversion using Julian Day Numbers (JDN).
 * Reliable offline and consistent across all browsers.
 */
function gregorianToJdn(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

function jdnToGregorian(jdn: number): { year: number; month: number; day: number } {
  const a = jdn + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { year, month, day };
}

function islamicToJdn(year: number, month: number, day: number): number {
  return (
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    1948440 -
    1
  );
}

function jdnToIslamic(jdn: number): { year: number; month: number; day: number } {
  const jd = Math.floor(jdn) + 0.5;
  const year = Math.floor((30 * (jd - 1948439.5) + 10646) / 10631);
  const month = Math.min(
    12,
    Math.ceil((jd - (29 + islamicToJdn(year, 1, 1) + 0.5)) / 29.5) + 1
  );
  const day = Math.round(jd - (islamicToJdn(year, month, 1) + 0.5)) + 1;
  return { year, month: Math.max(1, Math.min(12, month)), day: Math.max(1, Math.min(30, day)) };
}

export function convertGregorianToHijri(
  year: number,
  month: number,
  day: number
): { year: number; month: number; day: number; formattedAr: string; formattedEn: string } {
  // Prefer browser Intl Umm al-Qura calendar when valid
  try {
    const dt = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'Asia/Riyadh',
    }).formatToParts(dt);
    const hDay = Number(parts.find((p) => p.type === 'day')?.value);
    const hMonth = Number(parts.find((p) => p.type === 'month')?.value);
    const hYear = Number(parts.find((p) => p.type === 'year')?.value);
    if (hDay && hMonth && hYear) {
      return {
        year: hYear,
        month: hMonth,
        day: hDay,
        formattedAr: `${hDay} ${HIJRI_MONTHS_AR[hMonth - 1]} ${hYear}هـ`,
        formattedEn: `${hDay} ${HIJRI_MONTHS_EN[hMonth - 1]} ${hYear} AH`,
      };
    }
  } catch {
    // Fallback to JDN formula below
  }

  const jdn = gregorianToJdn(year, month, day);
  const isl = jdnToIslamic(jdn);
  return {
    ...isl,
    formattedAr: `${isl.day} ${HIJRI_MONTHS_AR[isl.month - 1]} ${isl.year}هـ`,
    formattedEn: `${isl.day} ${HIJRI_MONTHS_EN[isl.month - 1]} ${isl.year} AH`,
  };
}

export function convertHijriToGregorian(
  hYear: number,
  hMonth: number,
  hDay: number
): { year: number; month: number; day: number; iso: string; formattedAr: string; formattedEn: string } {
  // Start with tabular estimate, then refine using Intl Umm al-Qura for 1-day precision
  const approxJdn = islamicToJdn(hYear, hMonth, hDay);
  let best = jdnToGregorian(approxJdn);

  try {
    for (let offset = -3; offset <= 3; offset++) {
      const candidate = jdnToGregorian(approxJdn + offset);
      const check = convertGregorianToHijri(candidate.year, candidate.month, candidate.day);
      if (check.year === hYear && check.month === hMonth && check.day === hDay) {
        best = candidate;
        break;
      }
    }
  } catch {
    // Keep tabular best
  }

  const dt = new Date(Date.UTC(best.year, best.month - 1, best.day, 12, 0, 0));
  const iso = `${best.year}-${String(best.month).padStart(2, '0')}-${String(best.day).padStart(2, '0')}`;
  return {
    ...best,
    iso,
    formattedAr: new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Riyadh',
    }).format(dt),
    formattedEn: new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Riyadh',
    }).format(dt),
  };
}

export function getRiyadhTodayIso(): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Asia/Riyadh',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

export function daysUntilDate(targetIso: string): number {
  const todayIso = getRiyadhTodayIso();
  const t0 = Date.parse(`${todayIso}T00:00:00Z`);
  const t1 = Date.parse(`${targetIso}T00:00:00Z`);
  return Math.round((t1 - t0) / (1000 * 60 * 60 * 24));
}

export function formatShortDate(iso: string, isAr: boolean): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat(isAr ? 'ar-SA-u-ca-gregory-nu-latn' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Riyadh',
  }).format(dt);
}
