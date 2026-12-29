export type DemoType =
  | 'elmalandi'
  | 'kiyaslandi'
  | 'minipazar'
  | 'apeix_it'
  | 'qr_menu'
  | 'emlak'
  | 'none';

export type QuoteStatus = 'Yeni' | 'Görüşüldü' | 'Teklif Verildi' | 'Tamamlandı';

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface BrandConfig {
  name: string;
  tld: string;
  tagline: string;
  adminButtonLabel: string;
  ctaLabel: string;
  ctaHref: string;
  navItems: NavItem[];
}

export interface StatItem {
  id: string;
  value: string;
  label: string;
}

export interface HeroConfig {
  badge: string;
  headlineLine1: string;
  headlineLine2: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  stats: StatItem[];
}

export interface SlideItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  imageUrl: string;
  demoType: DemoType;
  buttonLabel: string;
  active: boolean;
}

export interface ProjectCategory {
  id: string;
  name: string;
}

export interface ProjectItem {
  id: string;
  domain: string;
  categoryId: string;
  title: string;
  description: string;
  imageUrl: string;
  techTags: string[];
  liveUrl: string;
  demoType: DemoType;
  metric?: string;
  visible: boolean;
}

export type ServiceIconName =
  | 'Globe'
  | 'ShoppingCart'
  | 'Layers'
  | 'Smartphone'
  | 'Server'
  | 'BarChart3'
  | 'ShieldCheck'
  | 'Zap'
  | 'Palette'
  | 'Code2';

export interface ServiceItem {
  id: string;
  icon: ServiceIconName;
  title: string;
  description: string;
  badge: string;
}

export interface ProcessStep {
  id: string;
  stepNumber: string;
  title: string;
  description: string;
}

export interface ContactInfo {
  sectionTitle: string;
  sectionSubtitle: string;
  whatsappDisplay: string;
  whatsappNumber: string; // Digits only e.g. 905551234567
  email: string;
  location: string;
  workingHours: string;
}

export interface FormConfig {
  title: string;
  subtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  phoneLabel: string;
  phonePlaceholder: string;
  projectTypeLabel: string;
  projectTypePlaceholder: string;
  notesLabel: string;
  notesPlaceholder: string;
  submitLabel: string;
  successTitle: string;
  successMessage: string;
}

export interface FooterConfig {
  summary: string;
  copyright: string;
  quickLinksTitle: string;
  adminLinkLabel: string;
}

export interface QuoteRequest {
  id: string;
  name: string;
  phone: string;
  projectType: string;
  notes: string;
  status: QuoteStatus;
  createdAt: string;
}

export interface CmsAnalytics {
  demoClicks: number;
  demoClicksByType: Record<string, number>;
}

export interface SectionHeaders {
  projectsEyebrow: string;
  projectsTitle: string;
  projectsSubtitle: string;
  servicesEyebrow: string;
  servicesTitle: string;
  servicesSubtitle: string;
  processEyebrow: string;
  processTitle: string;
  processSubtitle: string;
}

export interface CmsSettings {
  adminPin: string;
  sliderIntervalMs: number;
}

export interface CmsState {
  version: number;
  brand: BrandConfig;
  hero: HeroConfig;
  sectionHeaders: SectionHeaders;
  slides: SlideItem[];
  categories: ProjectCategory[];
  projects: ProjectItem[];
  services: ServiceItem[];
  processSteps: ProcessStep[];
  contact: ContactInfo;
  form: FormConfig;
  footer: FooterConfig;
  quotes: QuoteRequest[];
  analytics: CmsAnalytics;
  settings: CmsSettings;
}

export const DEMO_TYPE_OPTIONS: { value: DemoType; label: string }[] = [
  { value: 'elmalandi', label: 'Elmalandı (Servis Teklif & Numara Açma)' },
  { value: 'kiyaslandi', label: 'Kıyaslandı (Fiyat & Özellik Karşılaştırma)' },
  { value: 'minipazar', label: 'MiniPazar (Akıllı İlan Oluşturucu)' },
  { value: 'apeix_it', label: 'Apeix IT (Sunucu & Ağ Monitörü)' },
  { value: 'qr_menu', label: 'LezzetQR (İnteraktif QR Masa Menüsü)' },
  { value: 'emlak', label: 'EmlakVitrini (Filtreli Emlak Portali)' },
  { value: 'none', label: 'Demo Yok (Sadece Dış Bağlantı)' },
];

export const QUOTE_STATUSES: QuoteStatus[] = [
  'Yeni',
  'Görüşüldü',
  'Teklif Verildi',
  'Tamamlandı',
];
