import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  fetchPublicDemoBySlug,
  fetchPublicDemos,
  resolveDemoImageUrl,
  sanitizeExternalUrl,
  type ApiDemo,
  type ApiDemoCategory,
} from '../services/apeixApi';

interface DemosShowcaseProps {
  categories: ApiDemoCategory[];
  demos: ApiDemo[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onRequestQuoteForDemo: (demoTitle: string) => void;
}

function extractDisplayHost(demoUrl: string, fallbackSlug: string): string {
  const safeUrl = sanitizeExternalUrl(demoUrl);
  if (safeUrl) {
    try {
      return new URL(safeUrl).hostname.replace(/^www\./i, '');
    } catch {
      // Fallback below
    }
  }
  return fallbackSlug ? `apeix.com.tr/${fallbackSlug}` : 'apeix.com.tr';
}

const DemoThumbnail: React.FC<{
  imageUrl: string;
  title: string;
  aspectClass?: string;
}> = ({ imageUrl, title, aspectClass = 'aspect-[16/9]' }) => {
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
        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />
    </div>
  );
};

export const DemosShowcase: React.FC<DemosShowcaseProps> = ({
  categories: apiCategories,
  demos,
  loading,
  error,
  onRetry,
  onRequestQuoteForDemo,
}) => {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');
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

  const activeCategories = useMemo(
    () => apiCategories.filter((c) => c.isActive !== false && c.slug.trim()),
    [apiCategories]
  );

  const selectedCategoryObj = useMemo(
    () => activeCategories.find((c) => c.slug === selectedSlug) || null,
    [activeCategories, selectedSlug]
  );

  // Reset filter if active category disappears after admin update
  useEffect(() => {
    if (
      selectedSlug !== 'all' &&
      !activeCategories.some((c) => c.slug === selectedSlug)
    ) {
      setSelectedSlug('all');
      setFilteredDemos(null);
      setFilterError(null);
    }
  }, [activeCategories, selectedSlug]);

  const handleSelectCategory = async (slug: string) => {
    setSelectedSlug(slug);
    setFilterError(null);

    if (slug === 'all') {
      setFilteredDemos(null);
      return;
    }

    setFilterLoading(true);
    try {
      const list = await fetchPublicDemos(slug);
      setFilteredDemos(list.filter((d) => d.isActive !== false));
    } catch {
      // Gracefully fall back to client-side filtering on the already fetched list
      setFilteredDemos(
        activeDemos.filter((d) => d.category?.slug === slug)
      );
    } finally {
      setFilterLoading(false);
    }
  };

  const displayedDemos =
    selectedSlug === 'all' ? activeDemos : filteredDemos ?? [];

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
              Sektörünüze özel hızlı kuruluma hazır sistemleri kategoriye göre filtreleyin veya canlı demoları doğrudan deneyimleyin.
            </p>
          </div>

          {!loading && !error && (
            <div className="text-sm text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              Gösterilen:{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {displayedDemos.length}
              </span>{' '}
              / {activeDemos.length} demo
            </div>
          )}
        </div>

        {/* Category Filter Tabs (GET /api/demo-categories) */}
        {activeCategories.length > 0 && (
          <div
            role="tablist"
            aria-label="Demo kategorileri"
            className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8 border-b border-slate-200 dark:border-slate-800"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedSlug === 'all'}
              onClick={() => void handleSelectCategory('all')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedSlug === 'all'
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>Tümü</span>
              {activeDemos.length > 0 && (
                <span
                  className={`tabular-nums px-1.5 py-0.5 rounded text-[10px] font-bold leading-none ${
                    selectedSlug === 'all'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {activeDemos.length}
                </span>
              )}
            </button>

            {activeCategories.map((cat) => {
              const active = selectedSlug === cat.slug;
              const count = cat._count?.demos;
              return (
                <button
                  key={cat.id || cat.slug}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => void handleSelectCategory(cat.slug)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-orange-500 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span>{cat.name}</span>
                  {count !== undefined && (
                    <span
                      className={`tabular-nums px-1.5 py-0.5 rounded text-[10px] font-bold leading-none ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Loading State */}
        {loading || filterLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
              >
                <div className="h-10 px-4 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center">
                  <div className="h-3 w-32 rounded bg-slate-200 dark:bg-slate-800" />
                </div>
                <div className="aspect-[16/9] bg-slate-200 dark:bg-slate-800" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3.5 w-full rounded bg-slate-200/70 dark:bg-slate-800/70" />
                  <div className="h-3.5 w-5/6 rounded bg-slate-200/70 dark:bg-slate-800/70" />
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-2.5">
                    <div className="h-10 flex-1 rounded-lg bg-slate-200 dark:bg-slate-800" />
                    <div className="h-10 w-24 rounded-lg bg-slate-200 dark:bg-slate-800" />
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
          <div className="py-16 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40">
            <div className="w-11 h-11 mx-auto rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400 flex items-center justify-center mb-3">
              <Layers className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {selectedSlug === 'all'
                ? 'Şu anda yayında olan demo proje bulunmuyor.'
                : `"${selectedCategoryObj?.name || selectedSlug}" kategorisinde henüz demo proje bulunmuyor.`}
            </p>
            {selectedSlug !== 'all' && (
              <button
                type="button"
                onClick={() => void handleSelectCategory('all')}
                className="mt-4 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
              >
                Tüm Demoları Göster
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedDemos.map((demo) => {
              const liveUrl = sanitizeExternalUrl(demo.demoUrl);
              const displayHost = extractDisplayHost(demo.demoUrl, demo.slug);
              return (
                <article
                  key={demo.id}
                  className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-500/60 transition-colors"
                >
                  {/* Minimal Domain Preview Header */}
                  <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
                        {displayHost}
                      </span>
                    </div>
                    {liveUrl && (
                      <a
                        href={liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${demo.title} canlı önizlemesine git`}
                        className="text-slate-400 hover:text-orange-500 transition-colors shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  {/* Cover Image */}
                  <DemoThumbnail imageUrl={demo.imageUrl} title={demo.title} />

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    {/* Clean unboxed category line */}
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <span className="font-semibold text-orange-600 dark:text-orange-400">
                        {demo.category?.name || 'Genel'}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {demo.title}
                    </h3>

                    {demo.description && (
                      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1 line-clamp-3">
                        {demo.description}
                      </p>
                    )}

                    {/* Clean dot-separated unboxed feature tags */}
                    {demo.features.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {demo.features.slice(0, 4).map((feat, idx) => (
                          <React.Fragment key={`${demo.id}-feat-${idx}`}>
                            <span>{feat}</span>
                            {idx < Math.min(demo.features.length, 4) - 1 && (
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                                ·
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                        {demo.features.length > 4 && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                              ·
                            </span>
                            <span className="tabular-nums">+{demo.features.length - 4}</span>
                          </>
                        )}
                      </div>
                    )}

                    {/* Card Actions */}
                    <div className="mt-4 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => void openDetailModal(demo)}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-orange-500 dark:bg-orange-500 dark:hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                        <span>Detay &amp; Teklif Al</span>
                      </button>
                      {liveUrl && (
                        <a
                          href={liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          Canlı Link
                        </a>
                      )}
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
                  {detailDemo.category?.name || 'Genel'}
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
