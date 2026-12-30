import React, { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  ImagePlus,
  Layers,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import {
  resolveDemoImageUrl,
  sanitizeExternalUrl,
  slugifyTurkish,
  uploadAdminDemoImage,
  type ApiDemo,
  type ApiDemoCategory,
  type ApiDemoPayload,
} from '../../services/apeixApi';

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500';
const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

interface DemoFormState {
  id: number | null;
  title: string;
  slug: string;
  categoryId: string;
  description: string;
  demoUrl: string;
  imageUrl: string;
  featuresText: string;
  isActive: boolean;
}

interface AdminDemosTabProps {
  jwtToken: string;
  apiDemos: ApiDemo[];
  categories: ApiDemoCategory[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
  onCreateDemo: (payload: ApiDemoPayload) => Promise<void>;
  onUpdateDemo: (id: number, payload: ApiDemoPayload) => Promise<void>;
  onDeleteDemo: (id: number) => Promise<void>;
  onOpenCategories?: () => void;
  onUnauthorized: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AdminDemosTab: React.FC<AdminDemosTabProps> = ({
  jwtToken,
  apiDemos,
  categories,
  loading,
  error,
  onRefresh,
  onCreateDemo,
  onUpdateDemo,
  onDeleteDemo,
  onOpenCategories,
  onUnauthorized,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<DemoFormState | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [localPreview, setLocalPreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (localPreview) {
        URL.revokeObjectURL(localPreview);
      }
    };
  }, [localPreview]);

  const resetUploadState = () => {
    if (localPreview) {
      URL.revokeObjectURL(localPreview);
    }
    setLocalPreview('');
    setPendingFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openNewDemo = () => {
    resetUploadState();
    const defaultCat = categories.find((c) => c.isActive !== false) || categories[0];
    setEditing({
      id: null,
      title: '',
      slug: '',
      categoryId: defaultCat ? String(defaultCat.id) : '',
      description: '',
      demoUrl: '',
      imageUrl: '',
      featuresText: '',
      isActive: true,
    });
  };

  const openEditDemo = (demo: ApiDemo) => {
    resetUploadState();
    const initialCatId =
      demo.categoryId ?? demo.category?.id ?? null;
    setEditing({
      id: demo.id,
      title: demo.title,
      slug: demo.slug,
      categoryId: initialCatId !== null && initialCatId > 0 ? String(initialCatId) : '',
      description: demo.description,
      demoUrl: demo.demoUrl,
      imageUrl: demo.imageUrl,
      featuresText: demo.features.join('\n'),
      isActive: demo.isActive !== false,
    });
  };

  const closeModal = () => {
    resetUploadState();
    setEditing(null);
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      onToast('error', 'Lütfen PNG, JPEG, WebP veya GIF formatında bir görsel seçin.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      onToast('error', 'Görsel boyutu en fazla 10 MB olabilir.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (localPreview) {
      URL.revokeObjectURL(localPreview);
    }
    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setPendingFile(file);

    // Immediately upload to multipart endpoint so imageUrl is ready
    setUploadingImage(true);
    try {
      const uploaded = await uploadAdminDemoImage(jwtToken, file);
      setEditing((prev) => (prev ? { ...prev, imageUrl: uploaded.imageUrl } : null));
      setPendingFile(null);
      onToast('success', 'Görsel sunucuya yüklendi.');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Görsel yüklenirken hata oluştu.';
      if (err && typeof err === 'object' && 'status' in err && (err as { status?: number }).status === 401) {
        onUnauthorized();
      } else {
        onToast('error', message);
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveDemo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const cleanTitle = editing.title.trim();
    const cleanSlug = slugifyTurkish(editing.slug.trim() || cleanTitle);
    const numericCategoryId = Number(editing.categoryId);
    const cleanDescription = editing.description.trim();
    const cleanDemoUrl = editing.demoUrl.trim();
    let finalImageUrl = editing.imageUrl.trim();

    if (!cleanTitle) {
      onToast('error', 'Lütfen demo başlığını girin.');
      return;
    }
    if (!cleanSlug) {
      onToast('error', 'Lütfen geçerli bir slug (URL kısa adı) girin.');
      return;
    }
    if (!Number.isFinite(numericCategoryId) || numericCategoryId <= 0) {
      onToast('error', 'Lütfen listeden bir demo kategorisi seçin.');
      return;
    }
    if (cleanDemoUrl && !sanitizeExternalUrl(cleanDemoUrl)) {
      onToast('error', 'Canlı demo linki http:// veya https:// ile başlamalıdır.');
      return;
    }

    const features = editing.featuresText
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      // If user hit Save while a file was still pending (e.g. previous upload failed), upload now
      if (pendingFile) {
        setUploadingImage(true);
        try {
          const uploaded = await uploadAdminDemoImage(jwtToken, pendingFile);
          finalImageUrl = uploaded.imageUrl;
          setPendingFile(null);
        } finally {
          setUploadingImage(false);
        }
      }

      const payload: ApiDemoPayload = {
        title: cleanTitle,
        slug: cleanSlug,
        categoryId: numericCategoryId,
        description: cleanDescription,
        demoUrl: cleanDemoUrl,
        imageUrl: finalImageUrl,
        features,
        isActive: editing.isActive,
      };

      if (editing.id === null) {
        await onCreateDemo(payload);
      } else {
        await onUpdateDemo(editing.id, payload);
      }
      closeModal();
    } catch {
      // Error toast is surfaced by parent handler
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    try {
      await onDeleteDemo(id);
    } catch {
      // Error toast handled by parent
    } finally {
      setDeletingId(null);
    }
  };

  const activePreviewUrl = localPreview || resolveDemoImageUrl(editing?.imageUrl);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Demo &amp; Hazır Proje Yönetimi ({apiDemos.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Canlı API (<span className="font-mono">api.apeix.com.tr/api/admin/demos</span>) üzerinden yönetilir ve ana sayfadaki Demolar vitrinine anında yansır.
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
              onClick={openNewDemo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Demo Ekle</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        {loading && apiDemos.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 inline-flex items-center justify-center gap-2 w-full">
            <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
            <span>Demolar yükleniyor...</span>
          </div>
        ) : apiDemos.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
            Henüz demo proje eklenmemiş. &quot;Yeni Demo Ekle&quot; butonuyla ilk demoyu oluşturabilirsiniz.
          </div>
        ) : (
          <div className="space-y-3">
            {apiDemos.map((demo) => {
              const imgUrl = resolveDemoImageUrl(demo.imageUrl);
              const liveUrl = sanitizeExternalUrl(demo.demoUrl);
              return (
                <div
                  key={demo.id}
                  className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <div className="sm:w-44 aspect-[16/10] rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={demo.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Layers className="w-6 h-6 text-slate-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="flex items-center flex-wrap gap-2 text-xs">
                        <span className="font-semibold text-orange-600 dark:text-orange-400">
                          {demo.category?.name || 'Kategori Yok'}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">
                          /{demo.slug}
                        </span>
                        <span
                          className={`text-[11px] font-semibold ${
                            demo.isActive !== false
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {demo.isActive !== false ? 'Yayında' : 'Taslak'}
                        </span>
                      </div>

                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                        {demo.title}
                      </h4>

                      {demo.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 mt-1">
                          {demo.description}
                        </p>
                      )}

                      {demo.features.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {demo.features.slice(0, 5).map((feat, idx) => (
                            <span
                              key={`${demo.id}-admin-feat-${idx}`}
                              className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300"
                            >
                              {feat}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => openEditDemo(demo)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Düzenle</span>
                      </button>

                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Aç</span>
                        </a>
                      )}

                      <button
                        type="button"
                        disabled={deletingId === demo.id}
                        onClick={() => void handleDelete(demo.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50 cursor-pointer"
                      >
                        {deletingId === demo.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        <span>Sil</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Demo Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveDemo}
            className="animate-fade-in w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {editing.id === null ? 'Yeni Demo Ekle' : 'Demoyu Düzenle'}
              </h4>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {/* Multipart Image Upload & Preview */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Demo Kapak Görseli
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => void handleFileSelected(e)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-orange-500 text-white text-xs font-semibold hover:bg-orange-500 dark:hover:bg-orange-600 disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      {uploadingImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" />
                      )}
                      <span>{uploadingImage ? 'Yükleniyor...' : 'Bilgisayardan Yükle'}</span>
                    </button>
                    {(editing.imageUrl || localPreview) && (
                      <button
                        type="button"
                        onClick={() => {
                          resetUploadState();
                          setEditing((prev) => (prev ? { ...prev, imageUrl: '' } : null));
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Temizle
                      </button>
                    )}
                  </div>
                </div>

                <div className="aspect-[16/9] max-h-52 w-full rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
                  {activePreviewUrl ? (
                    <img
                      src={activePreviewUrl}
                      alt="Demo görsel önizlemesi"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-slate-400">
                      <Layers className="w-7 h-7" />
                      <span className="text-[11px]">
                        PNG, JPEG, WebP veya GIF (maks. 10 MB)
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className={labelCls}>Görsel URL (Otomatik doldurulur veya harici URL girin)</label>
                  <input
                    className={`${inputCls} font-mono text-xs`}
                    value={editing.imageUrl}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, imageUrl: e.target.value } : null
                      )
                    }
                    placeholder="/uploads/demos/ornek.jpg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Başlık *</label>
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
                                prev.id === null &&
                                (!prev.slug || prev.slug === slugifyTurkish(prev.title))
                                  ? slugifyTurkish(nextTitle)
                                  : prev.slug,
                            }
                          : null
                      );
                    }}
                    placeholder="Örn: E-Ticaret Hazır Sistem"
                  />
                </div>
                <div>
                  <label className={labelCls}>URL Kısa Adı (Slug) *</label>
                  <input
                    className={`${inputCls} font-mono text-xs`}
                    value={editing.slug}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, slug: e.target.value } : null
                      )
                    }
                    onBlur={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, slug: slugifyTurkish(e.target.value) } : null
                      )
                    }
                    placeholder="e-ticaret-hazir-sistem"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Kategori *</label>
                  {categories.length === 0 ? (
                    <div className="p-2.5 rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
                      <span>Önce bir demo kategorisi ekleyin.</span>
                      {onOpenCategories && (
                        <button
                          type="button"
                          onClick={() => {
                            closeModal();
                            onOpenCategories();
                          }}
                          className="font-semibold underline hover:no-underline cursor-pointer shrink-0"
                        >
                          Kategori Ekle
                        </button>
                      )}
                    </div>
                  ) : (
                    <select
                      className={inputCls}
                      value={editing.categoryId}
                      onChange={(e) =>
                        setEditing((prev) =>
                          prev ? { ...prev, categoryId: e.target.value } : null
                        )
                      }
                      required
                    >
                      <option value="">Kategori seçin...</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={String(cat.id)}>
                          {cat.name}
                          {cat.isActive === false ? ' (Pasif)' : ''}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div>
                  <label className={labelCls}>Canlı Demo Linki (demoUrl)</label>
                  <input
                    type="url"
                    className={inputCls}
                    value={editing.demoUrl}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, demoUrl: e.target.value } : null
                      )
                    }
                    placeholder="https://demo.apeix.com.tr"
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Açıklama</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, description: e.target.value } : null
                    )
                  }
                  placeholder="Demonun özelliklerini, kullanım senaryosunu ve sağladığı avantajları kısaca açıklayın."
                />
              </div>

              <div>
                <label className={labelCls}>Özellikler (Virgülle veya her satıra bir madde)</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editing.featuresText}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, featuresText: e.target.value } : null
                    )
                  }
                  placeholder={'Mobil Uyumlu\nYönetim Paneli\nHızlı Arama & Filtre'}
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
                Yayında mı? (Ana sayfadaki Demolar vitrininde göster)
              </label>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeModal}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={saving || uploadingImage}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>
                  {uploadingImage
                    ? 'Görsel yükleniyor...'
                    : saving
                    ? 'Kaydediliyor...'
                    : 'Kaydet'}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
