export type LanguageCode = 'ar' | 'en' | 'fr' | 'ur' | 'tr' | 'id';

export type LandmarkCategory =
  | 'heritage'
  | 'mosque'
  | 'market'
  | 'nature'
  | 'park'
  | 'boulevard';

export type NeighborhoodType = 'historical' | 'modern' | 'center';

export type EventCategory = 'heritage' | 'dates' | 'cultural' | 'national' | 'seasonal';

export type OccasionKind = 'national' | 'islamic' | 'regional';

export interface Landmark {
  id: string;
  nameAr: string;
  nameEn: string;
  category: LandmarkCategory;
  summaryAr: string;
  summaryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  era?: string;
  lat: number;
  lng: number;
  imageUrl?: string;
  imageSource?: string;
  imageSourceUrl?: string;
  imageRights?: string;
  sourceName?: string;
  sourceUrl?: string;
  featured?: boolean;
}

export interface Neighborhood {
  id: string;
  nameAr: string;
  nameEn: string;
  type: NeighborhoodType;
  summaryAr: string;
  summaryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  lat: number;
  lng: number;
  imageUrl?: string;
  imageSource?: string;
  imageSourceUrl?: string;
  sourceUrl?: string;
}

export interface EventItem {
  id: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  locationAr?: string;
  locationEn?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  hours?: string;
  organizer?: string;
  category: EventCategory;
  imageUrl?: string;
  imageSource?: string;
  imageSourceUrl?: string;
  lat?: number;
  lng?: number;
}

export interface HistoryEntry {
  id: string;
  yearLabelAr: string;
  yearLabelEn: string;
  sortOrder: number;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  sourceName?: string;
  sourceUrl?: string;
  imageUrl?: string;
  imageSource?: string;
}

export interface PhotoAsset {
  id: string;
  titleAr: string;
  titleEn: string;
  url: string;
  sourceName: string;
  sourceUrl: string;
  rights?: string;
  subject?: string;
  verified: boolean;
}

export interface OccasionItem {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  kind: OccasionKind;
  calendarSystem: 'gregorian' | 'hijri';
  dateLabelAr: string;
  dateLabelEn: string;
  nextDateGregorian: string; // YYYY-MM-DD
}

export interface FigureItem {
  id: string;
  nameAr: string;
  nameEn: string;
  roleAr: string;
  roleEn: string;
  eraAr?: string;
  eraEn?: string;
  bioAr: string;
  bioEn: string;
  imageUrl?: string;
  imageSource?: string;
  imageSourceUrl?: string;
  sourceName?: string;
  sourceUrl?: string;
}

export interface WeatherData {
  source: 'google_weather' | 'open_meteo';
  sourceLabel: string;
  observedAt: string;
  temperatureC: number;
  feelsLikeC: number;
  humidityPercent: number;
  windKmh: number;
  uvIndex: number | null;
  conditionTextAr: string;
  conditionTextEn: string;
  conditionCode: string;
  isDaytime: boolean;
  dailyForecast: Array<{
    date: string;
    maxC: number;
    minC: number;
    conditionCode: string;
    conditionTextAr: string;
    conditionTextEn: string;
    precipitationChance: number | null;
  }>;
}

export type ActiveView =
  | 'home'
  | 'history'
  | 'neighborhoods'
  | 'landmarks'
  | 'events'
  | 'figures'
  | 'weather'
  | 'assistant'
  | 'calendar'
  | 'admin';
