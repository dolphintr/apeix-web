import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ExternalLink,
  Images,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  Layers,
  Loader2,
  LogOut,
  Menu,
  MessageCircle,
  MonitorPlay,
  Moon,
  Palette,
  RefreshCw,
  Settings,
  Sun,
  Tag,
  UserCog,
  X,
} from 'lucide-react';
import type {
  ApiAuthResult,
  ApiDemo,
  ApiDemoCategory,
  ApiDemoCategoryPayload,
  ApiDemoPayload,
  ApiQuote,
  ApiService,
  ApiServicePayload,
  ApiUser,
  ApiWorkStep,
  ApiWorkStepPayload,
} from '../../services/apeixApi';
import type { CmsState } from '../../types/cms';
import { buildWhatsAppUrl, formatTurkishDate } from '../../utils/imageFallback';
import { AdminDemoCategoriesTab } from './AdminDemoCategoriesTab';
import { AdminDemosTab } from './AdminDemosTab';
import { AdminProfileTab } from './AdminProfileTab';
import {
  BrandHeaderTab,
  HeroStatsTab,
  OverviewTab,
  SliderManagerTab,
  type AdminSection,
} from './AdminEditors';
import {
  QuotesCrmTab,
  ServicesProcessTab,
  SettingsTab,
} from './AdminManagers';

interface AdminPanelProps {
  state: CmsState;
  jwtToken: string;
  authUser: ApiUser;
  isAdmin: boolean;
  apiServices: ApiService[];
  adminServicesLoading: boolean;
  adminServicesError: string | null;
  apiDemos: ApiDemo[];
  adminDemosLoading: boolean;
  adminDemosError: string | null;
  apiDemoCategories: ApiDemoCategory[];
  adminDemoCategoriesLoading: boolean;
  adminDemoCategoriesError: string | null;
  apiWorkSteps: ApiWorkStep[];
  adminWorkStepsLoading: boolean;
  adminWorkStepsError: string | null;
  apiQuotes: ApiQuote[];
  adminQuotesLoading: boolean;
  adminQuotesError: string | null;
  myQuotes: ApiQuote[];
  myQuotesLoading: boolean;
  myQuotesError: string | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onRefreshAdminServices: () => Promise<void>;
  onCreateService: (payload: ApiServicePayload) => Promise<void>;
  onUpdateService: (id: number, payload: ApiServicePayload) => Promise<void>;
  onDeleteService: (id: number) => Promise<void>;
  onRefreshAdminDemoCategories: () => Promise<void>;
  onCreateDemoCategory: (payload: ApiDemoCategoryPayload) => Promise<void>;
  onUpdateDemoCategory: (id: number, payload: ApiDemoCategoryPayload) => Promise<void>;
  onDeleteDemoCategory: (id: number) => Promise<void>;
  onRefreshAdminDemos: () => Promise<void>;
  onCreateDemo: (payload: ApiDemoPayload) => Promise<void>;
  onUpdateDemo: (id: number, payload: ApiDemoPayload) => Promise<void>;
  onDeleteDemo: (id: number) => Promise<void>;
  onRefreshAdminWorkSteps: () => Promise<void>;
  onCreateWorkStep: (payload: ApiWorkStepPayload) => Promise<void>;
  onUpdateWorkStep: (id: number, payload: ApiWorkStepPayload) => Promise<void>;
  onDeleteWorkStep: (id: number) => Promise<void>;
  onUnauthorized: () => void;
  onAuthUpdated: (result: ApiAuthResult) => void;
  onRefreshMe: () => Promise<ApiUser | null>;
  onRefreshAdminQuotes: () => Promise<void>;
  onUpdateQuoteStatus: (id: number | string, status: string) => Promise<void>;
  onDeleteQuote: (id: number | string) => Promise<void>;
  onRefreshMyQuotes: () => Promise<void>;
  onUpdate: (updater: (prev: CmsState) => CmsState) => void;
  onSaveNow: () => void;
  onReplaceState: (next: CmsState) => void;
  onRequestReset: () => void;
  onClose: () => void;
  onLogout: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Genel Bakış', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'brand', label: 'Marka & Header', icon: <Palette className="w-4 h-4" /> },
  { id: 'hero', label: 'Hero & İstatistikler', icon: <LayoutTemplate className="w-4 h-4" /> },
  { id: 'slider', label: 'Hero Slider Görselleri', icon: <Images className="w-4 h-4" /> },
  { id: 'demoCategories', label: 'Demo Kategorileri', icon: <Tag className="w-4 h-4" /> },
  { id: 'demos', label: 'Demolar', icon: <MonitorPlay className="w-4 h-4" /> },
  { id: 'services', label: 'Hizmetler & Süreç', icon: <Layers className="w-4 h-4" /> },
  { id: 'quotes', label: 'Teklif Talepleri (CRM)', icon: <Inbox className="w-4 h-4" /> },
  { id: 'profile', label: 'Profil & Kullanıcılar', icon: <UserCog className="w-4 h-4" /> },
  { id: 'settings', label: 'Form, Footer & Sistem', icon: <Settings className="w-4 h-4" /> },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  state,
  jwtToken,
  authUser,
  isAdmin,
  apiServices,
  adminServicesLoading,
  adminServicesError,
  apiDemos,
  adminDemosLoading,
  adminDemosError,
  apiDemoCategories,
  adminDemoCategoriesLoading,
  adminDemoCategoriesError,
  apiWorkSteps,
  adminWorkStepsLoading,
  adminWorkStepsError,
  apiQuotes,
  adminQuotesLoading,
  adminQuotesError,
  myQuotes,
  myQuotesLoading,
  myQuotesError,
  theme,
  onToggleTheme,
  onRefreshAdminServices,
  onCreateService,
  onUpdateService,
  onDeleteService,
  onRefreshAdminDemoCategories,
  onCreateDemoCategory,
  onUpdateDemoCategory,
  onDeleteDemoCategory,
  onRefreshAdminDemos,
  onCreateDemo,
  onUpdateDemo,
  onDeleteDemo,
  onRefreshAdminWorkSteps,
  onCreateWorkStep,
  onUpdateWorkStep,
  onDeleteWorkStep,
  onUnauthorized,
  onAuthUpdated,
  onRefreshMe,
  onRefreshAdminQuotes,
  onUpdateQuoteStatus,
  onDeleteQuote,
  onRefreshMyQuotes,
  onUpdate,
  onSaveNow,
  onReplaceState,
  onRequestReset,
  onClose,
  onLogout,
  onToast,
}) => {
  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [demosMenuOpen, setDemosMenuOpen] = useState(false);

  const isDemosGroupActive = section === 'demos' || section === 'demoCategories';

  useEffect(() => {
    if (isDemosGroupActive) {
      setDemosMenuOpen(true);
    }
  }, [isDemosGroupActive]);

  const unreadQuotes = apiQuotes.filter((q) => {
    const st = q.status.toLocaleLowerCase('tr-TR');
    return st === 'yeni' || st === 'new' || st === 'pending' || st === 'beklemede';
  }).length;
  const activeMeta = isAdmin
    ? NAV_ITEMS.find((i) => i.id === section) || NAV_ITEMS[0]
    : section === 'profile'
    ? { id: 'profile' as AdminSection, label: 'Profil Bilgilerim', icon: <UserCog className="w-4 h-4" /> }
    : { id: 'quotes' as AdminSection, label: 'Tekliflerim', icon: <Inbox className="w-4 h-4" /> };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
          <span>{state.brand.name}</span>
          <span className="text-orange-500">{isAdmin ? ' CMS' : ' Panel'}</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-500"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {isAdmin ? (
          NAV_ITEMS.filter((item) => item.id !== 'demoCategories').map((item) => {
            if (item.id === 'demos') {
              const expanded = demosMenuOpen;
              return (
                <div key="demos-group" className="space-y-1">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setDemosMenuOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                      isDemosGroupActive
                        ? 'bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0 truncate">
                      <MonitorPlay className="w-4 h-4 shrink-0" />
                      <span className="truncate">Demolar</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                        expanded ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {expanded && (
                    <div className="ml-5 pl-2.5 border-l border-slate-200 dark:border-slate-800 space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSection('demos');
                          setDemosMenuOpen(true);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          section === 'demos'
                            ? 'bg-orange-500 text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <MonitorPlay className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Demolar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSection('demoCategories');
                          setDemosMenuOpen(true);
                          setSidebarOpen(false);
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          section === 'demoCategories'
                            ? 'bg-orange-500 text-white'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <Tag className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">Demo Kategorileri</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            }

            const active = item.id === section;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'quotes' && unreadQuotes > 0 && (
                  <span
                    className={`tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'text-orange-600 dark:text-orange-400'
                    }`}
                  >
                    {unreadQuotes}
                  </span>
                )}
              </button>
            );
          })
        ) : (
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setSection('quotes');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                section !== 'profile'
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0 truncate">
                <Inbox className="w-4 h-4" />
                <span className="truncate">Tekliflerim</span>
              </span>
              {myQuotes.length > 0 && (
                <span
                  className={`tabular-nums text-[11px] font-bold px-1.5 py-0.5 rounded ${
                    section !== 'profile'
                      ? 'bg-white/20 text-white'
                      : 'text-orange-600 dark:text-orange-400'
                  }`}
                >
                  {myQuotes.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setSection('profile');
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                section === 'profile'
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <UserCog className="w-4 h-4 shrink-0" />
              <span className="truncate">Profil Bilgilerim</span>
            </button>
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            setSection('profile');
            setSidebarOpen(false);
          }}
          className="w-full px-1 py-0.5 text-left text-xs text-slate-500 dark:text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors truncate cursor-pointer"
          title="Profil bilgilerini düzenle"
        >
          Oturum:{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            {authUser.name || authUser.email}
          </span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Siteye Dön &amp; Önizle</span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-red-300 hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Oturumu Kapat</span>
        </button>
      </div>
    </div>
  );

  const renderCustomerQuotes = () => {
    const waUrl = buildWhatsAppUrl(
      state.contact.whatsappNumber,
      `Merhaba Apeix ekibi, ${authUser.email} hesabımla gönderdiğim teklif taleplerim hakkında bilgi almak istiyorum.`
    );
    return (
      <div className="space-y-5">
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Teklif Taleplerim ({myQuotes.length})
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {authUser.email} hesabınıza ait canlı teklif taleplerinin güncel durumunu buradan takip edebilirsiniz.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void onRefreshMyQuotes()}
              disabled={myQuotesLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${myQuotesLoading ? 'animate-spin' : ''}`} />
              <span>Yenile</span>
            </button>
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Destek</span>
            </a>
          </div>
        </div>

        {myQuotesError && (
          <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300">
            {myQuotesError}
          </div>
        )}

        {myQuotesLoading && myQuotes.length === 0 ? (
          <div className="p-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500 dark:text-slate-400 inline-flex items-center justify-center gap-2 w-full">
            <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
            <span>Teklifleriniz yükleniyor...</span>
          </div>
        ) : myQuotes.length === 0 ? (
          <div className="p-12 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Henüz kayıtlı bir teklif talebiniz bulunmuyor.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold cursor-pointer"
            >
              Teklif Formuna Git
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {myQuotes.map((q) => (
              <div
                key={String(q.id)}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      {q.serviceType}
                    </h4>
                    <p className="text-xs text-slate-400 tabular-nums mt-0.5">
                      {formatTurkishDate(q.createdAt)}
                    </p>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-semibold self-start sm:self-auto">
                    {q.status}
                  </span>
                </div>
                {q.message && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-slate-950/70 p-3 rounded-lg">
                    {q.message}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Menüyü aç"
              className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400 hidden sm:block">
                {isAdmin ? 'Yönetim Paneli' : 'Müşteri Paneli'} / {activeMeta.label}
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {activeMeta.label}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Tema değiştir"
              className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 h-9 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              Siteyi Gör
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto">
            {!isAdmin ? (
              section === 'profile' ? (
                <AdminProfileTab
                  jwtToken={jwtToken}
                  authUser={authUser}
                  isAdmin={false}
                  onAuthUpdated={onAuthUpdated}
                  onRefreshMe={onRefreshMe}
                  onUnauthorized={onUnauthorized}
                  onToast={onToast}
                />
              ) : (
                renderCustomerQuotes()
              )
            ) : (
              <>
                {section === 'overview' && (
                  <OverviewTab
                    state={state}
                    apiDemos={apiDemos}
                    apiServices={apiServices}
                    apiQuotes={apiQuotes}
                    onNavigate={setSection}
                  />
                )}
                {section === 'brand' && (
                  <BrandHeaderTab state={state} onUpdate={onUpdate} />
                )}
                {section === 'hero' && (
                  <HeroStatsTab state={state} onUpdate={onUpdate} />
                )}
                {section === 'slider' && (
                  <SliderManagerTab
                    state={state}
                    onUpdate={onUpdate}
                    onToast={onToast}
                  />
                )}
                {section === 'demoCategories' && (
                  <AdminDemoCategoriesTab
                    categories={apiDemoCategories}
                    loading={adminDemoCategoriesLoading}
                    error={adminDemoCategoriesError}
                    onRefresh={onRefreshAdminDemoCategories}
                    onCreateCategory={onCreateDemoCategory}
                    onUpdateCategory={onUpdateDemoCategory}
                    onDeleteCategory={onDeleteDemoCategory}
                    onToast={onToast}
                  />
                )}
                {section === 'demos' && (
                  <AdminDemosTab
                    jwtToken={jwtToken}
                    apiDemos={apiDemos}
                    categories={apiDemoCategories}
                    loading={adminDemosLoading}
                    error={adminDemosError}
                    onRefresh={onRefreshAdminDemos}
                    onCreateDemo={onCreateDemo}
                    onUpdateDemo={onUpdateDemo}
                    onDeleteDemo={onDeleteDemo}
                    onOpenCategories={() => setSection('demoCategories')}
                    onUnauthorized={onUnauthorized}
                    onToast={onToast}
                  />
                )}
                {section === 'services' && (
                  <ServicesProcessTab
                    apiServices={apiServices}
                    loading={adminServicesLoading}
                    error={adminServicesError}
                    onRefresh={onRefreshAdminServices}
                    onCreateService={onCreateService}
                    onUpdateService={onUpdateService}
                    onDeleteService={onDeleteService}
                    workSteps={apiWorkSteps}
                    workStepsLoading={adminWorkStepsLoading}
                    workStepsError={adminWorkStepsError}
                    onRefreshWorkSteps={onRefreshAdminWorkSteps}
                    onCreateWorkStep={onCreateWorkStep}
                    onUpdateWorkStep={onUpdateWorkStep}
                    onDeleteWorkStep={onDeleteWorkStep}
                    onToast={onToast}
                  />
                )}
                {section === 'quotes' && (
                  <QuotesCrmTab
                    apiQuotes={apiQuotes}
                    loading={adminQuotesLoading}
                    error={adminQuotesError}
                    onRefresh={onRefreshAdminQuotes}
                    onUpdateStatus={onUpdateQuoteStatus}
                    onDeleteQuote={onDeleteQuote}
                  />
                )}
                {section === 'profile' && (
                  <AdminProfileTab
                    jwtToken={jwtToken}
                    authUser={authUser}
                    isAdmin
                    onAuthUpdated={onAuthUpdated}
                    onRefreshMe={onRefreshMe}
                    onUnauthorized={onUnauthorized}
                    onToast={onToast}
                  />
                )}
                {section === 'settings' && (
                  <SettingsTab
                    state={state}
                    authUser={authUser}
                    onUpdate={onUpdate}
                    onSaveNow={onSaveNow}
                    onReplaceState={onReplaceState}
                    onRequestReset={onRequestReset}
                    onToast={onToast}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
