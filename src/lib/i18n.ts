import type { LanguageCode } from '../types/encyclopedia';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  dir: 'rtl' | 'ltr';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'ur', label: 'اردو', dir: 'rtl' },
  { code: 'tr', label: 'Türkçe', dir: 'ltr' },
  { code: 'id', label: 'Indonesia', dir: 'ltr' },
];

export interface UiStrings {
  brandShort: string;
  navHistory: string;
  navNeighborhoods: string;
  navLandmarks: string;
  navEvents: string;
  navFigures: string;
  navWeatherCalendar: string;
  navAssistant: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  statPopulation: string;
  statHealthyCity: string;
  statDistance: string;
  statCoordinates: string;
  featuredLandmarks: string;
  upcomingEvents: string;
  archivedEvents: string;
  viewAll: string;
  exploreSections: string;
  photoGallery: string;
  photoSourceLabel: string;
  noVerifiedPhoto: string;
  noVerifiedPhotoHint: string;
  openInMaps: string;
  getDirections: string;
  nearbyServices: string;
  allCategories: string;
  historicalQuarters: string;
  modernDistricts: string;
  centersAndVillages: string;
  historyHeading: string;
  historyLead: string;
  figuresHeading: string;
  figuresLead: string;
  weatherHeading: string;
  converterHeading: string;
  hijriToGreg: string;
  gregToHijri: string;
  convertBtn: string;
  calendarHeading: string;
  assistantHeading: string;
  assistantSubtitle: string;
  assistantPlaceholder: string;
  assistantSend: string;
  adminLink: string;
  lightMode: string;
  darkMode: string;
  backToList: string;
  sourcePrefix: string;
  copyright: string;
}

const AR: UiStrings = {
  brandShort: 'رياض الخبراء',
  navHistory: 'التاريخ',
  navNeighborhoods: 'الأحياء',
  navLandmarks: 'المعالم',
  navEvents: 'الفعاليات',
  navFigures: 'الشخصيات البارزة',
  navWeatherCalendar: 'الطقس والتقويم',
  navAssistant: 'المساعد الذكي',
  heroEyebrow: 'منطقة القصيم · المملكة العربية السعودية',
  heroTitle: 'موسوعة رياض الخبراء والخبراء السياحية والتراثية',
  heroSubtitle:
    'مرجع موثق يحتفي بتاريخ بلدة الخبراء التراثية ذات التخطيط الدائري الفريد، وأحياء رياض الخبراء ومعالمها الطبيعية والزراعية بصور حقيقية وخرائط تفاعلية.',
  heroPrimaryCta: 'استكشف المعالم التراثية',
  heroSecondaryCta: 'خطط زيارتك بالمساعد الذكي',
  statPopulation: 'نسمة (تعداد 2022)',
  statHealthyCity: 'اعتماد مدينة صحية (WHO)',
  statDistance: 'كم غرب بريدة',
  statCoordinates: 'الإحداثيات الجغرافية',
  featuredLandmarks: 'أبرز المعالم السياحية والتراثية',
  upcomingEvents: 'الفعاليات الحالية والقادمة',
  archivedEvents: 'أرشيف الفعاليات المنتهية',
  viewAll: 'عرض الكل',
  exploreSections: 'أقسام الموسوعة',
  photoGallery: 'معرض الصور الحقيقية الموثقة',
  photoSourceLabel: 'المصدر',
  noVerifiedPhoto: 'صورة حقيقية غير متوفرة حالياً',
  noVerifiedPhotoHint: 'تلتزم الموسوعة بعدم استخدام صور خيالية أو غير موثقة للمعالم الحقيقية.',
  openInMaps: 'فتح في خرائط Google',
  getDirections: 'الاتجاهات',
  nearbyServices: 'الخدمات القريبة على الخريطة',
  allCategories: 'الكل',
  historicalQuarters: 'الأحياء التاريخية',
  modernDistricts: 'الأحياء الحديثة',
  centersAndVillages: 'المراكز والقرى التابعة',
  historyHeading: 'التاريخ والتراث العمراني',
  historyLead: 'محطات التاريخ والتراث الموثقة لمحافظة رياض الخبراء والخبراء.',
  figuresHeading: 'الشخصيات البارزة',
  figuresLead: 'أعلام وشخصيات بارزة في تاريخ ونهضة محافظة رياض الخبراء والخبراء.',
  weatherHeading: 'الطقس والوقت والتاريخ',
  converterHeading: 'محوّل التاريخ الهجري والميلادي',
  hijriToGreg: 'من هجري إلى ميلادي',
  gregToHijri: 'من ميلادي إلى هجري',
  convertBtn: 'تحويل التاريخ',
  calendarHeading: 'التقويم والمناسبات الوطنية والإسلامية',
  assistantHeading: 'المساعد السياحي الذكي',
  assistantSubtitle: 'اسأل عن التاريخ والمعالم والفعاليات أو اطلب جدولاً سياحياً مخصصاً لزيارة رياض الخبراء والخبراء.',
  assistantPlaceholder: 'مثال: خطط لي رحلة ليوم واحد في بلدة الخبراء التراثية...',
  assistantSend: 'إرسال',
  adminLink: 'بوابة الإدارة',
  lightMode: 'الوضع النهاري',
  darkMode: 'الوضع الليلي',
  backToList: 'العودة إلى القائمة',
  sourcePrefix: 'المصدر الموثق',
  copyright: 'الموسوعة السياحية والتراثية لمحافظة رياض الخبراء والخبراء – منطقة القصيم',
};

const EN: UiStrings = {
  brandShort: 'Riyad Al-Khabra',
  navHistory: 'History',
  navNeighborhoods: 'Districts',
  navLandmarks: 'Landmarks',
  navEvents: 'Events',
  navFigures: 'Notable Figures',
  navWeatherCalendar: 'Weather & Dates',
  navAssistant: 'Travel Guide',
  heroEyebrow: 'Al-Qassim Region · Kingdom of Saudi Arabia',
  heroTitle: 'Riyad Al-Khabra & Al-Khabra Heritage Encyclopedia',
  heroSubtitle:
    'A verified digital reference celebrating the circular mud-brick town of Al-Khabra, the neighborhoods of Riyad Al-Khabra, live maps, and documented photography.',
  heroPrimaryCta: 'Explore Landmarks',
  heroSecondaryCta: 'Plan with AI Guide',
  statPopulation: 'Residents (2022 Census)',
  statHealthyCity: 'WHO Healthy City',
  statDistance: 'km West of Buraidah',
  statCoordinates: 'Coordinates',
  featuredLandmarks: 'Featured Heritage & Tourism Landmarks',
  upcomingEvents: 'Active & Upcoming Events',
  archivedEvents: 'Archived Past Events',
  viewAll: 'View all',
  exploreSections: 'Encyclopedia Sections',
  photoGallery: 'Verified Real Photography Archive',
  photoSourceLabel: 'Source',
  noVerifiedPhoto: 'No verified photograph available yet',
  noVerifiedPhotoHint: 'We never substitute real landmarks with synthetic imagery.',
  openInMaps: 'Open in Google Maps',
  getDirections: 'Directions',
  nearbyServices: 'Nearby Services',
  allCategories: 'All',
  historicalQuarters: 'Historical Quarters',
  modernDistricts: 'Modern Districts',
  centersAndVillages: 'Centers & Villages',
  historyHeading: 'History & Urban Heritage',
  historyLead: 'Documented historical milestones of Riyad Al-Khabra and Al-Khabra.',
  figuresHeading: 'Prominent Figures',
  figuresLead: 'Notable scholars, leaders, and influential figures from Riyad Al-Khabra and Al-Khabra.',
  weatherHeading: 'Live Weather, Time & Date',
  converterHeading: 'Hijri ↔ Gregorian Date Converter',
  hijriToGreg: 'Hijri to Gregorian',
  gregToHijri: 'Gregorian to Hijri',
  convertBtn: 'Convert',
  calendarHeading: 'Saudi National & Islamic Calendar',
  assistantHeading: 'Smart Tourism Assistant',
  assistantSubtitle: 'Ask verified questions about heritage, landmarks, events, or build a custom Al-Khabra itinerary.',
  assistantPlaceholder: 'Example: Plan a half-day heritage itinerary in Al-Khabra...',
  assistantSend: 'Send',
  adminLink: 'Admin Portal',
  lightMode: 'Light mode',
  darkMode: 'Dark mode',
  backToList: 'Back to list',
  sourcePrefix: 'Source',
  copyright: 'Riyad Al-Khabra & Al-Khabra Tourism & Heritage Encyclopedia – Al-Qassim',
};

const FR: UiStrings = {
  ...EN,
  brandShort: 'Riyad Al-Khabra',
  navHistory: 'Histoire',
  navNeighborhoods: 'Quartiers',
  navLandmarks: 'Monuments',
  navEvents: 'Événements',
  navWeatherCalendar: 'Météo & Dates',
  navAssistant: 'Guide IA',
  heroEyebrow: 'Région d’Al-Qassim · Arabie saoudite',
  heroTitle: 'Encyclopédie de Riyad Al-Khabra et Al-Khabra',
  heroSubtitle: 'Référence vérifiée dédiée au village patrimonial circulaire en pisé, ses quartiers, cartes et archives photographiques réelles.',
  heroPrimaryCta: 'Découvrir les monuments',
  heroSecondaryCta: 'Planifier avec l’assistant',
  upcomingEvents: 'Événements en cours et à venir',
  archivedEvents: 'Archives des événements passés',
  assistantSend: 'Envoyer',
  backToList: 'Retour',
};

const UR: UiStrings = {
  ...AR,
  brandShort: 'ریاض الخبراء',
  navHistory: 'تاریخ',
  navNeighborhoods: 'محلے',
  navLandmarks: 'مقامات',
  navEvents: 'تقریبات',
  navWeatherCalendar: 'موسم و تقویم',
  navAssistant: 'ذہین رہنما',
  heroEyebrow: 'القصیم ریجن · مملکت سعودی عرب',
  heroTitle: 'ریاض الخبراء اور الخبراء سیاحتی و ثقافتی انسائیکلوپیڈیا',
  heroPrimaryCta: 'تاریخی مقامات دیکھیں',
  heroSecondaryCta: 'سفر کا منصوبہ بنائیں',
  assistantSend: 'بھیجیں',
  backToList: 'واپس',
};

const TR: UiStrings = {
  ...EN,
  brandShort: 'Riyad El-Habra',
  navHistory: 'Tarih',
  navNeighborhoods: 'Mahalleler',
  navLandmarks: 'Eserler',
  navEvents: 'Etkinlikler',
  navWeatherCalendar: 'Hava & Takvim',
  navAssistant: 'Akıllı Rehber',
  heroEyebrow: 'El-Kasım Bölgesi · Suudi Arabistan',
  heroTitle: 'Riyad El-Habra ve El-Habra Kültür Ansiklopedisi',
  heroPrimaryCta: 'Mekanları Keşfet',
  heroSecondaryCta: 'Gezi Planla',
  assistantSend: 'Gönder',
  backToList: 'Listeye dön',
};

const ID: UiStrings = {
  ...EN,
  brandShort: 'Riyad Al-Khabra',
  navHistory: 'Sejarah',
  navNeighborhoods: 'Kawasan',
  navLandmarks: 'Destinasi',
  navEvents: 'Acara',
  navWeatherCalendar: 'Cuaca & Kalender',
  navAssistant: 'Panduan AI',
  heroEyebrow: 'Wilayah Al-Qassim · Arab Saudi',
  heroTitle: 'Ensiklopedia Wisata & Warisan Riyad Al-Khabra',
  heroPrimaryCta: 'Jelajahi Destinasi',
  heroSecondaryCta: 'Rencanakan Perjalanan',
  assistantSend: 'Kirim',
  backToList: 'Kembali',
};

const DICTIONARIES: Record<LanguageCode, UiStrings> = {
  ar: AR,
  en: EN,
  fr: FR,
  ur: UR,
  tr: TR,
  id: ID,
};

export function getUiStrings(lang: LanguageCode): UiStrings {
  return DICTIONARIES[lang] ?? AR;
}

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ar' || lang === 'ur';
}

export function pickText(lang: LanguageCode, ar: string, en: string): string {
  return lang === 'ar' || lang === 'ur' ? ar : en;
}
