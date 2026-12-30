import React, { useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { ApiWorkStep, ApiWorkStepPayload } from '../../services/apeixApi';

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500';
const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

interface StepFormState {
  id: number | null;
  stepNumber: string;
  title: string;
  description: string;
  order: string;
  isActive: boolean;
}

interface AdminWorkStepsTabProps {
  workSteps: ApiWorkStep[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
  onCreateStep: (payload: ApiWorkStepPayload) => Promise<void>;
  onUpdateStep: (id: number, payload: ApiWorkStepPayload) => Promise<void>;
  onDeleteStep: (id: number) => Promise<void>;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const AdminWorkStepsTab: React.FC<AdminWorkStepsTabProps> = ({
  workSteps,
  loading,
  error,
  onRefresh,
  onCreateStep,
  onUpdateStep,
  onDeleteStep,
  onToast,
}) => {
  const [editing, setEditing] = useState<StepFormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openNewStep = () => {
    setActionError(null);
    const nextOrder = workSteps.length + 1;
    setEditing({
      id: null,
      stepNumber: String(nextOrder).padStart(2, '0'),
      title: '',
      description: '',
      order: String(nextOrder),
      isActive: true,
    });
  };

  const openEditStep = (step: ApiWorkStep) => {
    setActionError(null);
    setEditing({
      id: step.id,
      stepNumber: step.stepNumber,
      title: step.title,
      description: step.description,
      order: String(step.order),
      isActive: step.isActive !== false,
    });
  };

  const closeModal = () => {
    setEditing(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;

    const cleanTitle = editing.title.trim();
    const cleanDescription = editing.description.trim();
    const parsedOrder = Math.max(1, Number(editing.order) || 1);
    const cleanNumber =
      editing.stepNumber.trim() || String(parsedOrder).padStart(2, '0');

    if (!cleanTitle) {
      onToast('error', 'Lütfen adım başlığını girin.');
      return;
    }

    setSaving(true);
    setActionError(null);
    try {
      const payload: ApiWorkStepPayload = {
        stepNumber: cleanNumber,
        title: cleanTitle,
        description: cleanDescription,
        order: parsedOrder,
        isActive: editing.isActive,
      };
      if (editing.id === null) {
        await onCreateStep(payload);
      } else {
        await onUpdateStep(editing.id, payload);
      }
      closeModal();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Çalışma adımı kaydedilemedi.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    setActionError(null);
    try {
      await onDeleteStep(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Çalışma adımı silinemedi.'
      );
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
              Çalışma Adımları ({workSteps.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Canlı API (<span className="font-mono">api.apeix.com.tr/api/admin/work-steps</span>) üzerinden yönetilir ve ana sayfadaki &quot;Çalışma Şeklimiz&quot; bölümüne yansır.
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
              onClick={openNewStep}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Adım Ekle</span>
            </button>
          </div>
        </div>

        {(error || actionError) && (
          <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{actionError || error}</span>
          </div>
        )}

        {loading && workSteps.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400 inline-flex items-center justify-center gap-2 w-full">
            <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
            <span>Çalışma adımları yükleniyor...</span>
          </div>
        ) : workSteps.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
            Henüz kayıtlı çalışma adımı bulunmuyor. &quot;Yeni Adım Ekle&quot; butonuyla ekleyebilirsiniz.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {workSteps.map((step) => (
              <div
                key={step.id}
                className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono tabular-nums text-xl font-bold text-orange-500">
                      {step.stepNumber}
                    </span>
                    <div className="flex items-center gap-2 text-[11px] font-semibold">
                      <span className="text-slate-400 tabular-nums">
                        Sıra: {step.order}
                      </span>
                      <span
                        className={
                          step.isActive !== false
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-400'
                        }
                      >
                        {step.isActive !== false ? 'Aktif' : 'Pasif'}
                      </span>
                    </div>
                  </div>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {step.title}
                  </h4>
                  {step.description && (
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {step.description}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => openEditStep(step)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Düzenle</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === step.id}
                    onClick={() => void handleDelete(step.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50 cursor-pointer"
                  >
                    {deletingId === step.id ? (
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

      {/* Add / Edit Step Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="animate-fade-in w-full max-w-lg rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {editing.id === null ? 'Yeni Çalışma Adımı' : 'Adımı Düzenle'}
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Adım Numarası</label>
                  <input
                    className={`${inputCls} font-mono`}
                    value={editing.stepNumber}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, stepNumber: e.target.value } : null
                      )
                    }
                    placeholder="01"
                  />
                </div>
                <div>
                  <label className={labelCls}>Sıra No</label>
                  <input
                    type="number"
                    min={1}
                    className={inputCls}
                    value={editing.order}
                    onChange={(e) =>
                      setEditing((prev) =>
                        prev ? { ...prev, order: e.target.value } : null
                      )
                    }
                    placeholder="1"
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Başlık *</label>
                <input
                  className={inputCls}
                  value={editing.title}
                  onChange={(e) =>
                    setEditing((prev) =>
                      prev ? { ...prev, title: e.target.value } : null
                    )
                  }
                  placeholder="Örn: Keşif & Kapsam Belirleme"
                />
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
                  placeholder="Bu adımda yapılan çalışmaları kısaca açıklayın."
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
                Aktif mi? (Ana sayfadaki Çalışma Şeklimiz bölümünde göster)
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
