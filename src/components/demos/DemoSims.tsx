import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  Copy,
  Heart,
  Lock,
  MapPin,
  Minus,
  Phone,
  Plus,
  RefreshCw,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Unlock,
} from 'lucide-react';

/* ──────────────────────────────────────────────────────────
   1. ELMALANDI — Servis Teklif Onaylama & Telefon Açma
────────────────────────────────────────────────────────── */
interface RepairOffer {
  id: string;
  shop: string;
  district: string;
  rating: number;
  duration: string;
  price: number;
  warranty: string;
  phone: string;
  note: string;
}

const ELMALANDI_OFFERS: RepairOffer[] = [
  {
    id: 'elm-1',
    shop: 'Kadıköy Teknik Servis',
    district: 'Kadıköy, İstanbul',
    rating: 4.9,
    duration: '2 Saat İçinde',
    price: 4250,
    warranty: '12 Ay Parça Garantisi',
    phone: '0532 814 22 10',
    note: 'Orijinal kalitede OLED ekran değişimi ve ücretsiz iç temizlik dahil.',
  },
  {
    id: 'elm-2',
    shop: 'Levent Apple Uzmanları',
    district: 'Beşiktaş, İstanbul',
    rating: 4.8,
    duration: 'Aynı Gün',
    price: 4600,
    warranty: '18 Ay Servis Garantisi',
    phone: '0544 391 08 45',
    note: 'Kapıdan alım ve teslimat opsiyonu mevcut, suya dayanıklılık contası yenilenir.',
  },
  {
    id: 'elm-3',
    shop: 'Ataşehir Express Onarım',
    district: 'Ataşehir, İstanbul',
    rating: 4.7,
    duration: '90 Dakika',
    price: 3980,
    warranty: '6 Ay Garanti',
    phone: '0505 712 66 39',
    note: 'Aynı gün hızlı değişim; işlem sırasında cihaz bilgilerinize erişilmez.',
  },
];

export const ElmalandiDemo: React.FC = () => {
  const [device, setDevice] = useState('iPhone 15 Pro — Ekran Değişimi');
  const [approvedId, setApprovedId] = useState<string | null>(null);
  const [requestSent, setRequestSent] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
            Açık Arıza Talebi · #ELM-4821
          </p>
          <select
            value={device}
            onChange={(e) => {
              setDevice(e.target.value);
              setApprovedId(null);
            }}
            className="mt-1 font-display text-base font-bold bg-transparent text-slate-900 dark:text-white focus:outline-none cursor-pointer"
          >
            <option value="iPhone 15 Pro — Ekran Değişimi" className="dark:bg-slate-900">
              iPhone 15 Pro — Ekran Değişimi
            </option>
            <option value="MacBook Air M2 — Batarya Yenileme" className="dark:bg-slate-900">
              MacBook Air M2 — Batarya Yenileme
            </option>
            <option value="iPad Pro 11 — Şarj Soketi Onarımı" className="dark:bg-slate-900">
              iPad Pro 11 — Şarj Soketi Onarımı
            </option>
          </select>
        </div>
        <button
          type="button"
          onClick={() => setRequestSent(true)}
          className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          {requestSent ? 'Yeni Teklif Bildirimi Gönderildi' : 'Yeni Teklif Çağrısı Aç'}
        </button>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Güvenlik için servis telefon numaraları gizlidir. Beğendiğiniz teklifi onaylayarak doğrudan iletişim bilgilerini açabilirsiniz.
      </p>

      <div className="space-y-3">
        {ELMALANDI_OFFERS.map((offer) => {
          const isApproved = approvedId === offer.id;
          return (
            <div
              key={offer.id}
              className={`p-4 rounded-xl border transition-colors ${
                isApproved
                  ? 'border-emerald-400 dark:border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/25'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {offer.shop}
                    </h4>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {offer.rating}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center flex-wrap gap-x-2 gap-y-0.5">
                    <span>{offer.district}</span>
                    <span>·</span>
                    <span>{offer.duration}</span>
                    <span>·</span>
                    <span>{offer.warranty}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                    {offer.note}
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="font-display tabular-nums text-xl font-extrabold text-slate-900 dark:text-white">
                    {offer.price.toLocaleString('tr-TR')} TL
                  </div>
                  <div className="mt-2 flex sm:justify-end">
                    {isApproved ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold tabular-nums">
                        <Unlock className="w-3.5 h-3.5" />
                        <span>{offer.phone}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setApprovedId(offer.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Teklifi Onayla &amp; Numarayı Aç</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {isApproved && (
                <div className="mt-3 pt-3 border-t border-emerald-200 dark:border-emerald-800/60 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <Phone className="w-3.5 h-3.5" />
                  <span>Teklif onaylandı. Servis yetkilisiyle doğrudan iletişime geçebilirsiniz.</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   2. KIYASLANDI — Çoklu Mağaza Fiyat & Özellik Karşılaştırma
────────────────────────────────────────────────────────── */
const COMPARE_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Kablosuz Gürültü Önleyici Kulaklık Pro',
    specs: [
      { label: 'Pil Ömrü', value: '38 Saat (ANC Açık)' },
      { label: 'Bağlantı', value: 'Bluetooth 5.4 / Çoklu Cihaz' },
      { label: 'Ağırlık', value: '248 gr' },
      { label: 'Garanti', value: '24 Ay Resmi Distribütör' },
    ],
    sellers: [
      { store: 'TeknoMerkez', price: 8490, shipping: 'Ücretsiz Kargo', stock: true, score: 4.9 },
      { store: 'HızlıSepet', price: 8650, shipping: 'Aynı Gün Kargo', stock: true, score: 4.8 },
      { store: 'MegaElektronik', price: 8990, shipping: 'Ücretsiz Kargo', stock: true, score: 4.6 },
      { store: 'DijitalMağaza', price: 8290, shipping: '79 TL Kargo', stock: false, score: 4.5 },
    ],
  },
  {
    id: 'prod-2',
    name: 'Akıllı Saat Series X (45mm Alüminyum)',
    specs: [
      { label: 'Ekran', value: '1.9" LTPO OLED (2000 nit)' },
      { label: 'Su Direnci', value: '50 Metre (5 ATM)' },
      { label: 'Sensörler', value: 'EKG, SpO2, GPS, Uyku' },
      { label: 'Şarj', value: 'Hızlı Şarj (0–80% / 40 dk)' },
    ],
    sellers: [
      { store: 'SanalPazar', price: 14750, shipping: 'Ücretsiz Kargo', stock: true, score: 4.8 },
      { store: 'TeknoMerkez', price: 14490, shipping: 'Ücretsiz Kargo', stock: true, score: 4.9 },
      { store: 'KuzeyTeknoloji', price: 15100, shipping: 'Aynı Gün Kargo', stock: true, score: 4.7 },
    ],
  },
];

export const KiyaslandiDemo: React.FC = () => {
  const [productId, setProductId] = useState(COMPARE_PRODUCTS[0].id);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [selectedStore, setSelectedStore] = useState<string | null>(null);

  const product = COMPARE_PRODUCTS.find((p) => p.id === productId) || COMPARE_PRODUCTS[0];
  const sellers = useMemo(() => {
    return product.sellers
      .filter((s) => (!onlyInStock ? true : s.stock))
      .sort((a, b) => a.price - b.price);
  }, [product, onlyInStock]);

  const lowestPrice = sellers.length > 0 ? sellers[0].price : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 flex-wrap">
          {COMPARE_PRODUCTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setProductId(p.id);
                setSelectedStore(null);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                p.id === productId
                  ? 'bg-orange-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {p.name.split(' ').slice(0, 3).join(' ')}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyInStock}
            onChange={(e) => setOnlyInStock(e.target.checked)}
            className="rounded border-slate-300 accent-orange-500"
          />
          Sadece stoktakiler
        </label>
      </div>

      <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
        {product.name}
      </h4>

      {/* Specs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {product.specs.map((spec) => (
          <div
            key={spec.label}
            className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800"
          >
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{spec.label}</div>
            <div className="mt-1 text-xs font-bold text-slate-900 dark:text-white">{spec.value}</div>
          </div>
        ))}
      </div>

      {/* Price Table */}
      <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900/80 text-xs text-slate-500 dark:text-slate-400">
            <tr>
              <th className="text-left px-4 py-2.5 font-semibold">Mağaza</th>
              <th className="text-left px-4 py-2.5 font-semibold">Kargo</th>
              <th className="text-center px-4 py-2.5 font-semibold">Puan</th>
              <th className="text-right px-4 py-2.5 font-semibold">Fiyat</th>
              <th className="text-right px-4 py-2.5 font-semibold">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {sellers.map((s) => {
              const isCheapest = s.price === lowestPrice;
              return (
                <tr key={s.store} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                    <div>{s.store}</div>
                    {isCheapest && (
                      <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        En Uygun Fiyat
                      </div>
                    )}
                    {!s.stock && (
                      <div className="text-[11px] font-medium text-red-500">Tükendi</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-slate-400" />
                      {s.shipping}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-300">
                    {s.score}
                  </td>
                  <td className="px-4 py-3 text-right font-display font-bold tabular-nums text-slate-900 dark:text-white">
                    {s.price.toLocaleString('tr-TR')} TL
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      disabled={!s.stock}
                      onClick={() => setSelectedStore(s.store)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        selectedStore === s.store
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-900 dark:bg-orange-500 text-white hover:bg-orange-500 dark:hover:bg-orange-600'
                      }`}
                    >
                      {selectedStore === s.store ? 'Seçildi' : 'Mağazaya Git'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   3. MINIPAZAR — Akıllı İlan Oluşturucu Simülasyonu
────────────────────────────────────────────────────────── */
export const MinipazarDemo: React.FC = () => {
  const [keyword, setKeyword] = useState('El Yapımı Seramik Kahve Fincan Takımı');
  const [category, setCategory] = useState('Ev & Dekorasyon');
  const [condition, setCondition] = useState('Yeni / Sıfır');
  const [generated, setGenerated] = useState<{
    title: string;
    description: string;
    priceRange: string;
    tags: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const generateListing = () => {
    const clean = keyword.trim() || 'Özel Tasarım Ürün';
    const basePrice = category === 'Elektronik' ? 4800 : category === 'Moda & Aksesuar' ? 950 : 620;
    const condFactor = condition === 'Yeni / Sıfır' ? 1 : 0.72;
    const min = Math.round((basePrice * condFactor) / 10) * 10;
    const max = Math.round((min * 1.28) / 10) * 10;

    setGenerated({
      title: `${clean} — ${condition} | Hızlı Teslimat`,
      description: `${category} kategorisinde özenle hazırlanmış ${clean.toLowerCase()}. ${
        condition === 'Yeni / Sıfır'
          ? 'Hiç kullanılmamış olup koruyucu paketinde gönderilmektedir.'
          : 'Temiz kullanılmış, çalışır durumda ve kontrol edilmiştir.'
      } Aynı gün kargoya verilir, güvenli ödeme ve iade güvencesi mevcuttur.`,
      priceRange: `${min.toLocaleString('tr-TR')} TL – ${max.toLocaleString('tr-TR')} TL`,
      tags: [category, condition, 'Hızlı Kargo', 'Güvenli Alışveriş'],
    });
    setCopied(false);
  };

  const handleCopy = () => {
    if (!generated) return;
    navigator.clipboard?.writeText(`${generated.title}\n\n${generated.description}`).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Ürün Adı veya Anahtar Kelime
          </label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Örn: El Yapımı Seramik Kupa"
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Kategori
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          >
            <option>Ev &amp; Dekorasyon</option>
            <option>Elektronik</option>
            <option>Moda &amp; Aksesuar</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Ürün Durumu
          </label>
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white"
          >
            <option>Yeni / Sıfır</option>
            <option>Az Kullanılmış</option>
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={generateListing}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        <Sparkles className="w-4 h-4" />
        <span>İlan İçeriğini Oluştur</span>
      </button>

      {generated && (
        <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3 animate-fade-in">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                Önerilen SEO Başlığı
              </span>
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white mt-0.5">
                {generated.title}
              </h4>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 cursor-pointer shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Kopyalandı' : 'Kopyala'}</span>
            </button>
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {generated.description}
          </p>

          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-slate-500 dark:text-slate-400">
              {generated.tags.join(' · ')}
            </div>
            <div className="font-bold text-slate-900 dark:text-white tabular-nums">
              Önerilen Fiyat: {generated.priceRange}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   4. APEIX IT — Sunucu & Ağ Sağlık Monitörü
────────────────────────────────────────────────────────── */
interface ServerNode {
  id: string;
  name: string;
  region: string;
  cpu: number;
  memory: number;
  latencyMs: number;
  uptime: string;
  status: 'Çalışıyor' | 'Bakımda';
}

const INITIAL_NODES: ServerNode[] = [
  { id: 'n1', name: 'api-gateway-ist-01', region: 'İstanbul', cpu: 28, memory: 46, latencyMs: 14, uptime: '%99.99', status: 'Çalışıyor' },
  { id: 'n2', name: 'mongo-cluster-primary', region: 'İstanbul', cpu: 41, memory: 63, latencyMs: 8, uptime: '%99.98', status: 'Çalışıyor' },
  { id: 'n3', name: 'cdn-edge-fra-02', region: 'Frankfurt', cpu: 19, memory: 32, latencyMs: 29, uptime: '%100', status: 'Çalışıyor' },
  { id: 'n4', name: 'backup-worker-eu', region: 'Amsterdam', cpu: 12, memory: 27, latencyMs: 36, uptime: '%99.95', status: 'Çalışıyor' },
];

export const ApeixItDemo: React.FC = () => {
  const [nodes, setNodes] = useState<ServerNode[]>(INITIAL_NODES);
  const [lastCheck, setLastCheck] = useState('Az önce güncellendi');

  const refreshMetrics = () => {
    setNodes((prev) =>
      prev.map((n) =>
        n.status === 'Bakımda'
          ? n
          : {
              ...n,
              cpu: Math.max(8, Math.min(89, n.cpu + Math.floor(Math.random() * 17) - 8)),
              memory: Math.max(20, Math.min(88, n.memory + Math.floor(Math.random() * 9) - 4)),
              latencyMs: Math.max(6, Math.min(64, n.latencyMs + Math.floor(Math.random() * 7) - 3)),
            }
      )
    );
    setLastCheck(`Son kontrol: ${new Date().toLocaleTimeString('tr-TR')}`);
  };

  const toggleMaintenance = (id: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, status: n.status === 'Çalışıyor' ? 'Bakımda' : 'Çalışıyor' } : n
      )
    );
  };

  const activeCount = nodes.filter((n) => n.status === 'Çalışıyor').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3 text-xs">
          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
            {activeCount} / {nodes.length} Düğüm Aktif
          </span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-500 dark:text-slate-400">{lastCheck}</span>
        </div>
        <button
          type="button"
          onClick={refreshMetrics}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-orange-500 text-white text-xs font-semibold hover:bg-orange-500 dark:hover:bg-orange-600 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Metrikleri Yenile</span>
        </button>
      </div>

      <div className="space-y-3">
        {nodes.map((node) => {
          const isMaint = node.status === 'Bakımda';
          return (
            <div
              key={node.id}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <Server className={`w-4 h-4 ${isMaint ? 'text-amber-500' : 'text-emerald-600 dark:text-emerald-400'}`} />
                  <span className="font-mono text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                    {node.name}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    ({node.region})
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-semibold ${
                      isMaint
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {node.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleMaintenance(node.id)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {isMaint ? 'Yayına Al' : 'Bakıma Al'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                    <span>CPU</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isMaint ? '—' : `%${node.cpu}`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        node.cpu > 70 ? 'bg-orange-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: isMaint ? '0%' : `${node.cpu}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-500 dark:text-slate-400 mb-1 tabular-nums">
                    <span>Bellek</span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {isMaint ? '—' : `%${node.memory}`}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-500 transition-all"
                      style={{ width: isMaint ? '0%' : `${node.memory}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-end gap-3 tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">
                    {isMaint ? '—' : `${node.latencyMs} ms`}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {node.uptime}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   5. LEZZETQR — İnteraktif QR Masa Menüsü
────────────────────────────────────────────────────────── */
const MENU_ITEMS = [
  { id: 'm1', cat: 'Kahveler', name: 'Flat White', desc: 'Çift shot espresso, kadifemsi süt köpüğü', price: 115 },
  { id: 'm2', cat: 'Kahveler', name: 'Buzlu Cortado', desc: 'Soğuk süt ve yoğun kavrum espresso', price: 125 },
  { id: 'm3', cat: 'Tatlılar', name: 'Bademli Kruvasan', desc: 'Tereyağlı günlük fırın üretimi', price: 145 },
  { id: 'm4', cat: 'Tatlılar', name: 'San Sebastian Cheesecake', desc: 'Belçika çikolata sos eşliğinde', price: 195 },
  { id: 'm5', cat: 'Kahvaltı', name: 'Avokadolu Ekşi Maya Tost', desc: 'Poşe yumurta ve mikro yeşilliklerle', price: 240 },
];

export const QrMenuDemo: React.FC = () => {
  const [cat, setCat] = useState('Tümü');
  const [cart, setCart] = useState<Record<string, number>>({ m1: 1 });
  const [orderSent, setOrderSent] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);

  const cats = ['Tümü', 'Kahveler', 'Tatlılar', 'Kahvaltı'];
  const filtered = cat === 'Tümü' ? MENU_ITEMS : MENU_ITEMS.filter((m) => m.cat === cat);

  const updateQty = (id: string, delta: number) => {
    setOrderSent(false);
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const total = MENU_ITEMS.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0);
  const totalCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
          Masa 12 · Temassız Dijital Menü
        </div>
        <button
          type="button"
          onClick={() => setWaiterCalled(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          <Bell className="w-3.5 h-3.5 text-orange-500" />
          <span>{waiterCalled ? 'Garson Çağrıldı' : 'Garson Çağır'}</span>
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto">
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
              c === cat
                ? 'bg-orange-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {filtered.map((item) => {
          const qty = cart[item.id] || 0;
          return (
            <div
              key={item.id}
              className="p-3.5 flex items-center justify-between gap-3 bg-white dark:bg-slate-900/50"
            >
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white">
                  {item.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">{item.desc}</div>
                <div className="mt-1 text-xs font-bold tabular-nums text-orange-600 dark:text-orange-400">
                  {item.price} TL
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {qty > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      aria-label="Azalt"
                      className="w-7 h-7 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-5 text-center text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                      {qty}
                    </span>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => updateQty(item.id, 1)}
                  aria-label="Ekle"
                  className="w-7 h-7 rounded-md bg-orange-500 hover:bg-orange-600 text-white flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="w-4 h-4 text-orange-400" />
          <span className="text-xs sm:text-sm font-medium tabular-nums">
            {totalCount} ürün · Toplam <strong className="font-bold">{total} TL</strong>
          </span>
        </div>
        {orderSent ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
            <CheckCircle2 className="w-4 h-4" />
            Sipariş mutfağa iletildi
          </span>
        ) : (
          <button
            type="button"
            disabled={totalCount === 0}
            onClick={() => setOrderSent(true)}
            className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
          >
            Siparişi Onayla
          </button>
        )}
      </div>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────
   6. EMLAKVİTRİNİ — Filtreli Emlak İlan Portalı
────────────────────────────────────────────────────────── */
const LISTINGS = [
  { id: 'e1', title: 'Moda Deniz Manzaralı Daire', city: 'İstanbul', rooms: '3+1', area: 145, price: 14500000 },
  { id: 'e2', title: 'Etiler Bahçe Katı Rezidans', city: 'İstanbul', rooms: '2+1', area: 112, price: 11800000 },
  { id: 'e3', title: 'Çankaya Geniş Teraslı Daire', city: 'Ankara', rooms: '3+1', area: 165, price: 6900000 },
  { id: 'e4', title: 'Urla Müstakil Taş Ev', city: 'İzmir', rooms: '4+1', area: 210, price: 18200000 },
];

export const EmlakDemo: React.FC = () => {
  const [city, setCity] = useState('Tümü');
  const [rooms, setRooms] = useState('Tümü');
  const [favorites, setFavorites] = useState<string[]>(['e1']);
  const [appointmentId, setAppointmentId] = useState<string | null>(null);

  const filtered = LISTINGS.filter(
    (l) => (city === 'Tümü' || l.city === city) && (rooms === 'Tümü' || l.rooms === rooms)
  );

  const toggleFav = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Şehir
          </label>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white"
          >
            <option>Tümü</option>
            <option>İstanbul</option>
            <option>Ankara</option>
            <option>İzmir</option>
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Oda Sayısı
          </label>
          <select
            value={rooms}
            onChange={(e) => setRooms(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold text-slate-900 dark:text-white"
          >
            <option>Tümü</option>
            <option>2+1</option>
            <option>3+1</option>
            <option>4+1</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
          Seçilen filtrelere uygun ilan bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filtered.map((item) => {
            const isFav = favorites.includes(item.id);
            const booked = appointmentId === item.id;
            return (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => toggleFav(item.id)}
                      aria-label="Favoriye ekle"
                      className="text-slate-400 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
                    >
                      <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                    </button>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{item.city}</span>
                    <span>·</span>
                    <span>{item.rooms}</span>
                    <span>·</span>
                    <span className="tabular-nums">{item.area} m²</span>
                  </div>
                  <div className="mt-3 font-display text-lg font-extrabold text-orange-600 dark:text-orange-400 tabular-nums">
                    {item.price.toLocaleString('tr-TR')} TL
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAppointmentId(item.id)}
                  className={`mt-4 w-full py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    booked
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-900 dark:bg-orange-500 text-white hover:bg-orange-500 dark:hover:bg-orange-600'
                  }`}
                >
                  {booked ? 'Randevu Talebi Alındı' : 'Yerinde Gösterim Randevusu'}
                </button>
              </div>
            );
          })}
        </div>
      )}
      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>Tüm ilanlar doğrulanmış danışman simülasyon verisiyle listelenmektedir.</span>
      </div>
    </div>
  );
};
