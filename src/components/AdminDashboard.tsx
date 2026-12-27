import {
  CheckCircle2,
  Cloud,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import type {
  ActiveView,
  EventCategory,
  EventItem,
  FigureItem,
  HistoryEntry,
  Landmark,
  LandmarkCategory,
  LanguageCode,
  Neighborhood,
  NeighborhoodType,
  OccasionItem,
  OccasionKind,
  PhotoAsset,
} from '../types/encyclopedia';
import { auth, googleProvider } from '../lib/firebase';
import {
  deleteCollectionDoc,
  saveEvent,
  saveFigure,
  saveHistoryEntry,
  saveLandmark,
  saveNeighborhood,
  saveOccasion,
  savePhoto,
  syncLocalToFirestore,
  type EncyclopediaData,
} from '../lib/encyclopediaService';
import { getRiyadhTodayIso } from '../lib/calendar';
import { pickText } from '../lib/i18n';

interface AdminDashboardProps {
  data: EncyclopediaData;
  lang: LanguageCode;
  onRefresh: () => Promise<void>;
  onLockAndExit: () => void;
  onNavigate: (view: ActiveView) => void;
}

type AdminTab =
  | 'landmarks'
  | 'history'
  | 'events'
  | 'figures'
  | 'neighborhoods'
  | 'photos'
  | 'occasions';

export function AdminDashboard({
  data,
  lang,
  onRefresh,
  onLockAndExit,
  onNavigate,
}: AdminDashboardProps) {
  const [cloudUser, setCloudUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('landmarks');
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, string | number | boolean>>({});
  const [editorOpen, setEditorOpen] = useState(false);

  const todayIso = getRiyadhTodayIso();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setCloudUser(u));
    return () => unsub();
  }, []);

  const flashSuccess = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleCloudConnect = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
      await syncLocalToFirestore();
      await onRefresh();
      flashSuccess(pickText(lang, 'تم ربط السحابة ومزامنة بياناتك بنجاح.', 'Connected and synced to cloud.'));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : pickText(lang, 'تعذر الاتصال بالسحابة.', 'Cloud sync failed.'));
    } finally {
      setBusy(false);
    }
  };

  const handleCloudSignOut = async () => {
    await signOut(auth);
  };

  const openNew = () => {
    setEditingId(null);
    if (activeTab === 'landmarks') {
      setFormState({
        id: '',
        nameAr: '',
        nameEn: '',
        category: 'heritage',
        summaryAr: '',
        summaryEn: '',
        descriptionAr: '',
        descriptionEn: '',
        era: '',
        lat: 26.0614,
        lng: 43.5519,
        imageUrl: '',
        imageSource: '',
        imageSourceUrl: '',
        imageRights: '',
        sourceName: '',
        sourceUrl: '',
        featured: true,
      });
    } else if (activeTab === 'history') {
      setFormState({
        id: '',
        yearLabelAr: '',
        yearLabelEn: '',
        sortOrder: data.historyEntries.length + 1,
        titleAr: '',
        titleEn: '',
        bodyAr: '',
        bodyEn: '',
        sourceName: '',
        sourceUrl: '',
        imageUrl: '',
        imageSource: '',
      });
    } else if (activeTab === 'events') {
      setFormState({
        id: '',
        titleAr: '',
        titleEn: '',
        summaryAr: '',
        summaryEn: '',
        descriptionAr: '',
        descriptionEn: '',
        locationAr: '',
        locationEn: '',
        startDate: todayIso,
        endDate: todayIso,
        hours: '',
        organizer: '',
        category: 'heritage',
        imageUrl: '',
        imageSource: '',
        imageSourceUrl: '',
      });
    } else if (activeTab === 'figures') {
      setFormState({
        id: '',
        nameAr: '',
        nameEn: '',
        roleAr: '',
        roleEn: '',
        eraAr: '',
        eraEn: '',
        bioAr: '',
        bioEn: '',
        imageUrl: '',
        imageSource: '',
        imageSourceUrl: '',
        sourceName: '',
        sourceUrl: '',
      });
    } else if (activeTab === 'neighborhoods') {
      setFormState({
        id: '',
        nameAr: '',
        nameEn: '',
        type: 'modern',
        summaryAr: '',
        summaryEn: '',
        descriptionAr: '',
        descriptionEn: '',
        lat: 26.0614,
        lng: 43.5519,
        imageUrl: '',
        imageSource: '',
        imageSourceUrl: '',
        sourceUrl: '',
      });
    } else if (activeTab === 'photos') {
      setFormState({
        id: '',
        titleAr: '',
        titleEn: '',
        url: '',
        sourceName: '',
        sourceUrl: '',
        rights: '',
        subject: '',
        verified: true,
      });
    } else {
      setFormState({
        id: '',
        titleAr: '',
        titleEn: '',
        descriptionAr: '',
        descriptionEn: '',
        kind: 'national',
        calendarSystem: 'gregorian',
        dateLabelAr: '',
        dateLabelEn: '',
        nextDateGregorian: todayIso,
      });
    }
    setEditorOpen(true);
  };

  const openEdit = (item: Record<string, unknown>) => {
    const clean: Record<string, string | number | boolean> = {};
    for (const [k, v] of Object.entries(item)) {
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
        clean[k] = v;
      } else if (v === undefined || v === null) {
        clean[k] = '';
      }
    }
    setEditingId(String(item.id ?? ''));
    setFormState(clean);
    setEditorOpen(true);
  };

  const collectionMap: Record<AdminTab, string> = {
    landmarks: 'landmarks',
    history: 'historyEntries',
    events: 'events',
    figures: 'figures',
    neighborhoods: 'neighborhoods',
    photos: 'photos',
    occasions: 'occasions',
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await deleteCollectionDoc(collectionMap[activeTab], id);
      await onRefresh();
      flashSuccess(pickText(lang, 'تم الحذف بنجاح.', 'Deleted.'));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const val = (k: string) => String(formState[k] || '').trim();
      if (activeTab === 'landmarks') {
        const nameAr = val('nameAr');
        const nameEn = val('nameEn') || nameAr;
        const summaryAr = val('summaryAr') || val('descriptionAr').slice(0, 140);
        const descriptionAr = val('descriptionAr') || summaryAr;
        await saveLandmark({
          id: editingId || val('id'),
          nameAr,
          nameEn,
          category: String(formState.category || 'heritage') as LandmarkCategory,
          summaryAr,
          summaryEn: val('summaryEn') || summaryAr,
          descriptionAr,
          descriptionEn: val('descriptionEn') || descriptionAr,
          era: val('era') || undefined,
          lat: Number(formState.lat || 26.0614),
          lng: Number(formState.lng || 43.5519),
          imageUrl: val('imageUrl') || undefined,
          imageSource: val('imageSource') || undefined,
          imageSourceUrl: val('imageSourceUrl') || undefined,
          imageRights: val('imageRights') || undefined,
          sourceName: val('sourceName') || undefined,
          sourceUrl: val('sourceUrl') || undefined,
          featured: Boolean(formState.featured),
        } as Landmark);
      } else if (activeTab === 'history') {
        const titleAr = val('titleAr');
        const yearAr = val('yearLabelAr');
        const bodyAr = val('bodyAr');
        await saveHistoryEntry({
          id: editingId || val('id'),
          yearLabelAr: yearAr,
          yearLabelEn: val('yearLabelEn') || yearAr,
          sortOrder: Number(formState.sortOrder || 1),
          titleAr,
          titleEn: val('titleEn') || titleAr,
          bodyAr,
          bodyEn: val('bodyEn') || bodyAr,
          sourceName: val('sourceName') || undefined,
          sourceUrl: val('sourceUrl') || undefined,
          imageUrl: val('imageUrl') || undefined,
          imageSource: val('imageSource') || undefined,
        } as HistoryEntry);
      } else if (activeTab === 'events') {
        const titleAr = val('titleAr');
        const summaryAr = val('summaryAr') || val('descriptionAr').slice(0, 140);
        const descriptionAr = val('descriptionAr') || summaryAr;
        await saveEvent({
          id: editingId || val('id'),
          titleAr,
          titleEn: val('titleEn') || titleAr,
          summaryAr,
          summaryEn: val('summaryEn') || summaryAr,
          descriptionAr,
          descriptionEn: val('descriptionEn') || descriptionAr,
          locationAr: val('locationAr') || undefined,
          locationEn: val('locationEn') || undefined,
          startDate: String(formState.startDate || todayIso),
          endDate: String(formState.endDate || todayIso),
          hours: val('hours') || undefined,
          organizer: val('organizer') || undefined,
          category: String(formState.category || 'heritage') as EventCategory,
          imageUrl: val('imageUrl') || undefined,
          imageSource: val('imageSource') || undefined,
          imageSourceUrl: val('imageSourceUrl') || undefined,
        } as EventItem);
      } else if (activeTab === 'figures') {
        const nameAr = val('nameAr');
        const roleAr = val('roleAr');
        const bioAr = val('bioAr');
        await saveFigure({
          id: editingId || val('id'),
          nameAr,
          nameEn: val('nameEn') || nameAr,
          roleAr,
          roleEn: val('roleEn') || roleAr,
          eraAr: val('eraAr') || undefined,
          eraEn: val('eraEn') || val('eraAr') || undefined,
          bioAr,
          bioEn: val('bioEn') || bioAr,
          imageUrl: val('imageUrl') || undefined,
          imageSource: val('imageSource') || undefined,
          imageSourceUrl: val('imageSourceUrl') || undefined,
          sourceName: val('sourceName') || undefined,
          sourceUrl: val('sourceUrl') || undefined,
        } as FigureItem);
      } else if (activeTab === 'neighborhoods') {
        const nameAr = val('nameAr');
        const summaryAr = val('summaryAr') || val('descriptionAr').slice(0, 140);
        const descriptionAr = val('descriptionAr') || summaryAr;
        await saveNeighborhood({
          id: editingId || val('id'),
          nameAr,
          nameEn: val('nameEn') || nameAr,
          type: String(formState.type || 'modern') as NeighborhoodType,
          summaryAr,
          summaryEn: val('summaryEn') || summaryAr,
          descriptionAr,
          descriptionEn: val('descriptionEn') || descriptionAr,
          lat: Number(formState.lat || 26.0614),
          lng: Number(formState.lng || 43.5519),
          imageUrl: val('imageUrl') || undefined,
          imageSource: val('imageSource') || undefined,
          imageSourceUrl: val('imageSourceUrl') || undefined,
          sourceUrl: val('sourceUrl') || undefined,
        } as Neighborhood);
      } else if (activeTab === 'photos') {
        const titleAr = val('titleAr');
        await savePhoto({
          id: editingId || val('id'),
          titleAr,
          titleEn: val('titleEn') || titleAr,
          url: val('url'),
          sourceName: val('sourceName'),
          sourceUrl: val('sourceUrl'),
          rights: val('rights') || undefined,
          subject: val('subject') || undefined,
          verified: Boolean(formState.verified),
        } as PhotoAsset);
      } else {
        const titleAr = val('titleAr');
        const dateLabelAr = val('dateLabelAr');
        await saveOccasion({
          id: editingId || val('id'),
          titleAr,
          titleEn: val('titleEn') || titleAr,
          descriptionAr: val('descriptionAr') || undefined,
          descriptionEn: val('descriptionEn') || undefined,
          kind: String(formState.kind || 'national') as OccasionKind,
          calendarSystem: String(formState.calendarSystem || 'gregorian') as 'gregorian' | 'hijri',
          dateLabelAr,
          dateLabelEn: val('dateLabelEn') || dateLabelAr,
          nextDateGregorian: String(formState.nextDateGregorian || todayIso),
        } as OccasionItem);
      }

      await onRefresh();
      setEditorOpen(false);
      flashSuccess(pickText(lang, 'تم الحفظ بنجاح.', 'Saved successfully.'));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; count: number }> = [
    { id: 'landmarks', label: pickText(lang, 'المعالم', 'Landmarks'), count: data.landmarks.length },
    { id: 'history', label: pickText(lang, 'التاريخ', 'History'), count: data.historyEntries.length },
    { id: 'events', label: pickText(lang, 'الفعاليات', 'Events'), count: data.events.length },
    { id: 'figures', label: pickText(lang, 'الشخصيات البارزة', 'Notable Figures'), count: data.figures.length },
    { id: 'neighborhoods', label: pickText(lang, 'الأحياء', 'Districts'), count: data.neighborhoods.length },
    { id: 'photos', label: pickText(lang, 'الصور', 'Photos'), count: data.photos.length },
    { id: 'occasions', label: pickText(lang, 'المناسبات', 'Occasions'), count: data.occasions.length },
  ];

  const fieldCls =
    'w-full px-3 py-2 text-sm border border-[#D2C7B5] dark:border-[#3A332C] bg-white dark:bg-[#141210] text-[#1E1915] dark:text-[#F2ECE3] focus:outline-none focus:border-[#1B4D3E]';
  const labelCls = 'block text-xs font-medium text-[#5C5248] dark:text-[#B8ACA0] mb-1';

  const setField = (key: string, val: string | number | boolean) =>
    setFormState((prev) => ({ ...prev, [key]: val }));

  const currentList: Array<{ id: string; title: string; subtitle: string; raw: Record<string, unknown> }> = (() => {
    if (activeTab === 'landmarks') {
      return data.landmarks.map((l) => ({
        id: l.id,
        title: l.nameAr,
        subtitle: `${l.category} · ${l.lat}, ${l.lng}`,
        raw: l as unknown as Record<string, unknown>,
      }));
    }
    if (activeTab === 'history') {
      return data.historyEntries.map((h) => ({
        id: h.id,
        title: `${h.yearLabelAr} — ${h.titleAr}`,
        subtitle: h.sourceName || h.yearLabelEn,
        raw: h as unknown as Record<string, unknown>,
      }));
    }
    if (activeTab === 'events') {
      return data.events.map((e) => ({
        id: e.id,
        title: e.titleAr,
        subtitle: `${e.startDate} → ${e.endDate} · ${
          e.endDate < todayIso ? pickText(lang, 'أرشيف منتهي', 'Archived') : pickText(lang, 'نشط/قادم', 'Active')
        }`,
        raw: e as unknown as Record<string, unknown>,
      }));
    }
    if (activeTab === 'figures') {
      return data.figures.map((f) => ({
        id: f.id,
        title: f.nameAr,
        subtitle: `${f.roleAr}${f.eraAr ? ` · ${f.eraAr}` : ''}`,
        raw: f as unknown as Record<string, unknown>,
      }));
    }
    if (activeTab === 'neighborhoods') {
      return data.neighborhoods.map((n) => ({
        id: n.id,
        title: n.nameAr,
        subtitle: `${n.type} · ${n.lat}, ${n.lng}`,
        raw: n as unknown as Record<string, unknown>,
      }));
    }
    if (activeTab === 'photos') {
      return data.photos.map((p) => ({
        id: p.id,
        title: p.titleAr,
        subtitle: p.sourceName,
        raw: p as unknown as Record<string, unknown>,
      }));
    }
    return data.occasions.map((o) => ({
      id: o.id,
      title: o.titleAr,
      subtitle: `${o.kind} · ${o.nextDateGregorian}`,
      raw: o as unknown as Record<string, unknown>,
    }));
  })();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#2E2924] pb-6">
        <div>
          <p className="text-xs font-medium text-[#8F5A2B] dark:text-[#D9A773] mb-1">
            {pickText(lang, 'لوحة الإدارة', 'Admin Panel')}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
            {pickText(lang, 'إدارة محتوى الموسوعة', 'Manage Encyclopedia Content')}
          </h1>
          <p className="text-xs text-[#6B6054] dark:text-[#A99C8E] mt-1">
            {cloudUser
              ? pickText(lang, `متصل بالسحابة (${cloudUser.email})`, `Cloud connected (${cloudUser.email})`)
              : pickText(lang, 'الحفظ فوري محلياً — ويمكنك ربط السحابة اختيارياً لمزامنة جميع الأجهزة.', 'Saved immediately locally — optional cloud sync available.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!cloudUser ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCloudConnect()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium border border-[#1B4D3E] text-[#1B4D3E] dark:border-[#7FBFA7] dark:text-[#7FBFA7] hover:bg-[#E6EFEA] dark:hover:bg-[#1D2D27] disabled:opacity-50 cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>{pickText(lang, 'ربط السحابة', 'Connect Cloud')}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleCloudSignOut()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs border border-[#D2C7B5] dark:border-[#3A332C] text-[#4D443B] dark:text-[#CFC4B6] cursor-pointer"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>{pickText(lang, 'فصل السحابة', 'Disconnect Cloud')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onLockAndExit();
              onNavigate('home');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#D2C7B5] dark:border-[#3A332C] text-[#4D443B] dark:text-[#CFC4B6] hover:bg-[#F2EDE4] dark:hover:bg-[#24201C] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{pickText(lang, 'قفل وخروج', 'Lock & Exit')}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center gap-2 px-4 py-3 text-sm bg-[#E6EFEA] dark:bg-[#1D2D27] text-[#1B4D3E] dark:text-[#7FBFA7] border border-[#BFD5C9] dark:border-[#2C4A3E]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="px-4 py-3 text-xs bg-[#F4EBE1] dark:bg-[#282019] text-[#8F5A2B] dark:text-[#D9A773] border border-[#E5C9A8] dark:border-[#4A3420]">
          {errorMsg}
        </div>
      )}

      {/* Tabs + Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5DDD0] dark:border-[#2E2924]">
        <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setEditorOpen(false);
              }}
              className={`pb-3 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'text-[#1B4D3E] dark:text-[#7FBFA7] border-b-2 border-[#1B4D3E] dark:border-[#7FBFA7]'
                  : 'text-[#6B6054] dark:text-[#A99C8E] hover:text-[#1E1915] dark:hover:text-[#F2ECE3]'
              }`}
            >
              {tab.label} <span className="font-mono-tabular text-xs opacity-70">({tab.count})</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 mb-2 text-xs font-medium bg-[#1B4D3E] text-white hover:bg-[#11352A] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{pickText(lang, 'إضافة جديد', 'Add New')}</span>
        </button>
      </div>

      {/* Record List */}
      {currentList.length === 0 ? (
        <div className="border border-[#E5DDD0] dark:border-[#2E2924] bg-[#F2EDE4]/50 dark:bg-[#1C1916] p-12 text-center space-y-3">
          <p className="text-sm text-[#5C5248] dark:text-[#B8ACA0]">
            {pickText(lang, 'القسم فارغ حالياً — اضغط «إضافة جديد» لإضافة أول عنصر.', 'This section is empty — click "Add New" to create the first entry.')}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E5DDD0] dark:divide-[#2E2924] border-b border-[#E5DDD0] dark:border-[#2E2924]">
          {currentList.map((row) => (
            <div key={row.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-sm text-[#1E1915] dark:text-[#F2ECE3] truncate">
                  {row.title}
                </p>
                <p className="text-xs text-[#6B6054] dark:text-[#A99C8E] font-mono-tabular mt-0.5 truncate">
                  {row.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(row.raw)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#D2C7B5] dark:border-[#3A332C] text-[#1E1915] dark:text-[#F2ECE3] hover:bg-[#F2EDE4] dark:hover:bg-[#24201C] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{pickText(lang, 'تعديل', 'Edit')}</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleDelete(row.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#E5C9A8] dark:border-[#4A3420] text-[#8F5A2B] dark:text-[#D9A773] hover:bg-[#F4EBE1] dark:hover:bg-[#282019] disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{pickText(lang, 'حذف', 'Delete')}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Editor Modal */}
      {editorOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FAF8F4] dark:bg-[#1C1916] border border-[#E5DDD0] dark:border-[#2E2924] p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5DDD0] dark:border-[#2E2924] pb-4">
              <h2 className="font-display text-2xl font-bold text-[#1E1915] dark:text-[#F2ECE3]">
                {editingId ? pickText(lang, 'تعديل', 'Edit') : pickText(lang, 'إضافة جديد', 'Add New')}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1.5 text-[#6B6054] hover:text-[#1E1915] dark:hover:text-[#F2ECE3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {activeTab === 'landmarks' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>اسم المعلم *</label>
                      <input className={fieldCls} required value={String(formState.nameAr ?? '')} onChange={(e) => setField('nameAr', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>الاسم بالإنجليزية (اختياري)</label>
                      <input className={fieldCls} value={String(formState.nameEn ?? '')} onChange={(e) => setField('nameEn', e.target.value)} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>التصنيف</label>
                      <select className={fieldCls} value={String(formState.category ?? 'heritage')} onChange={(e) => setField('category', e.target.value)}>
                        <option value="heritage">تراثي</option>
                        <option value="mosque">مسجد تاريخي</option>
                        <option value="market">سوق</option>
                        <option value="nature">طبيعة</option>
                        <option value="park">حديقة</option>
                        <option value="boulevard">جادة</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>خط العرض (Lat)</label>
                      <input type="number" step="0.0001" required className={fieldCls} value={String(formState.lat ?? 26.0614)} onChange={(e) => setField('lat', Number(e.target.value))} />
                    </div>
                    <div>
                      <label className={labelCls}>خط الطول (Lng)</label>
                      <input type="number" step="0.0001" required className={fieldCls} value={String(formState.lng ?? 43.5519)} onChange={(e) => setField('lng', Number(e.target.value))} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>وصف مختصر *</label>
                    <textarea rows={2} required className={fieldCls} value={String(formState.summaryAr ?? '')} onChange={(e) => setField('summaryAr', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>وصف تفصيلي (اختياري)</label>
                    <textarea rows={3} className={fieldCls} value={String(formState.descriptionAr ?? '')} onChange={(e) => setField('descriptionAr', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>رابط الصورة</label>
                      <input className={fieldCls} value={String(formState.imageUrl ?? '')} onChange={(e) => setField('imageUrl', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>مصدر الصورة</label>
                      <input className={fieldCls} value={String(formState.imageSource ?? '')} onChange={(e) => setField('imageSource', e.target.value)} />
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs text-[#3B332C] dark:text-[#DFD5C8]">
                    <input type="checkbox" checked={Boolean(formState.featured)} onChange={(e) => setField('featured', e.target.checked)} />
                    <span>إبراز في الصفحة الرئيسية</span>
                  </label>
                </>
              )}

              {activeTab === 'history' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>السنة / الحقبة *</label>
                      <input className={fieldCls} required value={String(formState.yearLabelAr ?? '')} onChange={(e) => setField('yearLabelAr', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>العنوان *</label>
                      <input className={fieldCls} required value={String(formState.titleAr ?? '')} onChange={(e) => setField('titleAr', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>الترتيب</label>
                      <input type="number" required className={fieldCls} value={String(formState.sortOrder ?? 1)} onChange={(e) => setField('sortOrder', Number(e.target.value))} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>التفاصيل *</label>
                    <textarea rows={4} required className={fieldCls} value={String(formState.bodyAr ?? '')} onChange={(e) => setField('bodyAr', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>المصدر (اختياري)</label>
                      <input className={fieldCls} value={String(formState.sourceName ?? '')} onChange={(e) => setField('sourceName', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>رابط الصورة (اختياري)</label>
                      <input className={fieldCls} value={String(formState.imageUrl ?? '')} onChange={(e) => setField('imageUrl', e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'events' && (
                <>
                  <div>
                    <label className={labelCls}>اسم الفعالية *</label>
                    <input className={fieldCls} required value={String(formState.titleAr ?? '')} onChange={(e) => setField('titleAr', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>تاريخ البداية *</label>
                      <input type="date" required className={fieldCls} value={String(formState.startDate ?? todayIso)} onChange={(e) => setField('startDate', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>تاريخ النهاية *</label>
                      <input type="date" required className={fieldCls} value={String(formState.endDate ?? todayIso)} onChange={(e) => setField('endDate', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>الموقع</label>
                      <input className={fieldCls} value={String(formState.locationAr ?? '')} onChange={(e) => setField('locationAr', e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>وصف مختصر *</label>
                    <textarea rows={2} required className={fieldCls} value={String(formState.summaryAr ?? '')} onChange={(e) => setField('summaryAr', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>التفاصيل الكاملة (اختياري)</label>
                    <textarea rows={3} className={fieldCls} value={String(formState.descriptionAr ?? '')} onChange={(e) => setField('descriptionAr', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>رابط الصورة (اختياري)</label>
                      <input className={fieldCls} value={String(formState.imageUrl ?? '')} onChange={(e) => setField('imageUrl', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>الأوقات / المنظم (اختياري)</label>
                      <input className={fieldCls} value={String(formState.hours ?? '')} onChange={(e) => setField('hours', e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'figures' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>الاسم *</label>
                      <input className={fieldCls} required value={String(formState.nameAr ?? '')} onChange={(e) => setField('nameAr', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>الصفة / المجال *</label>
                      <input className={fieldCls} required placeholder="مثال: مؤرخ، قاضٍ، شاعر..." value={String(formState.roleAr ?? '')} onChange={(e) => setField('roleAr', e.target.value)} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>الفترة الزمنية (اختياري)</label>
                      <input className={fieldCls} placeholder="مثال: 1320هـ – 1405هـ" value={String(formState.eraAr ?? '')} onChange={(e) => setField('eraAr', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>رابط الصورة (اختياري)</label>
                      <input className={fieldCls} value={String(formState.imageUrl ?? '')} onChange={(e) => setField('imageUrl', e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>نبذة وسيرة مختصرة *</label>
                    <textarea rows={4} required className={fieldCls} value={String(formState.bioAr ?? '')} onChange={(e) => setField('bioAr', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>اسم المصدر (اختياري)</label>
                      <input className={fieldCls} value={String(formState.sourceName ?? '')} onChange={(e) => setField('sourceName', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>رابط المصدر (اختياري)</label>
                      <input className={fieldCls} value={String(formState.sourceUrl ?? '')} onChange={(e) => setField('sourceUrl', e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'neighborhoods' && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>اسم الحي / المركز *</label>
                      <input className={fieldCls} required value={String(formState.nameAr ?? '')} onChange={(e) => setField('nameAr', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>النوع</label>
                      <select className={fieldCls} value={String(formState.type ?? 'modern')} onChange={(e) => setField('type', e.target.value)}>
                        <option value="historical">تاريخي</option>
                        <option value="modern">حديث</option>
                        <option value="center">مركز/قرية</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>خط العرض (Lat)</label>
                      <input type="number" step="0.0001" required className={fieldCls} value={String(formState.lat ?? 26.0614)} onChange={(e) => setField('lat', Number(e.target.value))} />
                    </div>
                    <div>
                      <label className={labelCls}>خط الطول (Lng)</label>
                      <input type="number" step="0.0001" required className={fieldCls} value={String(formState.lng ?? 43.5519)} onChange={(e) => setField('lng', Number(e.target.value))} />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>نبذة عن الحي *</label>
                    <textarea rows={3} required className={fieldCls} value={String(formState.summaryAr ?? '')} onChange={(e) => setField('summaryAr', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>رابط الصورة (اختياري)</label>
                    <input className={fieldCls} value={String(formState.imageUrl ?? '')} onChange={(e) => setField('imageUrl', e.target.value)} />
                  </div>
                </>
              )}

              {activeTab === 'photos' && (
                <>
                  <div>
                    <label className={labelCls}>عنوان الصورة *</label>
                    <input className={fieldCls} required value={String(formState.titleAr ?? '')} onChange={(e) => setField('titleAr', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelCls}>رابط الصورة *</label>
                    <input className={fieldCls} required value={String(formState.url ?? '')} onChange={(e) => setField('url', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>اسم المصدر *</label>
                      <input className={fieldCls} required value={String(formState.sourceName ?? '')} onChange={(e) => setField('sourceName', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>رابط المصدر *</label>
                      <input className={fieldCls} required value={String(formState.sourceUrl ?? '')} onChange={(e) => setField('sourceUrl', e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'occasions' && (
                <>
                  <div>
                    <label className={labelCls}>اسم المناسبة *</label>
                    <input className={fieldCls} required value={String(formState.titleAr ?? '')} onChange={(e) => setField('titleAr', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelCls}>النوع</label>
                      <select className={fieldCls} value={String(formState.kind ?? 'national')} onChange={(e) => setField('kind', e.target.value)}>
                        <option value="national">وطنية</option>
                        <option value="islamic">إسلامية</option>
                        <option value="regional">موسم بالقصيم</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelCls}>التاريخ النصي</label>
                      <input className={fieldCls} required value={String(formState.dateLabelAr ?? '')} onChange={(e) => setField('dateLabelAr', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelCls}>الموعد الميلادي *</label>
                      <input type="date" required className={fieldCls} value={String(formState.nextDateGregorian ?? todayIso)} onChange={(e) => setField('nextDateGregorian', e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5DDD0] dark:border-[#2E2924]">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2 text-xs font-medium border border-[#D2C7B5] dark:border-[#3A332C] text-[#4D443B] dark:text-[#CFC4B6] cursor-pointer"
                >
                  {pickText(lang, 'إلغاء', 'Cancel')}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-6 py-2 text-xs font-medium bg-[#1B4D3E] text-white hover:bg-[#11352A] disabled:opacity-50 cursor-pointer"
                >
                  {pickText(lang, 'حفظ', 'Save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
