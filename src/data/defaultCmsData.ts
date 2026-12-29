import type { CmsState } from '../types/cms';

export const DEFAULT_CMS_IMAGES = {
  elmalandi: '/src/assets/images/showcase_elmalandi_1798485355653.jpg',
  kiyaslandi: '/src/assets/images/showcase_kiyaslandi_1798485355778.jpg',
  minipazar: '/src/assets/images/showcase_minipazar_1798485356830.jpg',
  apeixIt: '/src/assets/images/showcase_apeix_it_1798485356830.jpg',
  lezzetQr: '/src/assets/images/showcase_lezzet_qr_1798485357398.jpg',
  emlakVitrini: '/src/assets/images/showcase_emlak_vitrini_1798485357819.jpg',
};

export const DEFAULT_CMS_DATA: CmsState = {
  version: 1,
  brand: {
    name: 'Apeix',
    tld: '.com.tr',
    tagline: 'Hızlı teslim edilen web platformları, pazaryerleri ve kurumsal dijital sistemler.',
    ctaLabel: 'Hemen Teklif Al',
    ctaHref: '#teklif',
    navItems: [
      { id: 'nav-1', label: 'Projeler', href: '#projeler' },
      { id: 'nav-2', label: 'Hizmetler', href: '#hizmetler' },
      { id: 'nav-3', label: 'Süreç', href: '#surec' },
      { id: 'nav-4', label: 'İletişim', href: '#teklif' },
    ],
  },
  hero: {
    badge: 'İstanbul merkezli dijital ürün ve web mühendisliği stüdyosu',
    headlineLine1: 'Fikrinizi Hızlıca',
    headlineLine2: 'Canlı Ürüne Dönüştürün',
    subtitle:
      'Pazaryerlerinden fiyat karşılaştırma motorlarına, kurumsal yönetim panellerinden QR menülere kadar ölçülebilir sonuç üreten web projeleri tasarlıyor ve yayınlıyoruz.',
    primaryCtaLabel: 'Projeleri İncele',
    primaryCtaHref: '#projeler',
    secondaryCtaLabel: 'Ücretsiz Teklif Al',
    secondaryCtaHref: '#teklif',
    stats: [
      { id: 'stat-1', value: '25+', label: 'Tamamlanan Proje' },
      { id: 'stat-2', value: '48 Saat', label: 'İlk Prototip Teslimi' },
      { id: 'stat-3', value: '%99', label: 'Müşteri Memnuniyeti' },
    ],
  },
  sectionHeaders: {
    projectsEyebrow: 'Canlı Proje Vitrini',
    projectsTitle: 'Yayındaki Ürünler ve İnteraktif Demolar',
    projectsSubtitle:
      'Geliştirdiğimiz her platformu kategoriye göre filtreleyin veya doğrudan tarayıcınızda tıklanabilir canlı demoları deneyimleyin.',
    servicesEyebrow: 'Hizmet Alanları',
    servicesTitle: 'Uçtan Uca Web ve Yazılım Çözümleri',
    servicesSubtitle:
      'Tasarım sisteminden yönetim paneline, hız optimizasyonundan canlı yayına kadar tek elden üretim.',
    processEyebrow: 'Çalışma Şeklimiz',
    processTitle: 'Dört Adımda Yayına Hazır Teslim',
    processSubtitle:
      'Gereksiz toplantılar yerine net hedefler, şeffaf prototipler ve zamanında teslimat.',
  },
  slides: [
    {
      id: 'slide-1',
      badge: 'Pazaryeri & Platform',
      title: 'Elmalandı — Akıllı Servis Teklif Platformu',
      description: 'Apple cihaz sahipleri ile onaylı teknik servisleri şeffaf teklif onay akışında buluşturur.',
      imageUrl: DEFAULT_CMS_IMAGES.elmalandi,
      demoType: 'elmalandi',
      buttonLabel: 'Canlı Demoyu Dene',
      active: true,
    },
    {
      id: 'slide-2',
      badge: 'E-Ticaret & Karşılaştırma',
      title: 'Kıyaslandı — Çoklu Mağaza Fiyat Motoru',
      description: 'Onlarca satıcıdaki güncel fiyat, kargo ve teknik özellikleri tek ekranda kıyaslayın.',
      imageUrl: DEFAULT_CMS_IMAGES.kiyaslandi,
      demoType: 'kiyaslandi',
      buttonLabel: 'Canlı Demoyu Dene',
      active: true,
    },
    {
      id: 'slide-3',
      badge: 'Pazaryeri & Platform',
      title: 'MiniPazar — Hızlı İlan Oluşturma Stüdyosu',
      description: 'Yerel satıcılar için saniyeler içinde SEO uyumlu başlık, açıklama ve fiyat önerisi üretir.',
      imageUrl: DEFAULT_CMS_IMAGES.minipazar,
      demoType: 'minipazar',
      buttonLabel: 'Canlı Demoyu Dene',
      active: true,
    },
    {
      id: 'slide-4',
      badge: 'Kurumsal & Sistem',
      title: 'Apeix IT — Sunucu ve Ağ İzleme Paneli',
      description: 'Bulut kümeleri, veritabanı gecikmeleri ve kesintisiz çalışma sürelerini anlık takip edin.',
      imageUrl: DEFAULT_CMS_IMAGES.apeixIt,
      demoType: 'apeix_it',
      buttonLabel: 'Canlı Demoyu Dene',
      active: true,
    },
    {
      id: 'slide-5',
      badge: 'Hizmet & Sektörel',
      title: 'LezzetQR — İnteraktif Masa Menüsü',
      description: 'Restoran ve kafeler için kategori filtreli, sipariş sepetli ve temassız QR deneyim.',
      imageUrl: DEFAULT_CMS_IMAGES.lezzetQr,
      demoType: 'qr_menu',
      buttonLabel: 'Canlı Demoyu Dene',
      active: true,
    },
  ],
  categories: [
    { id: 'all', name: 'Tümü' },
    { id: 'pazaryeri', name: 'Pazaryeri & Platform' },
    { id: 'eticaret', name: 'E-Ticaret & Karşılaştırma' },
    { id: 'kurumsal', name: 'Kurumsal & Sistem' },
    { id: 'sektorel', name: 'Hizmet & Sektörel' },
  ],
  projects: [
    {
      id: 'proj-1',
      domain: 'elmalandi.com.tr',
      categoryId: 'pazaryeri',
      title: 'Elmalandı Teknik Servis Ağı',
      description:
        'Kullanıcıların arıza kaydı açıp onaylı servislerden kapalı devre teklif topladığı, onay sonrası iletişim bilgilerinin açıldığı güvenli pazaryeri.',
      imageUrl: DEFAULT_CMS_IMAGES.elmalandi,
      techTags: ['React', 'Node.js', 'MongoDB', 'Teklif Akışı'],
      liveUrl: 'https://elmalandi.com.tr',
      demoType: 'elmalandi',
      metric: '+140% aylık teklif onayı',
      visible: true,
    },
    {
      id: 'proj-2',
      domain: 'kiyaslandi.com.tr',
      categoryId: 'eticaret',
      title: 'Kıyaslandı Fiyat Karşılaştırma',
      description:
        'Elektronik ve ev yaşam kategorilerinde satıcı fiyatlarını, stok durumlarını ve teknik özellikleri yan yana karşılaştıran hızlı e-ticaret portalı.',
      imageUrl: DEFAULT_CMS_IMAGES.kiyaslandi,
      techTags: ['Next.js', 'TypeScript', 'Arama Motoru', 'Fiyat Analizi'],
      liveUrl: 'https://kiyaslandi.com.tr',
      demoType: 'kiyaslandi',
      metric: '320+ aktif mağaza akışı',
      visible: true,
    },
    {
      id: 'proj-3',
      domain: 'minipazar.com.tr',
      categoryId: 'pazaryeri',
      title: 'MiniPazar Akıllı İlan Platformu',
      description:
        'Butik satıcıların tek bir anahtar kelimeyle satışa hazır ürün başlığı, açıklaması ve önerilen fiyat bandı üretebildiği yerel pazar platformu.',
      imageUrl: DEFAULT_CMS_IMAGES.minipazar,
      techTags: ['React', 'İlan Asistanı', 'Tailwind CSS', 'CMS'],
      liveUrl: 'https://minipazar.com.tr',
      demoType: 'minipazar',
      metric: '3x daha hızlı ilan yayını',
      visible: true,
    },
    {
      id: 'proj-4',
      domain: 'it.apeix.com.tr',
      categoryId: 'kurumsal',
      title: 'Apeix IT Altyapı İzleme',
      description:
        'Kurumsal ekipler için sunucu yükü, ağ gecikmesi, SSL durumu ve yedekleme akışlarını tek panelde birleştiren izleme ve raporlama arayüzü.',
      imageUrl: DEFAULT_CMS_IMAGES.apeixIt,
      techTags: ['React', 'Dashboard', 'REST API', 'Bildirim'],
      liveUrl: 'https://apeix.com.tr',
      demoType: 'apeix_it',
      metric: '%99.98 yıllık erişilebilirlik',
      visible: true,
    },
    {
      id: 'proj-5',
      domain: 'menu.apeix.com.tr',
      categoryId: 'sektorel',
      title: 'LezzetQR Restoran Masa Menüsü',
      description:
        'Mobil uyumlu, görsel ağırlıklı, kategori filtreli ve anında sepet toplamını hesaplayan modern kafe ve restoran dijital menü sistemi.',
      imageUrl: DEFAULT_CMS_IMAGES.lezzetQr,
      techTags: ['PWA', 'QR Sistem', 'Sepet Akışı', 'Çoklu Tema'],
      liveUrl: 'https://apeix.com.tr',
      demoType: 'qr_menu',
      metric: '%38 daha hızlı masa dönüşü',
      visible: true,
    },
    {
      id: 'proj-6',
      domain: 'emlak.apeix.com.tr',
      categoryId: 'sektorel',
      title: 'EmlakVitrini İlan Portalı',
      description:
        'Şehir, oda sayısı ve bütçe aralığına göre anlık filtrelenen, danışman randevu akışına sahip yüksek dönüşümlü gayrimenkul vitrini.',
      imageUrl: DEFAULT_CMS_IMAGES.emlakVitrini,
      techTags: ['React', 'Akıllı Filtre', 'CRM', 'Mobil Öncelikli'],
      liveUrl: 'https://apeix.com.tr',
      demoType: 'emlak',
      metric: '420+ yayınlanan portföy',
      visible: true,
    },
  ],
  services: [
    {
      id: 'srv-1',
      icon: 'Globe',
      title: 'Kurumsal Web Siteleri',
      description:
        'Markanıza özel tasarlanmış, Google Core Web Vitals uyumlu ve dahili yönetim panelli kurumsal vitrin siteleri.',
      badge: 'Yönetim Panelli',
    },
    {
      id: 'srv-2',
      icon: 'Layers',
      title: 'Pazaryeri & SaaS Platformları',
      description:
        'Teklif toplama, üyelik, rol yönetimi ve ödeme adımlarına hazır, ölçeklenebilir çok kullanıcılı web uygulamaları.',
      badge: 'Tam Yığın',
    },
    {
      id: 'srv-3',
      icon: 'ShoppingCart',
      title: 'E-Ticaret & Karşılaştırma',
      description:
        'Yüksek hızlı filtreleme, fiyat kıyaslama tabloları ve dönüşüm odaklı ürün detay sayfalarıyla satış altyapıları.',
      badge: 'SEO Uyumlu',
    },
    {
      id: 'srv-4',
      icon: 'Smartphone',
      title: 'QR Menü & Sektörel Araçlar',
      description:
        'Restoran, emlak, klinik ve teknik servis gibi işletmelere özel mobil öncelikli rezervasyon ve sipariş arayüzleri.',
      badge: 'Mobil Öncelikli',
    },
    {
      id: 'srv-5',
      icon: 'Server',
      title: 'Özel Admin Panelleri & CRM',
      description:
        'İçerik, slider, proje ve müşteri taleplerini kod yazmadan tek ekrandan yönetebileceğiniz modern CMS sistemleri.',
      badge: 'Kodsuz Kontrol',
    },
    {
      id: 'srv-6',
      icon: 'Zap',
      title: 'Hız & Performans İyileştirme',
      description:
        'Mevcut sitelerin yüklenme süresini düşürme, karanlık/aydınlık tema desteği ve teknik SEO denetimi.',
      badge: 'Hızlı Teslim',
    },
  ],
  processSteps: [
    {
      id: 'step-1',
      stepNumber: '01',
      title: 'Keşif & Kapsam Belirleme',
      description:
        'Hedef kitlenizi, rakiplerinizi ve projenin gelir modelini aynı gün içinde netleştirip yol haritasını paylaşıyoruz.',
    },
    {
      id: 'step-2',
      stepNumber: '02',
      title: 'Arayüz & İnteraktif Prototip',
      description:
        '48 saat içinde tıklanabilir canlı bir ilk sürüm hazırlayıp tasarım ve akış kararlarını gerçek ekran üzerinde onaylıyoruz.',
    },
    {
      id: 'step-3',
      stepNumber: '03',
      title: 'Geliştirme & CMS Entegrasyonu',
      description:
        'Tüm metin, görsel ve talep akışlarını yönetim paneline bağlayıp mobil uyumluluk ve hız testlerini tamamlıyoruz.',
    },
    {
      id: 'step-4',
      stepNumber: '04',
      title: 'Yayın & Sürekli Destek',
      description:
        'Alan adı, SSL ve analitik ayarlarıyla projeyi canlıya alıyor; kullanım eğitimi ve bakım desteğiyle yanınızda kalıyoruz.',
    },
  ],
  contact: {
    sectionTitle: 'Projenizi Birlikte Planlayalım',
    sectionSubtitle:
      'Formu doldurun veya doğrudan WhatsApp hattımızdan yazın; aynı iş günü içinde kapsam ve net fiyat teklifi ile dönüş yapalım.',
    whatsappDisplay: '+90 555 010 20 30',
    whatsappNumber: '905550102030',
    email: 'merhaba@apeix.com.tr',
    location: 'Levent, Beşiktaş / İstanbul',
    workingHours: 'Pazartesi – Cumartesi · 09:00 – 19:00',
  },
  form: {
    title: 'Ücretsiz Teklif Talep Formu',
    subtitle: 'Gönderdiğiniz tüm talepler doğrudan Apeix yönetim paneli gelen kutusuna düşer.',
    nameLabel: 'Ad Soyad',
    namePlaceholder: 'Örn: Ahmet Yılmaz',
    phoneLabel: 'Telefon / WhatsApp',
    phonePlaceholder: 'Örn: 0555 123 45 67',
    projectTypeLabel: 'İlgilendiğiniz Proje Türü',
    projectTypePlaceholder: 'Bir proje veya kategori seçin',
    notesLabel: 'Bütçe Aralığı ve Proje Notları',
    notesPlaceholder: 'Hedeflediğiniz özellikler, örnek siteler ve planlanan teslim süresi...',
    submitLabel: 'Teklif Talebini Gönder',
    successTitle: 'Talebiniz başarıyla alındı',
    successMessage:
      'Bilgileriniz ekibimize ulaştı. En kısa sürede WhatsApp veya telefon üzerinden sizinle iletişime geçeceğiz.',
  },
  footer: {
    summary:
      'Apeix (apeix.com.tr), modern işletmeler için hızlı, sade ve tamamen yönetilebilir web platformları geliştiren bağımsız dijital ürün stüdyosudur.',
    copyright: '© 2026 Apeix (apeix.com.tr). Tüm hakları saklıdır.',
    quickLinksTitle: 'Hızlı Bağlantılar',
  },
  quotes: [
    {
      id: 'q-seed-1',
      name: 'Mert Kaya',
      phone: '0532 410 88 21',
      projectType: 'Elmalandı Teknik Servis Ağı',
      notes: 'Ankara bölgesi için beyaz eşya servis teklif platformu düşünüyoruz. Tahmini bütçe 85.000 TL.',
      status: 'Yeni',
      createdAt: '2026-12-27T14:20:00.000Z',
    },
    {
      id: 'q-seed-2',
      name: 'Selin Demir',
      phone: '0541 290 15 44',
      projectType: 'LezzetQR Restoran Masa Menüsü',
      notes: '3 şubeli kahve zincirimiz için çoklu şube destekli QR menü ve yönetim paneli istiyoruz.',
      status: 'Görüşüldü',
      createdAt: '2026-12-26T09:45:00.000Z',
    },
    {
      id: 'q-seed-3',
      name: 'Caner Arslan',
      phone: '0507 623 19 08',
      projectType: 'Kıyaslandı Fiyat Karşılaştırma',
      notes: 'Oto yedek parça tedarikçilerimizi tek ekranda karşılaştırmak için B2B portal talebi.',
      status: 'Teklif Verildi',
      createdAt: '2026-12-24T16:10:00.000Z',
    },
  ],
  analytics: {
    demoClicks: 42,
    demoClicksByType: {
      elmalandi: 14,
      kiyaslandi: 9,
      minipazar: 7,
      apeix_it: 5,
      qr_menu: 4,
      emlak: 3,
    },
  },
  settings: {
    sliderIntervalMs: 4500,
  },
};
