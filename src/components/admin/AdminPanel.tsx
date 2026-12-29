import React, { useState } from 'react';
import {
  Briefcase,
  ExternalLink,
  Images,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  Layers,
  LogOut,
  Menu,
  Moon,
  Palette,
  Save,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import type { AdminSessionPayload } from '../../services/adminAuth';
import type { CmsState } from '../../types/cms';
import {
  BrandHeaderTab,
  HeroStatsTab,
  OverviewTab,
  SliderManagerTab,
  type AdminSection,
} from './AdminEditors';
import {
  ProjectsCategoriesTab,
  QuotesCrmTab,
  ServicesProcessTab,
  SettingsTab,
} from './AdminManagers';

interface AdminPanelProps {
  state: CmsState;
  authSession: AdminSessionPayload;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAuthUpdated: (next: AdminSessionPayload) => void;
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
  { id: 'projects', label: 'Projeler & Kategoriler', icon: <Briefcase className="w-4 h-4" /> },
  { id: 'services', label: 'Hizmetler & Süreç', icon: <Layers className="w-4 h-4" /> },
  { id: 'quotes', label: 'Teklif Talepleri (CRM)', icon: <Inbox className="w-4 h-4" /> },
  { id: 'settings', label: 'Form, Footer & Sistem', icon: <Settings className="w-4 h-4" /> },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  state,
  authSession,
  theme,
  onToggleTheme,
  onAuthUpdated,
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

  const unreadQuotes = state.quotes.filter((q) => q.status === 'Yeni').length;
  const activeMeta = NAV_ITEMS.find((i) => i.id === section) || NAV_ITEMS[0];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <div className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
          <span>{state.brand.name}</span>
          <span className="text-orange-500"> CMS</span>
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
        {NAV_ITEMS.map((item) => {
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
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="px-1 text-xs text-slate-500 dark:text-slate-400 truncate">
          Oturum: <span className="font-semibold text-slate-800 dark:text-slate-200">{authSession.username}</span>
        </div>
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
                Yönetim Paneli / {activeMeta.label}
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
              onClick={onSaveNow}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Save className="w-3.5 h-3.5 text-orange-500" />
              <span className="hidden sm:inline">Kaydet</span>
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
            {section === 'overview' && (
              <OverviewTab state={state} onNavigate={setSection} />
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
            {section === 'projects' && (
              <ProjectsCategoriesTab
                state={state}
                onUpdate={onUpdate}
                onToast={onToast}
              />
            )}
            {section === 'services' && (
              <ServicesProcessTab state={state} onUpdate={onUpdate} />
            )}
            {section === 'quotes' && (
              <QuotesCrmTab
                state={state}
                onUpdate={onUpdate}
                onToast={onToast}
              />
            )}
            {section === 'settings' && (
              <SettingsTab
                state={state}
                authSession={authSession}
                onAuthUpdated={onAuthUpdated}
                onUpdate={onUpdate}
                onSaveNow={onSaveNow}
                onReplaceState={onReplaceState}
                onRequestReset={onRequestReset}
                onToast={onToast}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
