import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Link2,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { updateAdminCredentials, type AdminSessionPayload } from '../../services/adminAuth';
import {
  DEMO_TYPE_OPTIONS,
  QUOTE_STATUSES,
  type CmsState,
  type DemoType,
  type ProjectItem,
  type QuoteStatus,
  type ServiceIconName,
} from '../../types/cms';
import { exportCmsJson, importCmsJson } from '../../services/cmsRepository';
import { buildWhatsAppUrl, formatTurkishDate } from '../../utils/imageFallback';
import { SERVICE_ICON_OPTIONS, ServiceIcon } from '../ServiceIcon';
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
   6. SERVICES & PROCESS MANAGER
────────────────────────────────────────────────────────── */
export const ServicesProcessTab: React.FC<{
  state: CmsState;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
}> = ({ state, onUpdate }) => {
  const addService = () => {
    onUpdate((prev) => ({
      ...prev,
      services: [
        ...prev.services,
        {
          id: `srv-${Date.now()}`,
          icon: 'Globe',
          title: 'Yeni Hizmet',
          description: 'Bu hizmetin işletmenize sağladığı değeri kısaca açıklayın.',
          badge: 'Özel Çözüm',
        },
      ],
    }));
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
      {/* Services */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Hizmet Kartları ({state.services.length})
          </h3>
          <button
            type="button"
            onClick={addService}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Hizmet Ekle</span>
          </button>
        </div>

        <div className="space-y-3">
          {state.services.map((srv, idx) => (
            <div
              key={srv.id}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
                    <ServiceIcon name={srv.icon} className="w-4 h-4" />
                  </div>
                  <select
                    value={srv.icon}
                    onChange={(e) =>
                      onUpdate((prev) => ({
                        ...prev,
                        services: prev.services.map((s) =>
                          s.id === srv.id
                            ? { ...s, icon: e.target.value as ServiceIconName }
                            : s
                        ),
                      }))
                    }
                    className="px-2.5 py-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
                  >
                    {SERVICE_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        services: moveItem(prev.services, idx, -1),
                      }))
                    }
                    className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === state.services.length - 1}
                    onClick={() =>
                      onUpdate((prev) => ({
                        ...prev,
                        services: moveItem(prev.services, idx, 1),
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
                        services: prev.services.filter((s) => s.id !== srv.id),
                      }))
                    }
                    className="w-8 h-8 rounded-md border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  className={inputCls}
                  value={srv.title}
                  placeholder="Hizmet Başlığı"
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      services: prev.services.map((s) =>
                        s.id === srv.id ? { ...s, title: e.target.value } : s
                      ),
                    }))
                  }
                />
                <input
                  className={inputCls}
                  value={srv.badge}
                  placeholder="Özellik etiketi"
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      services: prev.services.map((s) =>
                        s.id === srv.id ? { ...s, badge: e.target.value } : s
                      ),
                    }))
                  }
                />
              </div>

              <textarea
                rows={2}
                className={inputCls}
                value={srv.description}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    services: prev.services.map((s) =>
                      s.id === srv.id ? { ...s, description: e.target.value } : s
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>

      {/* Process Steps */}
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
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   7. QUOTE REQUESTS (CRM INBOX)
────────────────────────────────────────────────────────── */
export const QuotesCrmTab: React.FC<{
  state: CmsState;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}> = ({ state, onUpdate, onToast }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Tümü');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.quotes.filter((item) => {
      const matchesStatus = statusFilter === 'Tümü' || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.projectType.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [state.quotes, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            className={`${inputCls} pl-9`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="İsim, telefon, proje veya notlarda ara..."
          />
        </div>
        <select
          className={`${inputCls} sm:w-48`}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="Tümü">Tüm Durumlar</option>
          {QUOTE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
          Filtrelere uygun teklif talebi bulunamadı.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => {
            const waMsg = `Merhaba ${q.name}, Apeix (apeix.com.tr) üzerinden "${q.projectType}" talebinizi aldık. Detayları konuşmak için uygun olduğunuzda dönüş yapabilirsiniz.`;
            const waUrl = buildWhatsAppUrl(q.phone, waMsg);
            return (
              <div
                key={q.id}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center flex-wrap gap-2">
                      <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {q.name}
                      </h4>
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {q.phone}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-orange-600 dark:text-orange-400">
                        {q.projectType}
                      </span>
                      <span className="mx-1.5">·</span>
                      <span className="tabular-nums">{formatTurkishDate(q.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label="Talep durumu"
                      value={q.status}
                      onChange={(e) => {
                        onUpdate((prev) => ({
                          ...prev,
                          quotes: prev.quotes.map((item) =>
                            item.id === q.id
                              ? { ...item, status: e.target.value as QuoteStatus }
                              : item
                          ),
                        }));
                        onToast('success', 'Talep durumu güncellendi.');
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100"
                    >
                      {QUOTE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {q.notes && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950/70 p-3 rounded-lg">
                    {q.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp ile Yanıtla</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      onUpdate((prev) => ({
                        ...prev,
                        quotes: prev.quotes.filter((item) => item.id !== q.id),
                      }));
                      onToast('info', 'Teklif talebi silindi.');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
  authSession: AdminSessionPayload;
  onAuthUpdated: (next: AdminSessionPayload) => void;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
  onSaveNow: () => void;
  onReplaceState: (next: CmsState) => void;
  onRequestReset: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}> = ({ state, authSession, onAuthUpdated, onUpdate, onSaveNow, onReplaceState, onRequestReset, onToast }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState(authSession.username);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [newSecretPath, setNewSecretPath] = useState(authSession.secretPath);
  const [savingAuth, setSavingAuth] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const privateEntryUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/#${authSession.secretPath}`
      : `/${authSession.secretPath}`;

  const handleCopyPrivateLink = () => {
    navigator.clipboard?.writeText(privateEntryUrl).catch(() => {});
    setCopiedLink(true);
    onToast('success', 'Gizli giriş bağlantısı kopyalandı.');
    window.setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleSaveSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      onToast('error', 'Değişiklikleri kaydetmek için mevcut şifrenizi girin.');
      return;
    }
    if (newPassword && newPassword.length < 8) {
      onToast('error', 'Yeni şifre en az 8 karakter olmalıdır.');
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      onToast('error', 'Yeni şifreler birbiriyle eşleşmiyor.');
      return;
    }

    setSavingAuth(true);
    try {
      const updated = await updateAdminCredentials(authSession.token, {
        currentPassword,
        newUsername:
          !authSession.envControlled && newUsername.trim() !== authSession.username
            ? newUsername.trim()
            : undefined,
        newPassword: !authSession.envControlled && newPassword ? newPassword : undefined,
        newSecretPath:
          !authSession.secretPathEnvControlled && newSecretPath.trim() !== authSession.secretPath
            ? newSecretPath.trim()
            : undefined,
      });
      onAuthUpdated({
        ...authSession,
        ...updated,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast('success', 'Güvenlik ve oturum bilgileri güncellendi.');
    } catch (err) {
      onToast(
        'error',
        err instanceof Error ? err.message : 'Bilgiler güncellenirken hata oluştu.'
      );
    } finally {
      setSavingAuth(false);
    }
  };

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

      {/* Private Entry Link & Credentials */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-orange-500" />
              <span>Gizli Panel Bağlantısı &amp; Oturum Bilgileri</span>
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Yönetim paneli ana sayfada gizlidir; yalnızca aşağıdaki özel link ile erişilebilir.
            </p>
          </div>
        </div>

        {/* Copyable Private Link Box */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link2 className="w-4 h-4 text-orange-500 shrink-0" />
            <span className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate">
              {privateEntryUrl}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyPrivateLink}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 dark:bg-orange-500 text-white text-xs font-semibold hover:bg-orange-500 dark:hover:bg-orange-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Kopyalandı' : 'Linki Kopyala'}</span>
          </button>
        </div>

        <form onSubmit={handleSaveSecurity} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Gizli Link Anahtarı</label>
              <input
                type="text"
                disabled={authSession.secretPathEnvControlled}
                className={`${inputCls} font-mono text-xs disabled:opacity-60`}
                value={newSecretPath}
                onChange={(e) => setNewSecretPath(e.target.value)}
                placeholder="ozel-panel-9482"
              />
            </div>
            <div>
              <label className={labelCls}>Kullanıcı Adı / E-posta</label>
              <input
                type="text"
                disabled={authSession.envControlled}
                className={`${inputCls} disabled:opacity-60`}
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Yeni Şifre (isteğe bağlı)</label>
              <input
                type="password"
                disabled={authSession.envControlled}
                autoComplete="new-password"
                className={`${inputCls} disabled:opacity-60`}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="En az 8 karakter"
              />
            </div>
            <div>
              <label className={labelCls}>Yeni Şifre Tekrar</label>
              <input
                type="password"
                disabled={authSession.envControlled}
                autoComplete="new-password"
                className={`${inputCls} disabled:opacity-60`}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Şifreyi tekrar girin"
              />
            </div>
          </div>

          {authSession.envControlled && authSession.secretPathEnvControlled ? (
            <p className="text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-lg px-3.5 py-2.5">
              Gizli link, kullanıcı adı ve şifre sunucu ortam değişkenleri (<strong>Settings → Secrets</strong> / Coolify <strong>Environment Variables</strong>) ile yönetildiği için bu kart salt okunurdur. Değişiklikleri oradan yapıp yeniden başlatabilirsiniz.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className={labelCls}>Mevcut Şifreniz (Onay için gerekli)</label>
                  <input
                    type="password"
                    autoComplete="current-password"
                    className={inputCls}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <div className="flex sm:justify-end">
                  <button
                    type="submit"
                    disabled={savingAuth}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {savingAuth ? 'Kaydediliyor...' : 'Giriş Bilgilerini Güncelle'}
                  </button>
                </div>
              </div>

              {(authSession.envControlled || authSession.secretPathEnvControlled) && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                  Not: Sunucu ortam değişkenleri ile tanımlanan alanlar güvenlik gereği yalnızca sunucu Secrets panelinden değiştirilebilir.
                </p>
              )}
            </>
          )}
        </form>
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
