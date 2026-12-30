import React, { useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  slugifyTurkish,
  type ApiDemoCategory,
  type ApiDemoCategoryPayload,
} from '../../services/apeixApi';

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500';
const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

interface CategoryFormState {
  id: number | null;
  name: string;
  slug: string;
  isActive: boolean;
}

interface AdminDemoCategoriesTabProps {
  categories: ApiDemoCategory[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
  onCreateCategory: (payload: ApiDemoCategoryPayload) => Promise<void>;
  onUpdateCategory: (id: number, payload: ApiDemoCategoryPayload) => Promise<void>;
  onDeleteCategory: (id: number) => Promise<void>;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AdminDemoCategoriesTab: React.FC<AdminDemoCategoriesTabProps> = ({
  categories,
  loading,
  error,
  onRefresh,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
  onToast,
}) => {
  const [editing, setEditing] = useState<CategoryFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openNewCategory = () => {
    setActionError(null);
    setEditing({
      id: null,
      name: '',
      slug: '',
      isActive: true,
    });
  };

  const openEditCategory = (cat: ApiDemoCategory) => {
    setActionError(null);
    setEditing({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      isActive: cat.isActive !== false,
    });
  };

  const closeModal = () => {
    setEditing(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const cleanName = editing.name.trim();
    const cleanSlug = slugifyTurkish(editing.slug.trim() || cleanName);

    if (!cleanName) {
      onToast('error', 'Lütfen kategori adını girin.');
      return;
    }
    if (!cleanSlug) {
      onToast('error', 'Lütfen geçerli bir URL kısa adı (slug) girin.');
      return;
    }

    setSaving(true);
    setActionError(null);
    try {
      const payload: ApiDemoCategoryPayload = {
        name: cleanName,
        slug: cleanSlug,
        isActive: editing.isActive,
      };
      if (editing.id === null) {
        await onCreateCategory(payload);
      } else {
        await onUpdateCategory(editing.id, payload);
      }
      closeModal();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Kategori kaydedilemedi.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: ApiDemoCategory) => {
    setDeletingId(cat.id);
    setActionError(null);
    try {
      await onDeleteCategory(cat.id);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Bu kategoriye bağlı demolar bulunduğu için silinemez.';
      setActionError(msg);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Demo Kategorileri ({categories.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Canlı API (<span className="font-mono">api.apeix.com.tr/api/admin/demo-categories</span>) üzerinden yönetilir. Demo projeler bu kategorilere ilişkisel olarak bağlanır.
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
              onClick={openNewCategory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Kategori Ekle</span>
            </button>
          </div>
        </div>

        {(error || actionError) && (
          <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{actionError || error}</span>
          </div>
        )}

        {loading && categories.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 inline-flex items-center justify-center gap-2 w-full">
            <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
            <span>Kategoriler yükleniyor...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
            Henüz demo kategorisi oluşturulmamış. &quot;Yeni Kategori Ekle&quot; butonuyla başlayabilirsiniz.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            {categories.map((cat) => {
              const demoCount = cat._count?.demos ?? 0;
              return (
                <div
                  key={cat.id}
                  className="p-4 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-orange-500 flex items-center justify-center shrink-0">
                      <Tag className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                          {cat.name}
                        </h4>
                        <span
                          className={`text-[11px] font-semibold ${
                            cat.isActive !== false
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {cat.isActive !== false ? 'Aktif' : 'Pasif'}
                        </span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono text-[11px]">/{cat.slug}</span>
                        <span className="tabular-nums font-medium">
                          Bağlı Demo: <strong className="text-slate-700 dark:text-slate-200">{demoCount}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditCategory(cat)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Düzenle</span>
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === cat.id}
                      onClick={() => void handleDelete(cat)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50 cursor-pointer"
                    >
                      {deletingId === cat.id ? (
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

      {/* Add / Edit Category Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="animate-fade-in w-full max-w-md rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {editing.id === null ? 'Yeni Demo Kategorisi' : 'Kategoriyi Düzenle'}
              </h4>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className={labelCls}>Kategori Adı *</label>
                <input
                  className={inputCls}
                  value={editing.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setEditing((prev) =>
                      prev
                        ? {
                            ...prev,
                            name: nextName,
                            slug:
                              prev.id === null &&
                              (!prev.slug || prev.slug === slugifyTurkish(prev.name))
                                ? slugifyTurkish(nextName)
                                : prev.slug,
                          }
                        : null
                    );
                  }}
                  placeholder="Örn: E-Ticaret & Pazaryeri"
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
                  placeholder="e-ticaret-pazaryeri"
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
                Aktif mi? (Ana sayfa filtre sekmelerinde göster)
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
