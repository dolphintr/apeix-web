import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import type { DemoType } from '../../types/cms';
import {
  ApeixItDemo,
  ElmalandiDemo,
  EmlakDemo,
  KiyaslandiDemo,
  MinipazarDemo,
  QrMenuDemo,
} from './DemoSims';

interface DemoModalProps {
  demoType: DemoType | null;
  title?: string;
  onClose: () => void;
}

const DEMO_TITLES: Record<Exclude<DemoType, 'none'>, { title: string; subtitle: string }> = {
  elmalandi: {
    title: 'Elmalandı — İnteraktif Teklif Simülasyonu',
    subtitle: 'Servis tekliflerini inceleyin ve onay sonrası gizli telefon numarasını açın.',
  },
  kiyaslandi: {
    title: 'Kıyaslandı — Fiyat Karşılaştırma Simülasyonu',
    subtitle: 'Farklı satıcıların fiyatlarını ve teknik özellikleri anlık karşılaştırın.',
  },
  minipazar: {
    title: 'MiniPazar — Akıllı İlan Asistanı Simülasyonu',
    subtitle: 'Tek bir ürün bilgisinden satışa hazır başlık, açıklama ve fiyat bandı üretin.',
  },
  apeix_it: {
    title: 'Apeix IT — Sunucu & Ağ İzleme Simülasyonu',
    subtitle: 'Canlı metrik yenileme ve bakım modu akışını doğrudan deneyimleyin.',
  },
  qr_menu: {
    title: 'LezzetQR — İnteraktif Masa Menüsü Simülasyonu',
    subtitle: 'Kategori filtreleyin, ürünleri sepete ekleyin ve siparişi onaylayın.',
  },
  emlak: {
    title: 'EmlakVitrini — İlan Portalı Simülasyonu',
    subtitle: 'Şehir ve oda sayısına göre filtreleyip gösterim randevusu oluşturun.',
  },
};

export const DemoModal: React.FC<DemoModalProps> = ({ demoType, title, onClose }) => {
  useEffect(() => {
    if (!demoType || demoType === 'none') return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKey);
    };
  }, [demoType, onClose]);

  if (!demoType || demoType === 'none') return null;
  const meta = DEMO_TITLES[demoType];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title || meta.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-fade-in w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-2xl">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 bg-slate-50/80 dark:bg-slate-900/70">
          <div>
            <p className="text-[11px] font-semibold text-orange-600 dark:text-orange-400">
              İnteraktif Canlı Demo
            </p>
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mt-0.5">
              {meta.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {meta.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Demoyu kapat"
            className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Simulation Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {demoType === 'elmalandi' && <ElmalandiDemo />}
          {demoType === 'kiyaslandi' && <KiyaslandiDemo />}
          {demoType === 'minipazar' && <MinipazarDemo />}
          {demoType === 'apeix_it' && <ApeixItDemo />}
          {demoType === 'qr_menu' && <QrMenuDemo />}
          {demoType === 'emlak' && <EmlakDemo />}
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Benzer bir platformu markanıza özel geliştirebiliriz.
          </span>
          <a
            href="#teklif"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Bu Proje İçin Teklif Al
          </a>
        </div>
      </div>
    </div>
  );
};
