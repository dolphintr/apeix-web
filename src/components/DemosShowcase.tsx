import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ExternalLink,
  Layers,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  fetchPublicDemoBySlug,
  fetchPublicDemos,
  resolveDemoImageUrl,
  sanitizeExternalUrl,
  type ApiDemo,
} from '../services/apeixApi';

interface DemosShowcaseProps {
  demos: ApiDemo[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onRequestQuoteForDemo: (demoTitle: string) => void;
}

const DemoThumbnail: React.FC<{
  imageUrl: string;
  title: string;
  aspectClass?: string;
}> = ({ imageUrl, title, aspectClass = 'aspect-[16/10]' }) => {
  const [failed, setFailed] = useState(false);
  const resolved = resolveDemoImageUrl(imageUrl);

  useEffect(() => {
    setFailed(false);
  }, [resolved]);

  if (!resolved || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-slate-100 dark:bg-slate-800/80 flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-slate-500`}
      >
        <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-orange-500">
          <Layers className="w-6 h-6" />
        </div>
        <span className="text-[11px] font-medium px-4 text-center line-clamp-1">
          {title}
        </span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full bg-slate-100 dark:bg-slate-800 overflow-hidden`}>
      <img
        src={resolved}
        alt={title}
        loading="lazy"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
  );
};

export const DemosShowcase: React.FC<DemosShowcaseProps> = ({
  demos,
  loading,
  error,
  onRetry,
  onRequestQuoteForDemo,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tümü');
  const [filteredDemos, setFilteredDemos] = useState<ApiDemo[] | null>(null);
  const [filterLoading, setFilterLoading] = useState(false);
  const [filterError, setFilterError] = useState<string | null>(null);

  // Detail modal state
  const [detailDemo, setDetailDemo] = useState<ApiDemo | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const activeDemos = useMemo(
    () => demos.filter((d) => d.isActive !== false),
    [demos]
  );

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const d of activeDemos) {
      const cat = d.category.trim();
      if (cat) unique.add(cat);
    }
    return ['Tümü', ...Array.from(unique)];
  }, [activeDemos]);

  // Reset filter if active category disappears after admin update
  useEffect(() => {
    if (selectedCategory !== 'Tümü' && !categories.includes(selectedCategory)) {
      setSelectedCategory('Tümü');
      setFilteredDemos(null);
      setFilterError(null);
    }
  }, [categories, selectedCategory]);

  const handleSelectCategory = async (category: string) => {
    setSelectedCategory(category);
    setFilterError(null);

    if (category === 'Tümü') {
      setFilteredDemos(null);
      return;
    }

    setFilterLoading(true);
    try {
      const list = await fetchPublicDemos(category);
      setFilteredDemos(list.filter((d) => d.isActive !== false));
    } catch {
      // Gracefully fall back to client-side filtering on the already fetched list
      setFilteredDemos(
        activeDemos.filter(
          (d) => d.category.trim().toLocaleLowerCase('tr-TR') === category.trim().toLocaleLowerCase('tr-TR')
        )
      );
    } finally {
      setFilterLoading(false);
    }
  };

  const displayedDemos =
    selectedCategory === 'Tümü' ? activeDemos : filteredDemos ?? [];

  const openDetailModal = async (demo: ApiDemo) => {
    setDetailDemo(demo);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const fresh = await fetchPublicDemoBySlug(demo.slug);
      setDetailDemo(fresh);
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : 'Demo detayları sunucudan alınamadı.'
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetailModal = () => {
    setDetailDemo(null);
    setDetailError(null);
    setDetailLoading(false);
  };

  useEffect(() => {
    if (!detailDemo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDetailModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailDemo]);

  const detailLiveUrl = sanitizeExternalUrl(detailDemo?.demoUrl);

  return (
    <section
      id="demolar"
      className="py-16 sm:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 tracking-wide mb-2">
              Canlı Demolar &amp; Hazır Projeler
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              İnceleyebileceğiniz Hazır Demo Vitrini
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Sektörünüze özel hızlı kuruluma hazır sistemleri canlı olarak inceleyin ve beğendiğiniz model için hemen teklif alın.
            </p>
          </div>

          {/* Category Filter Tabs */}
          {categories.length > 1 && (
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Demo kategorileri"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => void handleSelectCategory(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-orange-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-500/50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Loading State */}
        {loading || filterLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="flex flex-col rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
              >
                <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-20 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3.5 w-full rounded bg-slate-200/70 dark:bg-slate-800/70" />
                  <div className="h-3.5 w-5/6 rounded bg-slate-200/70 dark:bg-slate-800/70" />
                  <div className="pt-4 flex gap-2">
                    <div className="h-9 flex-1 rounded-lg bg-slate-200 dark:bg-slate-800" />
                    <div className="h-9 flex-1 rounded-lg bg-slate-200 dark:bg-slate-800" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error || filterError ? (
          <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-red-200 dark:border-red-900/50 text-center max-w-xl">
            <div className="w-11 h-11 mx-auto rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
              <AlertCircle className="w-5 h-5" />
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Demolar yüklenemedi
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              {error || filterError}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tekrar Dene</span>
            </button>
          </div>
        ) : displayedDemos.length === 0 ? (
          <div className="p-10 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-dashed border-slate-300 dark:border-slate-700 text-center">
            <div className="w-11 h-11 mx-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 flex items-center justify-center mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {selectedCategory === 'Tümü'
                ? 'Şu anda yayında olan demo proje bulunmuyor.'
                : `"${selectedCategory}" kategorisinde henüz demo proje bulunmuyor.`}
            </p>
            {selectedCategory !== 'Tümü' && (
              <button
                type="button"
                onClick={() => void handleSelectCategory('Tümü')}
                className="mt-4 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              >
                Tüm Demoları Göster
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedDemos.map((demo) => {
              const liveUrl = sanitizeExternalUrl(demo.demoUrl);
              return (
                <article
                  key={demo.id}
                  className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-500/50 transition-colors"
                >
                  <DemoThumbnail imageUrl={demo.imageUrl} title={demo.title} />

                  <div className="flex-1 flex flex-col p-6">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                        {demo.category}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {demo.title}
                    </h3>

                    {demo.description && (
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                        {demo.description}
                      </p>
                    )}

                    {demo.features.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {demo.features.slice(0, 4).map((feat, idx) => (
                          <span
                            key={`${demo.id}-feat-${idx}`}
                            className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                          >
                            {feat}
                          </span>
                        ))}
                        {demo.features.length > 4 && (
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            +{demo.features.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto pt-5 flex flex-wrap items-center gap-2.5">
                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-orange-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span>Canlı Önizleme</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => void openDetailModal(demo)}
                        className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span>Detay &amp; Teklif Al</span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Demo Detail Modal */}
      {detailDemo && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-detail-title"
          onClick={closeDetailModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-in w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                  {detailDemo.category}
                </p>
                <h3
                  id="demo-detail-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white truncate"
                >
                  {detailDemo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeDetailModal}
                aria-label="Kapat"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto">
              <DemoThumbnail
                imageUrl={detailDemo.imageUrl}
                title={detailDemo.title}
                aspectClass="aspect-[16/9]"
              />

              <div className="p-6 space-y-5">
                {detailLoading && (
                  <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-500" />
                    <span>Güncel detaylar yükleniyor...</span>
                  </div>
                )}

                {detailError && (
                  <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300">
                    {detailError}
                  </div>
                )}

                {detailDemo.description && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                      Proje Açıklaması
                    </h4>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                      {detailDemo.description}
                    </p>
                  </div>
                )}

                {detailDemo.features.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                      Öne Çıkan Özellikler
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {detailDemo.features.map((feat, idx) => (
                        <li
                          key={`detail-feat-${idx}`}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 rounded-lg px-3 py-2"
                        >
                          <Check className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex flex-wrap items-center justify-end gap-2.5 shrink-0">
              {detailLiveUrl && (
                <a
                  href={detailLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-orange-400 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Canlı Önizleme</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  const chosenTitle = detailDemo.title;
                  closeDetailModal();
                  onRequestQuoteForDemo(chosenTitle);
                }}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Bu Demo İçin Teklif Al</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
