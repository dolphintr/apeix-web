import { useCallback, useEffect, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectShowcase } from './components/ProjectShowcase';
import { ServicesProcess } from './components/ServicesProcess';
import { ConfirmDialog, ToastStack, type ToastMessage } from './components/Toast';
import { AdminPanel } from './components/admin/AdminPanel';
import { PinModal } from './components/admin/PinModal';
import { DemoModal } from './components/demos/DemoModal';
import {
  createQuoteRecord,
  incrementDemoAnalytics,
  loadCmsState,
  loadTheme,
  resetCmsState,
  saveCmsState,
  saveTheme,
} from './services/cmsRepository';
import type { CmsState, DemoType } from './types/cms';

export default function App() {
  const [cmsState, setCmsState] = useState<CmsState>(() => loadCmsState());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [activeDemo, setActiveDemo] = useState<{ type: DemoType; title?: string } | null>(null);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync theme to <html class="dark"> and localStorage
  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  // Persist CMS state changes safely to localStorage
  const applyCmsUpdate = useCallback(
    (updater: (prev: CmsState) => CmsState) => {
      setCmsState((prev) => {
        const next = updater(prev);
        const res = saveCmsState(next);
        if (!res.ok && res.error) {
          pushToast('error', res.error);
          return prev;
        }
        return next;
      });
    },
    [pushToast]
  );

  const handleReplaceState = useCallback(
    (next: CmsState) => {
      setCmsState(next);
      saveCmsState(next);
    },
    []
  );

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenDemo = (demoType: DemoType, title?: string) => {
    if (demoType === 'none') return;
    setActiveDemo({ type: demoType, title });
    applyCmsUpdate((prev) => incrementDemoAnalytics(prev, demoType));
  };

  const handleOpenAdmin = () => {
    if (adminAuthenticated) {
      setAdminOpen(true);
    } else {
      setPinModalOpen(true);
    }
  };

  const handlePinSuccess = () => {
    setAdminAuthenticated(true);
    setPinModalOpen(false);
    setAdminOpen(true);
    pushToast('success', 'Yönetim paneline hoş geldiniz.');
  };

  const handleSubmitQuote = (payload: {
    name: string;
    phone: string;
    projectType: string;
    notes: string;
  }) => {
    const newQuote = createQuoteRecord(payload);
    applyCmsUpdate((prev) => ({
      ...prev,
      quotes: [newQuote, ...prev.quotes],
    }));
    pushToast('success', 'Teklif talebiniz başarıyla kaydedildi.');
  };

  const handleConfirmReset = () => {
    const defaults = resetCmsState();
    setCmsState(defaults);
    setResetConfirmOpen(false);
    pushToast('info', 'Tüm site içerikleri varsayılan ayarlara sıfırlandı.');
  };

  const unreadQuotesCount = cmsState.quotes.filter((q) => q.status === 'Yeni').length;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header
        brand={cmsState.brand}
        theme={theme}
        unreadQuotesCount={unreadQuotesCount}
        onToggleTheme={handleToggleTheme}
        onOpenAdmin={handleOpenAdmin}
      />

      <main className="flex-1">
        <HeroSection
          hero={cmsState.hero}
          slides={cmsState.slides}
          intervalMs={cmsState.settings.sliderIntervalMs}
          onOpenDemo={handleOpenDemo}
        />

        <ProjectShowcase
          headers={cmsState.sectionHeaders}
          categories={cmsState.categories}
          projects={cmsState.projects}
          onOpenDemo={handleOpenDemo}
        />

        <ServicesProcess
          headers={cmsState.sectionHeaders}
          services={cmsState.services}
          processSteps={cmsState.processSteps}
        />

        <ContactSection
          contact={cmsState.contact}
          form={cmsState.form}
          projects={cmsState.projects}
          onSubmitQuote={handleSubmitQuote}
        />
      </main>

      <Footer
        brand={cmsState.brand}
        contact={cmsState.contact}
        footer={cmsState.footer}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Interactive Live Demo Modal */}
      <DemoModal
        demoType={activeDemo?.type ?? null}
        title={activeDemo?.title}
        onClose={() => setActiveDemo(null)}
      />

      {/* Admin PIN Login Modal */}
      <PinModal
        open={pinModalOpen}
        expectedPin={cmsState.settings.adminPin}
        onSuccess={handlePinSuccess}
        onClose={() => setPinModalOpen(false)}
      />

      {/* Full-Featured Admin CMS Dashboard */}
      {adminOpen && (
        <AdminPanel
          state={cmsState}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onUpdate={applyCmsUpdate}
          onReplaceState={handleReplaceState}
          onRequestReset={() => setResetConfirmOpen(true)}
          onClose={() => setAdminOpen(false)}
          onToast={pushToast}
        />
      )}

      {/* Reset Confirmation Dialog */}
      <ConfirmDialog
        open={resetConfirmOpen}
        title="Tüm Verileri Varsayılana Sıfırla"
        description="Yaptığınız tüm içerik, slider, proje, hizmet değişiklikleri ve kaydedilen teklif talepleri silinerek fabrika ayarlarına dönülecektir. Bu işlem geri alınamaz."
        confirmLabel="Evet, Sıfırla"
        cancelLabel="Vazgeç"
        danger
        onConfirm={handleConfirmReset}
        onCancel={() => setResetConfirmOpen(false)}
      />

      {/* Toast Notifications */}
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
