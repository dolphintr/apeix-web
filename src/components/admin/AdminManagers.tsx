import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Download,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  formatServicePrice,
  slugifyTurkish,
  type ApiQuote,
  type ApiService,
  type ApiServicePayload,
  type ApiUser,
} from '../../services/apeixApi';
import {
  DEMO_TYPE_OPTIONS,
  QUOTE_STATUSES,
  type CmsState,
  type DemoType,
  type ProjectItem,
} from '../../types/cms';
import { exportCmsJson, importCmsJson } from '../../services/cmsRepository';
import { buildWhatsAppUrl, formatTurkishDate } from '../../utils/imageFallback';
import { SmartImage } from '../SmartImage';
import { ImageField } from './ImageField';

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500';
const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

function moveItem<T>(arr: T[], index: number, delta: number): T[] {
  const target = index + delta;
  if (target < 0 || target >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(index, 1);
  copy.splice(target, 0, item);
  return copy;
}

/* ──────────────────────────────────────────────────────────
   5. PROJECTS & CATEGORIES MANAGER
────────────────────────────────────────────────────────── */
export const ProjectsCategoriesTab: React.FC<{
  state: CmsState;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}> = ({ state, onUpdate, onToast }) => {
  const [newCatName, setNewCatName] = useState('');
  const [editing, setEditing] = useState<ProjectItem | null>(null);
  const [tagsText, setTagsText] = useState('');
  const [isNew, setIsNew] = useState(false);

  const addCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    const id = `cat-${Date.now()}`;
    onUpdate((prev) => ({
      ...prev,
      categories: [...prev.categories, { id, name: trimmed }],
    }));
    setNewCatName('');
    onToast('success', 'Yeni kategori eklendi.');
  };

  const openNewProject = () => {
    const firstNonAll = state.categories.find((c) => c.id !== 'all')?.id || 'all';
    setIsNew(true);
    setTagsText('React, TypeScript');
    setEditing({
      id: `proj-${Date.now()}`,
      domain: 'yeni.apeix.com.tr',
      categoryId: firstNonAll,
      title: '',
      description: '',
      imageUrl: '',
      techTags: ['React', 'TypeScript'],
      liveUrl: 'https://apeix.com.tr',
      demoType: 'none',
      metric: '',
      visible: true,
    });
  };

  const openEditProject = (proj: ProjectItem) => {
    setIsNew(false);
    setTagsText(proj.techTags.join(', '));
    setEditing({ ...proj });
  };

  const saveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) {
      onToast('error', 'Lütfen proje başlığını girin.');
      return;
    }
    const cleanTags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const finalized: ProjectItem = { ...editing, techTags: cleanTags };

    onUpdate((prev) => ({
      ...prev,
      projects: isNew
        ? [...prev.projects, finalized]
        : prev.projects.map((p) => (p.id === finalized.id ? finalized : p)),
    }));
    onToast('success', isNew ? 'Proje eklendi.' : 'Proje güncellendi.');
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      {/* Categories */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Filtre Kategorileri
        </h3>
        <div className="flex flex-wrap gap-2">
          {state.categories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <span>{cat.name}</span>
              {cat.id !== 'all' && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdate((prev) => ({
                      ...prev,
                      categories: prev.categories.filter((c) => c.id !== cat.id),
                    }))
                  }
                  aria-label={`${cat.name} kategorisini sil`}
                  className="text-slate-400 hover:text-red-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-2 max-w-md">
          <input
            className={inputCls}
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Yeni kategori adı..."
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCategory();
              }
            }}
          />
          <button
            type="button"
            onClick={addCategory}
            className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-orange-500 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
          >
            Ekle
          </button>
        </div>
      </div>

      {/* Projects */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Projeler ({state.projects.length})
          </h3>
          <button
            type="button"
            onClick={openNewProject}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Proje Ekle</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {state.projects.map((proj, idx) => (
            <div
              key={proj.id}
              className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="sm:w-40 aspect-[16/9] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                <SmartImage
                  src={proj.imageUrl}
                  fallbackTitle={proj.title}
                  fallbackSubtitle={proj.domain}
                  alt={proj.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center flex-wrap gap-2 text-xs">
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {proj.domain}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span
                      className={
                        proj.visible
                          ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                          : 'text-slate-400'
                      }
                    >
                      {proj.visible ? 'Yayında' : 'Gizli'}
                    </span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {proj.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {proj.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditProject(proj)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Düzenle
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        projects: prev.projects.map((p) =>
                          p.id === proj.id ? { ...p, visible: !p.visible } : p
                        ),
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {proj.visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {proj.visible ? 'Gizle' : 'Yayınla'}
                  </button>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        projects: moveItem(prev.projects, idx, -1),
                      }))
                    }
                    className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === state.projects.length - 1}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        projects: moveItem(prev.projects, idx, 1),
                      }))
                    }
                    className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate((prev) => ({
                        ...prev,
                        projects: prev.projects.filter((p) => p.id !== proj.id),
                      }));
                      onToast('info', 'Proje silindi.');
                    }}
                    className="w-8 h-8 rounded-md border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Project Edit Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={saveProject}
            className="animate-fade-in w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {isNew ? 'Yeni Proje Ekle' : 'Projeyi Düzenle'}
              </h4>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <ImageField
                value={editing.imageUrl}
                previewTitle={editing.title || editing.domain}
                onChange={(url) => setEditing({ ...editing, imageUrl: url })}
                onError={(msg) => onToast('error', msg)}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Proje Adı *</label>
                  <input
                    className={inputCls}
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Alan Adı (Domain Önizleme)</label>
                  <input
                    className={`${inputCls} font-mono text-xs`}
                    value={editing.domain}
                    onChange={(e) => setEditing({ ...editing, domain: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Kategori</label>
                  <select
                    className={inputCls}
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                  >
                    {state.categories
                      .filter((c) => c.id !== 'all')
                      .map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>İnteraktif Demo Türü</label>
                  <select
                    className={inputCls}
                    value={editing.demoType}
                    onChange={(e) =>
                      setEditing({ ...editing, demoType: e.target.value as DemoType })
                    }
                  >
                    {DEMO_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Açıklama</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Canlı Site URL</label>
                  <input
                    className={inputCls}
                    value={editing.liveUrl}
                    onChange={(e) => setEditing({ ...editing, liveUrl: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Öne Çıkan Metrik (opsiyonel)</label>
                  <input
                    className={inputCls}
                    value={editing.metric || ''}
                    placeholder="Örn: +140% aylık teklif"
                    onChange={(e) => setEditing({ ...editing, metric: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Teknoloji Etiketleri (virgülle ayırın)</label>
                <input
                  className={inputCls}
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="React, Node.js, MongoDB"
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.visible}
                  onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                  className="accent-orange-500 w-4 h-4"
                />
                Ana sayfada yayınla
              </label>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
              >
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   6. SERVICES (LIVE API) & PROCESS MANAGER
────────────────────────────────────────────────────────── */
interface ServiceFormState {
  id: number | null;
  title: string;
  slug: string;
  description: string;
  price: string;
  featuresText: string;
  isActive: boolean;
}

export const ServicesProcessTab: React.FC<{
  state: CmsState;
  apiServices: ApiService[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
  onCreateService: (payload: ApiServicePayload) => Promise<void>;
  onUpdateService: (id: number, payload: ApiServicePayload) => Promise<void>;
  onDeleteService: (id: number) => Promise<void>;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}> = ({
  state,
  apiServices,
  loading,
  error,
  onRefresh,
  onCreateService,
  onUpdateService,
  onDeleteService,
  onUpdate,
  onToast,
}) => {
  const [editing, setEditing] = useState<ServiceFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const openNewService = () => {
    setEditing({
      id: null,
      title: '',
      slug: '',
      description: '',
      price: '',
      featuresText: '',
      isActive: true,
    });
  };

  const openEditService = (srv: ApiService) => {
    setEditing({
      id: srv.id,
      title: srv.title,
      slug: srv.slug,
      description: srv.description,
      price: String(srv.price ?? ''),
      featuresText: srv.features.join('\n'),
      isActive: srv.isActive !== false,
    });
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanTitle = editing.title.trim();
    const cleanSlug = (editing.slug.trim() || slugifyTurkish(cleanTitle)).trim();
    const cleanDesc = editing.description.trim();
    const numericPrice = Number(String(editing.price).replace(/[^\d.,-]/g, '').replace(',', '.'));
    const features = editing.featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (!cleanTitle) {
      onToast('error', 'Lütfen paket başlığını girin.');
      return;
    }
    if (!cleanSlug) {
      onToast('error', 'Lütfen geçerli bir slug (kısa adres) girin.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      onToast('error', 'Lütfen geçerli bir fiyat girin.');
      return;
    }

    const payload: ApiServicePayload = {
      title: cleanTitle,
      slug: cleanSlug,
      description: cleanDesc,
      price: numericPrice,
      features,
      isActive: editing.isActive,
    };

    setSaving(true);
    try {
      if (editing.id === null) {
        await onCreateService(payload);
      } else {
        await onUpdateService(editing.id, payload);
      }
      setEditing(null);
    } catch {
      // Toast already surfaced by caller
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await onDeleteService(id);
    } catch {
      // Toast already surfaced
    } finally {
      setDeletingId(null);
    }
  };

  const addStep = () => {
    const nextNum = String(state.processSteps.length + 1).padStart(2, '0');
    onUpdate((prev) => ({
      ...prev,
      processSteps: [
        ...prev.processSteps,
        {
          id: `step-${Date.now()}`,
          stepNumber: nextNum,
          title: 'Yeni Süreç Adımı',
          description: 'Bu aşamada tamamlanan çıktıları yazın.',
        },
      ],
    }));
  };

  return (
    <div className="space-y-6">
      {/* Live API Service Packages */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Hizmet Paketleri ({apiServices.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Canlı API (<span className="font-mono">api.apeix.com.tr/api/admin/services</span>) üzerinden yönetilir ve ana sayfaya anında yansır.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Yenile</span>
            </button>
            <button
              type="button"
              onClick={openNewService}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Paket Ekle</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {loading && apiServices.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 inline-flex items-center justify-center gap-2 w-full">
            <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
            <span>Paketler yükleniyor...</span>
          </div>
        ) : apiServices.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
            Henüz hizmet paketi bulunmuyor. "Yeni Paket Ekle" butonuyla oluşturabilirsiniz.
          </div>
        ) : (
          <div className="space-y-3">
            {apiServices.map((srv) => (
              <div
                key={srv.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        {srv.title}
                      </h4>
                      <span className="font-mono text-[11px] text-slate-400">
                        /{srv.slug}
                      </span>
                      <span
                        className={`text-[11px] font-semibold ${
                          srv.isActive !== false
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {srv.isActive !== false ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>
                  <div className="font-display text-base font-extrabold text-orange-600 dark:text-orange-400 tabular-nums shrink-0">
                    {formatServicePrice(srv.price)}
                  </div>
                </div>

                {srv.features.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {srv.features.map((f, idx) => (
                      <span
                        key={`${srv.id}-tag-${idx}`}
                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => openEditService(srv)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Düzenle</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === srv.id}
                    onClick={() => void handleDelete(srv.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50 cursor-pointer"
                  >
                    {deletingId === srv.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>Sil</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Process Steps (CMS) */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Çalışma Süreci Adımları ({state.processSteps.length})
          </h3>
          <button
            type="button"
            onClick={addStep}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Adım Ekle</span>
          </button>
        </div>

        <div className="space-y-3">
          {state.processSteps.map((step, idx) => (
            <div
              key={step.id}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex items-center gap-2.5">
                <input
                  className={`${inputCls} w-20 font-mono font-bold`}
                  value={step.stepNumber}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      processSteps: prev.processSteps.map((p) =>
                        p.id === step.id ? { ...p, stepNumber: e.target.value } : p
                      ),
                    }))
                  }
                />
                <input
                  className={inputCls}
                  value={step.title}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      processSteps: prev.processSteps.map((p) =>
                        p.id === step.id ? { ...p, title: e.target.value } : p
                      ),
                    }))
                  }
                />
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        processSteps: moveItem(prev.processSteps, idx, -1),
                      }))
                    }
                    className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === state.processSteps.length - 1}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        processSteps: moveItem(prev.processSteps, idx, 1),
                      }))
                    }
                    className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        processSteps: prev.processSteps.filter((p) => p.id !== step.id),
                      }))
                    }
                    className="w-8 h-8 rounded-md border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                className={inputCls}
                value={step.description}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    processSteps: prev.processSteps.map((p) =>
                      p.id === step.id ? { ...p, description: e.target.value } : p
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Service Package Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveService}
            className="animate-fade-in w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {editing.id === null ? 'Yeni Hizmet Paketi Ekle' : 'Hizmet Paketini Düzenle'}
              </h4>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Paket Başlığı *</label>
                  <input
                    className={inputCls}
                    value={editing.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setEditing((prev) =>
                        prev
                          ? {
                              ...prev,
                              title: nextTitle,
                              slug:
                                prev.id === null && (!prev.slug || prev.slug === slugifyTurkish(prev.title))
                                  ? slugifyTurkish(nextTitle)
                                  : prev.slug,
                            }
                          : null
                      );
                    }}
                    placeholder="Kurumsal Web Paketi"
                  />
                </div>
                <div>
                  <label className={labelCls}>Slug (URL Anahtarı) *</label>
                  <input
                    className={`${inputCls} font-mono text-xs`}
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, slug: slugifyTurkish(e.target.value) } : null
                      )
                    }
                    placeholder="kurumsal-web-paketi"
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Fiyat (TL) *</label>
                <input
                  type="number"
                  min={0}
                  step="1"
                  className={`${inputCls} tabular-nums`}
                  value={editing.price}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, price: e.target.value } : null))
                  }
                  placeholder="15000"
                />
              </div>

              <div>
                <label className={labelCls}>Açıklama</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing((prev) => (prev ? { ...prev, description: e.target.value } : null))
                  }
                  placeholder="Paketin kapsamını ve işletmeye sağladığı avantajı açıklayın."
                />
              </div>

              <div>
                <label className={labelCls}>Özellikler (Her satıra bir madde)</label>
                <textarea
                  rows={4}
                  className={inputCls}
                  value={editing.featuresText}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, featuresText: e.target.value } : null
                    )
                  }
                  placeholder={'Mobil uyumlu arayüz\nYönetim paneli\nSEO temel kurulumu'}
                />
              </div>

              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, isActive: e.target.checked } : null
                    )
                  }
                  className="accent-orange-500 w-4 h-4"
                />
                Ana sayfada aktif olarak yayınla
              </label>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{saving ? 'Kaydediliyor...' : 'Kaydet'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   7. QUOTE REQUESTS (LIVE API CRM INBOX)
────────────────────────────────────────────────────────── */
function extractPhoneFromQuote(q: ApiQuote): string {
  if (q.phone && q.phone.replace(/\D/g, '').length >= 10) return q.phone;
  const match = q.message.match(/Telefon:\s*([+\d\s()-]{10,})/i);
  return match?.[1]?.trim() || '';
}

export const QuotesCrmTab: React.FC<{
  apiQuotes: ApiQuote[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
  onUpdateStatus: (id: number | string, status: string) => Promise<void>;
  onDeleteQuote: (id: number | string) => Promise<void>;
}> = ({ apiQuotes, loading, error, onRefresh, onUpdateStatus, onDeleteQuote }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Tümü');
  const [busyId, setBusyId] = useState<string | null>(null);

  const availableStatuses = useMemo(() => {
    const set = new Set<string>(QUOTE_STATUSES);
    for (const q of apiQuotes) {
      if (q.status) set.add(q.status);
    }
    return Array.from(set);
  }, [apiQuotes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apiQuotes.filter((item) => {
      const matchesStatus = statusFilter === 'Tümü' || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.phone || '').toLowerCase().includes(q) ||
        item.serviceType.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [apiQuotes, search, statusFilter]);

  const handleStatusChange = async (id: number | string, nextStatus: string) => {
    setBusyId(`status-${id}`);
    try {
      await onUpdateStatus(id, nextStatus);
    } catch {
      // Toast handled by caller
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number | string) => {
    setBusyId(`del-${id}`);
    try {
      await onDeleteQuote(id);
    } catch {
      // Toast handled by caller
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className={`${inputCls} pl-9`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="İsim, e-posta, telefon, hizmet veya mesajda ara..."
          />
        </div>
        <select
          className={`${inputCls} sm:w-48`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="Tümü">Tüm Durumlar</option>
          {availableStatuses.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void onRefresh()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Yenile</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && apiQuotes.length === 0 ? (
        <div className="p-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500 dark:text-slate-400 inline-flex items-center justify-center gap-2 w-full">
          <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
          <span>Teklif talepleri yükleniyor...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
          Filtrelere uygun teklif talebi bulunamadı.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const phone = extractPhoneFromQuote(q);
            const waMsg = `Merhaba ${q.name}, Apeix (apeix.com.tr) üzerinden "${q.serviceType}" talebinizi aldık. Detayları konuşmak için uygun olduğunuzda dönüş yapabilirsiniz.`;
            const waUrl = phone ? buildWhatsAppUrl(phone, waMsg) : null;
            const statusOptions = availableStatuses.includes(q.status)
              ? availableStatuses
              : [q.status, ...availableStatuses];

            return (
              <div
                key={String(q.id)}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {q.name}
                      </h4>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {q.email}
                      </span>
                      {phone && (
                        <span className="text-xs font-mono tabular-nums text-slate-400">
                          · {phone}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-orange-600 dark:text-orange-400">
                        {q.serviceType}
                      </span>
                      <span className="mx-1.5">·</span>
                      <span className="tabular-nums">{formatTurkishDate(q.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label="Talep durumu"
                      disabled={busyId === `status-${q.id}`}
                      value={q.status}
                      onChange={(e) => void handleStatusChange(q.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100 disabled:opacity-60"
                    >
                      {statusOptions.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {q.message && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-950/70 p-3 rounded-lg">
                    {q.message}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp ile Yanıtla</span>
                      </a>
                    )}
                    <a
                      href={`mailto:${q.email}?subject=${encodeURIComponent(`Apeix Teklif Yanıtı: ${q.serviceType}`)}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>E-Posta Gönder</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === `del-${q.id}`}
                    onClick={() => void handleDelete(q.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50 cursor-pointer"
                  >
                    {busyId === `del-${q.id}` ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    <span>Sil</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   8. FORM, FOOTER & SYSTEM SETTINGS
────────────────────────────────────────────────────────── */
export const SettingsTab: React.FC<{
  state: CmsState;
  authUser: ApiUser;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
  onSaveNow: () => void;
  onReplaceState: (next: CmsState) => void;
  onRequestReset: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}> = ({ state, authUser, onUpdate, onSaveNow, onReplaceState, onRequestReset, onToast }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportCmsJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `apeix-cms-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    onToast('success', 'JSON yedek dosyası indirildi.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importCmsJson(String(reader.result || ''));
      if (res.error) {
        onToast('error', res.error);
      } else if (res.state) {
        onReplaceState(res.state);
        onToast('success', 'Yedek başarıyla geri yüklendi.');
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Top Save Bar */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          İletişim, form ve footer alanlarını doğrudan düzenleyebilirsiniz; değişiklikler otomatik kaydedilir ve ana sayfaya anında yansır.
        </p>
        <button
          type="button"
          onClick={onSaveNow}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Değişiklikleri Kaydet</span>
        </button>
      </div>

      {/* Contact */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          İletişim Bilgileri
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Bölüm Başlığı</label>
            <input
              type="text"
              className={inputCls}
              value={state.contact.sectionTitle}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  contact: { ...p.contact, sectionTitle: e.target.value },
                }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Bölüm Alt Açıklaması</label>
            <textarea
              rows={2}
              className={inputCls}
              value={state.contact.sectionSubtitle}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  contact: { ...p.contact, sectionSubtitle: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Görünen Numara</label>
            <input
              type="text"
              className={inputCls}
              value={state.contact.whatsappDisplay}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  contact: { ...p.contact, whatsappDisplay: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Yönlendirme (Sadece Rakam, 90...)</label>
            <input
              type="text"
              className={`${inputCls} font-mono`}
              value={state.contact.whatsappNumber}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  contact: { ...p.contact, whatsappNumber: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>E-Posta</label>
            <input
              type="email"
              className={inputCls}
              value={state.contact.email}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  contact: { ...p.contact, email: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Konum</label>
            <input
              type="text"
              className={inputCls}
              value={state.contact.location}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  contact: { ...p.contact, location: e.target.value },
                }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Çalışma Saatleri</label>
            <input
              type="text"
              className={inputCls}
              value={state.contact.workingHours}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  contact: { ...p.contact, workingHours: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </div>

      {/* Form Config */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Teklif Formu Metinleri
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Form Başlığı</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.title}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, title: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Gönder Butonu Yazısı</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.submitLabel}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, submitLabel: e.target.value } }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Form Alt Açıklaması</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.subtitle}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, subtitle: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Ad Soyad Etiketi</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.nameLabel}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, nameLabel: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Ad Soyad Yer Tutucu</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.namePlaceholder}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, namePlaceholder: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Telefon Etiketi</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.phoneLabel}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, phoneLabel: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Telefon Yer Tutucu</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.phonePlaceholder}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, phonePlaceholder: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>E-Posta Etiketi</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.emailLabel || 'E-Posta Adresiniz'}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, emailLabel: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>E-Posta Yer Tutucu</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.emailPlaceholder || 'ornek@firma.com.tr'}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, emailPlaceholder: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Proje Türü Etiketi</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.projectTypeLabel}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, projectTypeLabel: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Proje Türü Yer Tutucu</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.projectTypePlaceholder}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, projectTypePlaceholder: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Notlar Etiketi</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.notesLabel}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, notesLabel: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Notlar Yer Tutucu</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.notesPlaceholder}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, notesPlaceholder: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Başarı Mesajı Başlığı</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.successTitle}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, form: { ...p.form, successTitle: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Başarı Mesajı Açıklaması</label>
            <input
              type="text"
              className={inputCls}
              value={state.form.successMessage}
              onChange={(e) =>
                onUpdate((p) => ({
                  ...p,
                  form: { ...p.form, successMessage: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </div>

      {/* Footer Config */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Footer Ayarları
        </h3>
        <div>
          <label className={labelCls}>Marka Özeti</label>
          <textarea
            rows={2}
            className={inputCls}
            value={state.footer.summary}
            onChange={(e) =>
              onUpdate((p) => ({ ...p, footer: { ...p.footer, summary: e.target.value } }))
            }
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Hızlı Bağlantılar Başlığı</label>
            <input
              type="text"
              className={inputCls}
              value={state.footer.quickLinksTitle}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, footer: { ...p.footer, quickLinksTitle: e.target.value } }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Telif Hakkı (Copyright)</label>
            <input
              type="text"
              className={inputCls}
              value={state.footer.copyright}
              onChange={(e) =>
                onUpdate((p) => ({ ...p, footer: { ...p.footer, copyright: e.target.value } }))
              }
            />
          </div>
        </div>
      </div>

      {/* Active Backend Session Info */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-orange-500" />
              <span>Aktif Oturum &amp; API Bağlantısı</span>
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Kimlik doğrulama ve hizmet/teklif işlemleri güvenli JWT ile <span className="font-mono">https://api.apeix.com.tr</span> üzerinden çalışır.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="text-slate-400">Ad Soyad</div>
            <div className="mt-1 font-semibold text-slate-900 dark:text-white truncate">
              {authUser.name || '—'}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="text-slate-400">E-Posta</div>
            <div className="mt-1 font-semibold text-slate-900 dark:text-white truncate">
              {authUser.email}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <div className="text-slate-400">Yetki Rolü</div>
            <div className="mt-1 font-semibold text-orange-600 dark:text-orange-400 uppercase">
              {authUser.role || 'admin'}
            </div>
          </div>
        </div>
      </div>

      {/* System & Backup */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Sistem &amp; Yedekleme
        </h3>
        <div className="max-w-xs">
          <label className={labelCls}>Slider Geçiş Süresi (ms)</label>
          <input
            type="number"
            min={2000}
            max={15000}
            step={500}
            className={`${inputCls} tabular-nums`}
            value={state.settings.sliderIntervalMs}
            onChange={(e) =>
              onUpdate((p) => ({
                ...p,
                settings: {
                  ...p.settings,
                  sliderIntervalMs: Number(e.target.value) || 4500,
                },
              }))
            }
          />
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-orange-500 text-white text-xs font-semibold hover:bg-orange-500 dark:hover:bg-orange-600 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>JSON Dışa Aktar</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>JSON İçe Aktar</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Varsayılana Sıfırla</span>
          </button>
        </div>
      </div>
    </div>
  );
};
