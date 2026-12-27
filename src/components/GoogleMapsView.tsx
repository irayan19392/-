import {
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../types/encyclopedia';
import { getUiStrings } from '../lib/i18n';

export interface MapMarkerItem {
  id: string;
  title: string;
  subtitle?: string;
  lat: number;
  lng: number;
  color?: string;
}

interface NearbyServiceResult {
  id: string;
  name: string;
  address?: string;
  rating?: number;
  lat: number;
  lng: number;
  mapsUri?: string;
  typeLabel: string;
}

type ServiceCategory =
  | 'restaurant'
  | 'cafe'
  | 'mosque'
  | 'school'
  | 'park'
  | 'shopping_mall';

const SERVICE_OPTIONS: Array<{
  key: ServiceCategory;
  labelAr: string;
  labelEn: string;
  queryText: string;
}> = [
  { key: 'restaurant', labelAr: 'المطاعم', labelEn: 'Restaurants', queryText: 'restaurant' },
  { key: 'cafe', labelAr: 'المقاهي', labelEn: 'Cafés', queryText: 'cafe' },
  { key: 'mosque', labelAr: 'المساجد', labelEn: 'Mosques', queryText: 'mosque' },
  { key: 'school', labelAr: 'المدارس', labelEn: 'Schools', queryText: 'school' },
  { key: 'park', labelAr: 'الحدائق', labelEn: 'Parks', queryText: 'park' },
  { key: 'shopping_mall', labelAr: 'المتاجر', labelEn: 'Shops', queryText: 'store' },
];

interface MarkerWithPopupProps {
  item: MapMarkerItem;
  isSelected: boolean;
  onSelect: () => void;
  lang: LanguageCode;
}

function MarkerWithPopup({ item, isSelected, onSelect, lang }: MarkerWithPopupProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const t = getUiStrings(lang);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: item.lat, lng: item.lng }}
        title={item.title}
        onClick={onSelect}
      >
        <Pin
          background={isSelected ? '#8F5A2B' : item.color || '#1B4D3E'}
          borderColor="#FAF8F4"
          glyphColor="#FAF8F4"
          scale={isSelected ? 1.2 : 1.0}
        />
      </AdvancedMarker>
      {isSelected && marker && (
        <InfoWindow anchor={marker} onCloseClick={onSelect} maxWidth={240}>
          <div className="text-[#1E1915] p-1" dir={lang === 'ar' || lang === 'ur' ? 'rtl' : 'ltr'}>
            <p className="font-semibold text-sm leading-snug">{item.title}</p>
            {item.subtitle && (
              <p className="text-xs text-[#5C5248] mt-1 leading-relaxed">{item.subtitle}</p>
            )}
            <div className="mt-2 flex items-center gap-3 text-xs font-medium">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#1B4D3E] underline"
              >
                {t.openInMaps}
              </a>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#8F5A2B] underline"
              >
                {t.getDirections}
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface MapViewportSyncProps {
  centerLat: number;
  centerLng: number;
  zoom: number;
}

function MapViewportSync({ centerLat, centerLng, zoom }: MapViewportSyncProps) {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    map.panTo({ lat: centerLat, lng: centerLng });
    map.setZoom(zoom);
  }, [map, centerLat, centerLng, zoom]);
  return null;
}

interface GoogleMapsViewProps {
  centerLat: number;
  centerLng: number;
  zoom?: number;
  markers: MapMarkerItem[];
  lang: LanguageCode;
  heightClass?: string;
  enableNearbySearch?: boolean;
  onMarkerClick?: (id: string) => void;
}

export function GoogleMapsView({
  centerLat,
  centerLng,
  zoom = 14,
  markers,
  lang,
  heightClass = 'h-[400px]',
  enableNearbySearch = false,
  onMarkerClick,
}: GoogleMapsViewProps) {
  const t = getUiStrings(lang);
  const isRtl = lang === 'ar' || lang === 'ur';
  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const placesLib = useMapsLibrary('places');

  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(
    markers.length === 1 ? markers[0].id : null
  );
  const [activeService, setActiveService] = useState<ServiceCategory | null>(null);
  const [services, setServices] = useState<NearbyServiceResult[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [serviceError, setServiceError] = useState<string | null>(null);
  const lastSearchKeyRef = useRef<string>('');

  useEffect(() => {
    if (!enableNearbySearch || !activeService || !placesLib) {
      return;
    }

    const requestKey = `${activeService}:${centerLat.toFixed(4)}:${centerLng.toFixed(4)}:${lang}`;
    if (lastSearchKeyRef.current === requestKey) {
      return;
    }
    lastSearchKeyRef.current = requestKey;

    let cancelled = false;
    setLoadingServices(true);
    setServiceError(null);

    const opt = SERVICE_OPTIONS.find((s) => s.key === activeService);
    const serviceLabel = opt ? (isRtl ? opt.labelAr : opt.labelEn) : activeService;

    const runSearch = async () => {
      try {
        const { Place } = placesLib;
        const response = await Place.searchNearby({
          fields: ['id', 'displayName', 'location', 'formattedAddress', 'rating', 'googleMapsURI'],
          locationRestriction: {
            center: { lat: centerLat, lng: centerLng },
            radius: 3000,
          },
          includedPrimaryTypes: [activeService],
          maxResultCount: 8,
          language: isRtl ? 'ar' : 'en',
        });

        if (cancelled) return;
        const mapped: NearbyServiceResult[] = [];
        for (const p of response.places ?? []) {
          const loc = p.location;
          if (!loc) continue;
          mapped.push({
            id: p.id || `${p.displayName}-${loc.lat()}`,
            name: p.displayName || serviceLabel,
            address: p.formattedAddress ?? undefined,
            rating: typeof p.rating === 'number' ? p.rating : undefined,
            lat: typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat),
            lng: typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng),
            mapsUri: p.googleMapsURI ?? undefined,
            typeLabel: serviceLabel,
          });
        }
        setServices(mapped);
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('429') || msg.includes('OVER_QUERY_LIMIT') || msg.includes('RESOURCE_EXHAUSTED')) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setServiceError(
          isRtl
            ? 'تعذر تحميل الخدمات القريبة حالياً. يمكنك فتح الموقع مباشرة في خرائط Google.'
            : 'Unable to load nearby services right now. You can open the location directly in Google Maps.'
        );
        setServices([]);
      } finally {
        if (!cancelled) setLoadingServices(false);
      }
    };

    void runSearch();
    return () => {
      cancelled = true;
    };
  }, [activeService, centerLat, centerLng, enableNearbySearch, isRtl, lang, placesLib]);

  const directMapsUrl = `https://www.google.com/maps/search/?api=1&query=${centerLat},${centerLng}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${centerLat},${centerLng}`;

  if (!mapsApiKey) {
    return (
      <div className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4] dark:bg-[#1C1916] p-6 text-center rounded-sm">
        <MapPin className="w-6 h-6 mx-auto text-[#8F5A2B] mb-2" />
        <p className="text-sm text-[#3B332C] dark:text-[#E5DDD0]">
          {isRtl
            ? 'خرائط Google غير مفعلة بمفتاح API بعد.'
            : 'Google Maps API key is not configured yet.'}
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <a
            href={directMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-sm hover:bg-[#11352A] transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {t.openInMaps}
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {enableNearbySearch && (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-[#5C5248] dark:text-[#ABA093]">
            {t.nearbyServices}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {SERVICE_OPTIONS.map((opt) => {
              const active = activeService === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    lastSearchKeyRef.current = '';
                    setActiveService(active ? null : opt.key);
                    if (active) setServices([]);
                  }}
                  className={`px-3.5 py-2 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1B4D3E] text-white border-[#1B4D3E] dark:bg-[#236350] dark:border-[#236350]'
                      : 'bg-[#FAF8F4] dark:bg-[#1C1916] text-[#3B332C] dark:text-[#DFD5C8] border-[#D2C7B5] dark:border-[#3A332C] hover:border-[#1B4D3E]'
                  }`}
                >
                  {isRtl ? opt.labelAr : opt.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div
        className={`relative w-full ${heightClass} overflow-hidden border border-[#E5DDD0] dark:border-[#2E2924] bg-[#EFE9DD] dark:bg-[#1C1916]`}
      >
        <GoogleMap
          mapId="DEMO_MAP_ID"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          defaultCenter={{ lat: centerLat, lng: centerLng }}
          defaultZoom={zoom}
          gestureHandling="cooperative"
          style={{ width: '100%', height: '100%' }}
        >
          <MapViewportSync centerLat={centerLat} centerLng={centerLng} zoom={zoom} />
          {markers.map((m) => (
            <MarkerWithPopup
              key={m.id}
              item={m}
              isSelected={selectedMarkerId === m.id}
              onSelect={() => {
                setSelectedMarkerId((prev) => (prev === m.id ? null : m.id));
                onMarkerClick?.(m.id);
              }}
              lang={lang}
            />
          ))}
          {services.map((s) => (
            <MarkerWithPopup
              key={`svc-${s.id}`}
              item={{
                id: `svc-${s.id}`,
                title: s.name,
                subtitle: s.address || s.typeLabel,
                lat: s.lat,
                lng: s.lng,
                color: '#8F5A2B',
              }}
              isSelected={selectedMarkerId === `svc-${s.id}`}
              onSelect={() =>
                setSelectedMarkerId((prev) => (prev === `svc-${s.id}` ? null : `svc-${s.id}`))
              }
              lang={lang}
            />
          ))}
        </GoogleMap>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="font-mono-tabular text-xs text-[#6E6358] dark:text-[#A3988C]" dir="ltr">
          {centerLat.toFixed(4)}° N, {centerLng.toFixed(4)}° E
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={directMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#1B4D3E] text-[#1B4D3E] dark:border-[#7FBFA7] dark:text-[#7FBFA7] hover:bg-[#1B4D3E] hover:text-white dark:hover:bg-[#7FBFA7] dark:hover:text-[#141210] transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            {t.openInMaps}
          </a>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white hover:bg-[#11352A] transition-colors whitespace-nowrap shrink-0"
          >
            <Navigation className="w-3.5 h-3.5" />
            {t.getDirections}
          </a>
        </div>
      </div>

      {loadingServices && (
        <p className="text-xs text-[#6E6358] dark:text-[#A3988C]">
          {isRtl ? 'جارٍ البحث عن الخدمات القريبة من خرائط Google...' : 'Searching nearby Google Maps places...'}
        </p>
      )}

      {serviceError && (
        <p className="text-xs text-[#8F5A2B] dark:text-[#E2B07E]">{serviceError}</p>
      )}

      {activeService && !loadingServices && !serviceError && services.length > 0 && (
        <div className="border-t border-[#E5DDD0] dark:border-[#2E2924] pt-4">
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {services.map((svc) => (
              <li
                key={svc.id}
                className="flex items-start justify-between gap-3 py-2.5 border-b border-[#EFE9DD] dark:border-[#25201B]"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedMarkerId(`svc-${svc.id}`)}
                    className="text-sm font-medium text-[#1E1915] dark:text-[#F2ECE3] hover:text-[#1B4D3E] dark:hover:text-[#7FBFA7] text-start truncate block max-w-full cursor-pointer"
                  >
                    {svc.name}
                  </button>
                  {svc.address && (
                    <p className="text-xs text-[#6E6358] dark:text-[#A3988C] truncate mt-0.5">
                      {svc.address}
                    </p>
                  )}
                </div>
                <a
                  href={
                    svc.mapsUri ||
                    `https://www.google.com/maps/search/?api=1&query=${svc.lat},${svc.lng}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#1B4D3E] dark:text-[#7FBFA7] underline whitespace-nowrap shrink-0 mt-0.5"
                >
                  {t.getDirections}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeService && !loadingServices && !serviceError && services.length === 0 && (
        <p className="text-xs text-[#6E6358] dark:text-[#A3988C]">
          {isRtl
            ? 'لا توجد نتائج قريبة مسجلة في هذا التصنيف ضمن نطاق 3 كم.'
            : 'No places found in this category within 3 km.'}
        </p>
      )}
    </div>
  );
}
