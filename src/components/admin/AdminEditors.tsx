import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  DEMO_TYPE_OPTIONS,
  type CmsState,
  type DemoType,
  type NavItem,
  type SlideItem,
  type StatItem,
} from '../../types/cms';
import { formatServicePrice, type ApiDemo, type ApiQuote, type ApiService } from '../../services/apeixApi';
import { formatTurkishDate } from '../../utils/imageFallback';
import { SmartImage } from '../SmartImage';
import { ImageField } from './ImageField';

export type AdminSection =
  | 'overview'
  | 'brand'
  | 'hero'
  | 'slider'
  | 'demoCategories'
  | 'demos'
  | 'services'
  | 'quotes'
  | 'profile'
  | 'settings';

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
   1. OVERVIEW TAB (Genel Bakış)
────────────────────────────────────────────────────────── */
export const OverviewTab: React.FC<{
  state: CmsState;
  apiDemos: ApiDemo[];
  apiServices: ApiService[];
  apiQuotes: ApiQuote[];
  onNavigate: (section: AdminSection) => void;
}> = ({ state, apiDemos, apiServices, apiQuotes, onNavigate }) => {
  const activeDemos = apiDemos.filter((d) => d.isActive !== false).length;
  const activeSlides = state.slides.filter((s) => s.active).length;
  const activeServices = apiServices.filter((s) => s.isActive !== false).length;
  const unreadQuotes = apiQuotes.filter((q) => {
    const st = q.status.toLocaleLowerCase('tr-TR');
    return st === 'yeni' || st === 'new' || st === 'pending' || st === 'beklemede';
  }).length;

  const kpis = [
    { label: 'Aktif Demo', value: activeDemos, total: `/ ${apiDemos.length} (API)`, tab: 'demos' as AdminSection },
    { label: 'Aktif Hizmet Paketi', value: activeServices, total: `/ ${apiServices.length} (API)`, tab: 'services' as AdminSection },
    { label: 'Okunmamış Teklif Talebi', value: unreadQuotes, total: `/ ${apiQuotes.length} toplam`, tab: 'quotes' as AdminSection },
    { label: 'Aktif Slider / Demo Tık', value: activeSlides, total: `${state.analytics.demoClicks} demo tıklaması`, tab: 'slider' as AdminSection },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onNavigate(kpi.tab)}
            className="text-left p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-500/60 transition-colors cursor-pointer"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {kpi.label}
            </div>
            <div className="mt-2 flex items-baseline gap-2 tabular-nums">
              <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                {kpi.value}
              </span>
              <span className="text-xs text-slate-400">{kpi.total}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Recent Quote Requests */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Son Gelen Teklif Talepleri
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('quotes')}
            className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
          >
            Tümünü Yönet
          </button>
        </div>

        {apiQuotes.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Henüz teklif talebi bulunmuyor.
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {apiQuotes.slice(0, 5).map((q) => {
              const lowerSt = q.status.toLocaleLowerCase('tr-TR');
              const isNew = lowerSt === 'yeni' || lowerSt === 'new' || lowerSt === 'pending' || lowerSt === 'beklemede';
              const isDone = lowerSt === 'tamamlandı' || lowerSt === 'completed' || lowerSt === 'onaylandı' || lowerSt === 'approved';
              return (
                <div
                  key={String(q.id)}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center flex-wrap gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                      <span>{q.name}</span>
                      <span className="text-xs font-normal text-slate-400">
                        · {q.email}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {q.serviceType}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs shrink-0">
                    <span className="text-slate-400 tabular-nums">
                      {formatTurkishDate(q.createdAt)}
                    </span>
                    <span
                      className={`font-semibold ${
                        isNew
                          ? 'text-orange-600 dark:text-orange-400'
                          : isDone
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {q.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Service Package Snapshot */}
      {apiServices.length > 0 && (
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Canlı Hizmet Paketleri
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
            >
              Paketleri Yönet
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {apiServices.slice(0, 4).map((srv) => (
              <div
                key={srv.id}
                className="px-5 py-3 flex items-center justify-between gap-3 text-sm"
              >
                <span className="font-semibold text-slate-900 dark:text-white truncate">
                  {srv.title}
                </span>
                <span className="font-display font-bold text-orange-600 dark:text-orange-400 tabular-nums shrink-0">
                  {formatServicePrice(srv.price)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('slider')}
          className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-orange-400 text-left transition-colors cursor-pointer"
        >
          <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Slider Görsellerini Düzenle
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Yeni görsel yükleyin, sıralamayı değiştirin veya bağlı canlı demoyu güncelleyin.
          </p>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('demos')}
          className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-orange-400 text-left transition-colors cursor-pointer"
        >
          <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Yeni Demo Ekle
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Demo kategorisi oluşturun, canlı demo projeleri ve kapak görsellerini yönetin.
          </p>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-orange-400 text-left transition-colors cursor-pointer"
        >
          <div className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Gizli Link, Oturum &amp; Yedekleme
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Özel giriş bağlantınızı, oturum bilgilerinizi veya JSON yedeklerinizi yönetin.
          </p>
        </button>
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   2. BRAND & HEADER TAB
────────────────────────────────────────────────────────── */
export const BrandHeaderTab: React.FC<{
  state: CmsState;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
}> = ({ state, onUpdate }) => {
  const { brand } = state;

  const updateBrand = (patch: Partial<typeof brand>) => {
    onUpdate((prev) => ({ ...prev, brand: { ...prev.brand, ...patch } }));
  };

  const addNavItem = () => {
    const newItem: NavItem = {
      id: `nav-${Date.now()}`,
      label: 'Yeni Link',
      href: '#projeler',
    };
    updateBrand({ navItems: [...brand.navItems, newItem] });
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Marka &amp; Logo Ayarları
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Logo Metni</label>
            <input
              className={inputCls}
              value={brand.name}
              onChange={(e) => updateBrand({ name: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Vurgu Uzantısı (Turuncu)</label>
            <input
              className={inputCls}
              value={brand.tld}
              onChange={(e) => updateBrand({ tld: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Ana Aksiyon Butonu (CTA)</label>
            <input
              className={inputCls}
              value={brand.ctaLabel}
              onChange={(e) => updateBrand({ ctaLabel: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Ana Aksiyon Butonu Bağlantısı</label>
            <input
              className={inputCls}
              value={brand.ctaHref}
              onChange={(e) => updateBrand({ ctaHref: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Üst Menü Bağlantıları
          </h3>
          <button
            type="button"
            onClick={addNavItem}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Menü Ekle</span>
          </button>
        </div>

        <div className="space-y-3">
          {brand.navItems.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <input
                className={inputCls}
                value={item.label}
                placeholder="Menü Adı"
                onChange={(e) =>
                  updateBrand({
                    navItems: brand.navItems.map((n) =>
                      n.id === item.id ? { ...n, label: e.target.value } : n
                    ),
                  })
                }
              />
              <input
                className={`${inputCls} font-mono text-xs`}
                value={item.href}
                placeholder="#bolum"
                onChange={(e) =>
                  updateBrand({
                    navItems: brand.navItems.map((n) =>
                      n.id === item.id ? { ...n, href: e.target.value } : n
                    ),
                  })
                }
              />
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => updateBrand({ navItems: moveItem(brand.navItems, idx, -1) })}
                  disabled={idx === 0}
                  aria-label="Yukarı taşı"
                  className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateBrand({ navItems: moveItem(brand.navItems, idx, 1) })}
                  disabled={idx === brand.navItems.length - 1}
                  aria-label="Aşağı taşı"
                  className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateBrand({ navItems: brand.navItems.filter((n) => n.id !== item.id) })
                  }
                  aria-label="Sil"
                  className="w-8 h-8 rounded-md border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   3. HERO & STATS TAB
────────────────────────────────────────────────────────── */
export const HeroStatsTab: React.FC<{
  state: CmsState;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
}> = ({ state, onUpdate }) => {
  const { hero, sectionHeaders } = state;

  const updateHero = (patch: Partial<typeof hero>) => {
    onUpdate((prev) => ({ ...prev, hero: { ...prev.hero, ...patch } }));
  };

  const addStat = () => {
    const newStat: StatItem = {
      id: `stat-${Date.now()}`,
      value: '10+',
      label: 'Yeni İstatistik',
    };
    updateHero({ stats: [...hero.stats, newStat] });
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Hero Alanı Metin ve Butonları
        </h3>
        <div>
          <label className={labelCls}>Üst Vurgu Metni (Badge)</label>
          <input
            className={inputCls}
            value={hero.badge}
            onChange={(e) => updateHero({ badge: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Ana Başlık — 1. Satır</label>
            <input
              className={inputCls}
              value={hero.headlineLine1}
              onChange={(e) => updateHero({ headlineLine1: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Ana Başlık — 2. Satır (Turuncu)</label>
            <input
              className={inputCls}
              value={hero.headlineLine2}
              onChange={(e) => updateHero({ headlineLine2: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className={labelCls}>Alt Açıklama</label>
          <textarea
            rows={3}
            className={inputCls}
            value={hero.subtitle}
            onChange={(e) => updateHero({ subtitle: e.target.value })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Birincil Buton Yazısı</label>
            <input
              className={inputCls}
              value={hero.primaryCtaLabel}
              onChange={(e) => updateHero({ primaryCtaLabel: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Birincil Buton Linki</label>
            <input
              className={inputCls}
              value={hero.primaryCtaHref}
              onChange={(e) => updateHero({ primaryCtaHref: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>İkincil Buton Yazısı</label>
            <input
              className={inputCls}
              value={hero.secondaryCtaLabel}
              onChange={(e) => updateHero({ secondaryCtaLabel: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>İkincil Buton Linki</label>
            <input
              className={inputCls}
              value={hero.secondaryCtaHref}
              onChange={(e) => updateHero({ secondaryCtaHref: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            KPI / İstatistik Sayaçları
          </h3>
          <button
            type="button"
            onClick={addStat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Sayaç Ekle</span>
          </button>
        </div>

        <div className="space-y-3">
          {hero.stats.map((stat, idx) => (
            <div
              key={stat.id}
              className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
            >
              <input
                className={`${inputCls} sm:w-36 font-bold tabular-nums`}
                value={stat.value}
                placeholder="25+"
                onChange={(e) =>
                  updateHero({
                    stats: hero.stats.map((s) =>
                      s.id === stat.id ? { ...s, value: e.target.value } : s
                    ),
                  })
                }
              />
              <input
                className={inputCls}
                value={stat.label}
                placeholder="Tamamlanan Proje"
                onChange={(e) =>
                  updateHero({
                    stats: hero.stats.map((s) =>
                      s.id === stat.id ? { ...s, label: e.target.value } : s
                    ),
                  })
                }
              />
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => updateHero({ stats: moveItem(hero.stats, idx, -1) })}
                  disabled={idx === 0}
                  className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateHero({ stats: moveItem(hero.stats, idx, 1) })}
                  disabled={idx === hero.stats.length - 1}
                  className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateHero({ stats: hero.stats.filter((s) => s.id !== stat.id) })
                  }
                  className="w-8 h-8 rounded-md border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section Headers */}
      <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
          Bölüm Başlıkları
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Projeler Bölümü Başlığı</label>
            <input
              className={inputCls}
              value={sectionHeaders.projectsTitle}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  sectionHeaders: { ...prev.sectionHeaders, projectsTitle: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className={labelCls}>Hizmetler Bölümü Başlığı</label>
            <input
              className={inputCls}
              value={sectionHeaders.servicesTitle}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  sectionHeaders: { ...prev.sectionHeaders, servicesTitle: e.target.value },
                }))
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Süreç Bölümü Başlığı</label>
            <input
              className={inputCls}
              value={sectionHeaders.processTitle}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  sectionHeaders: { ...prev.sectionHeaders, processTitle: e.target.value },
                }))
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   4. HERO IMAGE SLIDER MANAGER
────────────────────────────────────────────────────────── */
export const SliderManagerTab: React.FC<{
  state: CmsState;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}> = ({ state, onUpdate, onToast }) => {
  const [editing, setEditing] = useState<SlideItem | null>(null);
  const [isNew, setIsNew] = useState(false);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `slide-${Date.now()}`,
      badge: 'Öne Çıkan Proje',
      title: '',
      description: '',
      imageUrl: '',
      demoType: 'elmalandi',
      buttonLabel: 'Canlı Demoyu Dene',
      active: true,
    });
  };

  const openEdit = (slide: SlideItem) => {
    setIsNew(false);
    setEditing({ ...slide });
  };

  const saveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) {
      onToast('error', 'Lütfen slayt başlığı girin.');
      return;
    }
    onUpdate((prev) => ({
      ...prev,
      slides: isNew
        ? [...prev.slides, editing]
        : prev.slides.map((s) => (s.id === editing.id ? editing : s)),
    }));
    onToast('success', isNew ? 'Yeni slayt eklendi.' : 'Slayt güncellendi.');
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Hero Görsel Slider Yönetimi ({state.slides.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Yerel görsel yükleyebilir veya harici URL ekleyebilirsiniz. Değişiklikler anında ana sayfaya yansır.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Slayt Ekle</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3.5">
        {state.slides.map((slide, idx) => (
          <div
            key={slide.id}
            className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <div className="sm:w-48 aspect-[16/9] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
              <SmartImage
                src={slide.imageUrl}
                fallbackTitle={slide.title}
                fallbackSubtitle={slide.badge}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-orange-600 dark:text-orange-400">
                    {slide.badge}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span
                    className={
                      slide.active
                        ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                        : 'text-slate-400'
                    }
                  >
                    {slide.active ? 'Yayında' : 'Gizli'}
                  </span>
                </div>
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white mt-0.5 truncate">
                  {slide.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                  {slide.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEdit(slide)}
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
                      slides: prev.slides.map((s) =>
                        s.id === slide.id ? { ...s, active: !s.active } : s
                      ),
                    }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {slide.active ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {slide.active ? 'Gizle' : 'Göster'}
                </button>
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() =>
                    onUpdate((prev) => ({ ...prev, slides: moveItem(prev.slides, idx, -1) }))
                  }
                  aria-label="Yukarı taşı"
                  className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === state.slides.length - 1}
                  onClick={() =>
                    onUpdate((prev) => ({ ...prev, slides: moveItem(prev.slides, idx, 1) }))
                  }
                  aria-label="Aşağı taşı"
                  className="w-8 h-8 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdate((prev) => ({
                      ...prev,
                      slides: prev.slides.filter((s) => s.id !== slide.id),
                    }));
                    onToast('info', 'Slayt silindi.');
                  }}
                  aria-label="Sil"
                  className="w-8 h-8 rounded-md border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Editor Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={saveSlide}
            className="animate-fade-in w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {isNew ? 'Yeni Slayt Ekle' : 'Slaytı Düzenle'}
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
                previewTitle={editing.title || 'Yeni Slayt'}
                onChange={(url) => setEditing({ ...editing, imageUrl: url })}
                onError={(msg) => onToast('error', msg)}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Üst Etiket (Badge)</label>
                  <input
                    className={inputCls}
                    value={editing.badge}
                    onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Buton Yazısı</label>
                  <input
                    className={inputCls}
                    value={editing.buttonLabel}
                    onChange={(e) => setEditing({ ...editing, buttonLabel: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>Slayt Başlığı *</label>
                <input
                  className={inputCls}
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                />
              </div>

              <div>
                <label className={labelCls}>Kısa Açıklama</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className={labelCls}>Bağlı Canlı Demo</label>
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
                <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 pb-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.active}
                    onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                    className="accent-orange-500 w-4 h-4"
                  />
                  Ana sayfa sliderında göster
                </label>
              </div>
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
