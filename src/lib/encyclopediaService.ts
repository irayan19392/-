import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { VERIFIED_NEIGHBORHOODS, VERIFIED_PHOTOS } from '../data/verifiedData';
import type {
  EventItem,
  FigureItem,
  HistoryEntry,
  Landmark,
  Neighborhood,
  OccasionItem,
  PhotoAsset,
} from '../types/encyclopedia';
import { auth, db } from './firebase';

export interface EncyclopediaData {
  landmarks: Landmark[];
  neighborhoods: Neighborhood[];
  events: EventItem[];
  historyEntries: HistoryEntry[];
  figures: FigureItem[];
  photos: PhotoAsset[];
  occasions: OccasionItem[];
  source: 'local' | 'firestore' | 'baseline';
}

const LOCAL_STORAGE_KEY = 'rk_encyclopedia_user_data_v2';

/**
 * Neighborhoods and verified real photos of Al-Khabra / Riyad Al-Khabra are
 * pre-loaded as requested. Events, landmarks, history, prominent figures, and
 * occasions stay intentionally empty so the site owner can add them directly.
 */
export const INITIAL_DATA: EncyclopediaData = {
  landmarks: [],
  neighborhoods: VERIFIED_NEIGHBORHOODS,
  events: [],
  historyEntries: [],
  figures: [],
  photos: VERIFIED_PHOTOS,
  occasions: [],
  source: 'baseline',
};

function sanitizeId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function readLocalData(): EncyclopediaData {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return { ...INITIAL_DATA };
    const parsed = JSON.parse(raw) as Partial<EncyclopediaData>;
    return {
      landmarks: Array.isArray(parsed.landmarks) ? parsed.landmarks : [],
      neighborhoods: Array.isArray(parsed.neighborhoods)
        ? parsed.neighborhoods
        : VERIFIED_NEIGHBORHOODS,
      events: Array.isArray(parsed.events) ? parsed.events : [],
      historyEntries: Array.isArray(parsed.historyEntries)
        ? [...parsed.historyEntries].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
        : [],
      figures: Array.isArray(parsed.figures) ? parsed.figures : [],
      photos: Array.isArray(parsed.photos) ? parsed.photos : VERIFIED_PHOTOS,
      occasions: Array.isArray(parsed.occasions)
        ? [...parsed.occasions].sort((a, b) => a.nextDateGregorian.localeCompare(b.nextDateGregorian))
        : [],
      source: 'local',
    };
  } catch {
    return { ...INITIAL_DATA };
  }
}

function writeLocalData(next: EncyclopediaData): void {
  try {
    window.localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify({
        landmarks: next.landmarks,
        neighborhoods: next.neighborhoods,
        events: next.events,
        historyEntries: next.historyEntries,
        figures: next.figures,
        photos: next.photos,
        occasions: next.occasions,
      })
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function canWriteFirestore(): boolean {
  return Boolean(auth.currentUser);
}

async function trySyncToFirestore(
  colName: string,
  id: string,
  payload: Record<string, unknown>
): Promise<void> {
  if (!canWriteFirestore()) return;
  try {
    await setDoc(doc(db, colName, id), { ...payload, updatedAt: serverTimestamp() });
  } catch (err) {
    console.warn(`Cloud sync skipped for ${colName}/${id}:`, err);
  }
}

async function tryDeleteFromFirestore(colName: string, id: string): Promise<void> {
  if (!canWriteFirestore()) return;
  try {
    await deleteDoc(doc(db, colName, id));
  } catch (err) {
    console.warn(`Cloud delete skipped for ${colName}/${id}:`, err);
  }
}

export async function loadEncyclopediaData(): Promise<EncyclopediaData> {
  const local = readLocalData();

  try {
    const [lmSnap, nbSnap, evSnap, hiSnap, fiSnap, phSnap, ocSnap] = await Promise.all([
      getDocs(query(collection(db, 'landmarks'), limit(100))),
      getDocs(query(collection(db, 'neighborhoods'), limit(100))),
      getDocs(query(collection(db, 'events'), limit(100))),
      getDocs(query(collection(db, 'historyEntries'), limit(100))),
      getDocs(query(collection(db, 'figures'), limit(100))),
      getDocs(query(collection(db, 'photos'), limit(100))),
      getDocs(query(collection(db, 'occasions'), limit(100))),
    ]);

    const hasCloudData =
      !lmSnap.empty ||
      !nbSnap.empty ||
      !evSnap.empty ||
      !hiSnap.empty ||
      !fiSnap.empty ||
      !phSnap.empty ||
      !ocSnap.empty;

    if (!hasCloudData) {
      return local;
    }

    return {
      landmarks: lmSnap.empty
        ? local.landmarks
        : lmSnap.docs.map((d) => ({ ...(d.data() as Omit<Landmark, 'id'>), id: d.id })),
      neighborhoods: nbSnap.empty
        ? local.neighborhoods
        : nbSnap.docs.map((d) => ({ ...(d.data() as Omit<Neighborhood, 'id'>), id: d.id })),
      events: evSnap.empty
        ? local.events
        : evSnap.docs.map((d) => ({ ...(d.data() as Omit<EventItem, 'id'>), id: d.id })),
      historyEntries: hiSnap.empty
        ? local.historyEntries
        : hiSnap.docs
            .map((d) => ({ ...(d.data() as Omit<HistoryEntry, 'id'>), id: d.id }))
            .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
      figures: fiSnap.empty
        ? local.figures
        : fiSnap.docs.map((d) => ({ ...(d.data() as Omit<FigureItem, 'id'>), id: d.id })),
      photos: phSnap.empty
        ? local.photos
        : phSnap.docs.map((d) => ({ ...(d.data() as Omit<PhotoAsset, 'id'>), id: d.id })),
      occasions: ocSnap.empty
        ? local.occasions
        : ocSnap.docs
            .map((d) => ({ ...(d.data() as Omit<OccasionItem, 'id'>), id: d.id }))
            .sort((a, b) => a.nextDateGregorian.localeCompare(b.nextDateGregorian)),
      source: 'firestore',
    };
  } catch {
    return local;
  }
}

export async function saveLandmark(item: Landmark): Promise<string> {
  const id = sanitizeId(item.id || item.nameEn || item.nameAr);
  const record: Landmark = { ...item, id };
  const local = readLocalData();
  const nextList = [...local.landmarks.filter((x) => x.id !== id), record];
  writeLocalData({ ...local, landmarks: nextList, source: 'local' });

  const { id: _ignore, ...payload } = record;
  await trySyncToFirestore('landmarks', id, payload as Record<string, unknown>);
  return id;
}

export async function saveNeighborhood(item: Neighborhood): Promise<string> {
  const id = sanitizeId(item.id || item.nameEn || item.nameAr);
  const record: Neighborhood = { ...item, id };
  const local = readLocalData();
  const nextList = [...local.neighborhoods.filter((x) => x.id !== id), record];
  writeLocalData({ ...local, neighborhoods: nextList, source: 'local' });

  const { id: _ignore, ...payload } = record;
  await trySyncToFirestore('neighborhoods', id, payload as Record<string, unknown>);
  return id;
}

export async function saveEvent(item: EventItem): Promise<string> {
  const id = sanitizeId(item.id || item.titleEn || item.titleAr);
  const record: EventItem = { ...item, id };
  const local = readLocalData();
  const nextList = [...local.events.filter((x) => x.id !== id), record];
  writeLocalData({ ...local, events: nextList, source: 'local' });

  const { id: _ignore, ...payload } = record;
  await trySyncToFirestore('events', id, payload as Record<string, unknown>);
  return id;
}

export async function saveHistoryEntry(item: HistoryEntry): Promise<string> {
  const id = sanitizeId(item.id || item.titleEn || item.titleAr);
  const record: HistoryEntry = { ...item, id };
  const local = readLocalData();
  const nextList = [...local.historyEntries.filter((x) => x.id !== id), record].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );
  writeLocalData({ ...local, historyEntries: nextList, source: 'local' });

  const { id: _ignore, ...payload } = record;
  await trySyncToFirestore('historyEntries', id, payload as Record<string, unknown>);
  return id;
}

export async function saveFigure(item: FigureItem): Promise<string> {
  const id = sanitizeId(item.id || item.nameEn || item.nameAr);
  const record: FigureItem = { ...item, id };
  const local = readLocalData();
  const nextList = [...local.figures.filter((x) => x.id !== id), record];
  writeLocalData({ ...local, figures: nextList, source: 'local' });

  const { id: _ignore, ...payload } = record;
  await trySyncToFirestore('figures', id, payload as Record<string, unknown>);
  return id;
}

export async function savePhoto(item: PhotoAsset): Promise<string> {
  const id = sanitizeId(item.id || item.titleEn || item.titleAr);
  const record: PhotoAsset = { ...item, id };
  const local = readLocalData();
  const nextList = [...local.photos.filter((x) => x.id !== id), record];
  writeLocalData({ ...local, photos: nextList, source: 'local' });

  const { id: _ignore, ...payload } = record;
  await trySyncToFirestore('photos', id, payload as Record<string, unknown>);
  return id;
}

export async function saveOccasion(item: OccasionItem): Promise<string> {
  const id = sanitizeId(item.id || item.titleEn || item.titleAr);
  const record: OccasionItem = { ...item, id };
  const local = readLocalData();
  const nextList = [...local.occasions.filter((x) => x.id !== id), record].sort((a, b) =>
    a.nextDateGregorian.localeCompare(b.nextDateGregorian)
  );
  writeLocalData({ ...local, occasions: nextList, source: 'local' });

  const { id: _ignore, ...payload } = record;
  await trySyncToFirestore('occasions', id, payload as Record<string, unknown>);
  return id;
}

export async function deleteCollectionDoc(colName: string, id: string): Promise<void> {
  const local = readLocalData();
  const next: EncyclopediaData = { ...local };
  if (colName === 'landmarks') next.landmarks = local.landmarks.filter((x) => x.id !== id);
  if (colName === 'neighborhoods')
    next.neighborhoods = local.neighborhoods.filter((x) => x.id !== id);
  if (colName === 'events') next.events = local.events.filter((x) => x.id !== id);
  if (colName === 'historyEntries')
    next.historyEntries = local.historyEntries.filter((x) => x.id !== id);
  if (colName === 'figures') next.figures = local.figures.filter((x) => x.id !== id);
  if (colName === 'photos') next.photos = local.photos.filter((x) => x.id !== id);
  if (colName === 'occasions') next.occasions = local.occasions.filter((x) => x.id !== id);
  writeLocalData(next);

  await tryDeleteFromFirestore(colName, id);
}

export async function syncLocalToFirestore(): Promise<void> {
  if (!canWriteFirestore()) {
    throw new Error('يرجى تسجيل الدخول بحساب Google أولاً لمزامنة البيانات إلى السحابة.');
  }
  const local = readLocalData();
  for (const x of local.landmarks) {
    const { id, ...rest } = x;
    await trySyncToFirestore('landmarks', id, rest as Record<string, unknown>);
  }
  for (const x of local.neighborhoods) {
    const { id, ...rest } = x;
    await trySyncToFirestore('neighborhoods', id, rest as Record<string, unknown>);
  }
  for (const x of local.events) {
    const { id, ...rest } = x;
    await trySyncToFirestore('events', id, rest as Record<string, unknown>);
  }
  for (const x of local.historyEntries) {
    const { id, ...rest } = x;
    await trySyncToFirestore('historyEntries', id, rest as Record<string, unknown>);
  }
  for (const x of local.figures) {
    const { id, ...rest } = x;
    await trySyncToFirestore('figures', id, rest as Record<string, unknown>);
  }
  for (const x of local.photos) {
    const { id, ...rest } = x;
    await trySyncToFirestore('photos', id, rest as Record<string, unknown>);
  }
  for (const x of local.occasions) {
    const { id, ...rest } = x;
    await trySyncToFirestore('occasions', id, rest as Record<string, unknown>);
  }
}
