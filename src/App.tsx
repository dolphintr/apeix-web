import { useCallback, useEffect, useRef, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectShowcase } from './components/ProjectShowcase';
import { ServicesProcess } from './components/ServicesProcess';
import { ConfirmDialog, ToastStack, type ToastMessage } from './components/Toast';
import { AdminLoginView } from './components/admin/AdminLoginView';
import { AdminPanel } from './components/admin/AdminPanel';
import { DemoModal } from './components/demos/DemoModal';
import {
  checkAdminEntry,
  extractCandidateSlug,
  logoutAdmin,
  type AdminSessionPayload,
} from './services/adminAuth';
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

interface ActiveAdminRoute {
  slug: string;
  configured: boolean;
  envControlled: boolean;
}

export default function App() {
  const [cmsState, setCmsState] = useState<CmsState>(() => loadCmsState());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [activeDemo, setActiveDemo] = useState<{ type: DemoType; title?: string } | null>(null);
  const [adminRoute, setAdminRoute] = useState<ActiveAdminRoute | null>(null);
  const [authSession, setAuthSession] = useState<AdminSessionPayload | null>(null);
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

  // Secret link detection (checks both pathname and hash against server)
  useEffect(() => {
    let cancelled = false;

    const evaluateRoute = async () => {
      const candidate = extractCandidateSlug();
      if (!candidate) {
        if (!cancelled) setAdminRoute(null);
        return;
      }
      try {
        const res = await checkAdminEntry(candidate);
        if (!cancelled) {
          if (res.matched) {
            setAdminRoute({
              slug: candidate,
              configured: Boolean(res.configured),
              envControlled: Boolean(res.envControlled),
            });
          } else {
            setAdminRoute(null);
          }
        }
      } catch {
        if (!cancelled) setAdminRoute(null);
      }
    };

    void evaluateRoute();
    window.addEventListener('hashchange', evaluateRoute);
    window.addEventListener('popstate', evaluateRoute);
    return () => {
      cancelled = true;
      window.removeEventListener('hashchange', evaluateRoute);
      window.removeEventListener('popstate', evaluateRoute);
    };
  }, []);

  const storageErrorShownRef = useRef(false);
  const isFirstPersistRef = useRef(true);

  // Persist CMS state changes safely outside React state updaters (never reverts typed input!)
  useEffect(() => {
    if (isFirstPersistRef.current) {
      isFirstPersistRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      const res = saveCmsState(cmsState);
      if (!res.ok && res.error) {
        if (!storageErrorShownRef.current) {
          storageErrorShownRef.current = true;
          pushToast('error', res.error);
        }
      } else {
        storageErrorShownRef.current = false;
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [cmsState, pushToast]);

  const applyCmsUpdate = useCallback((updater: (prev: CmsState) => CmsState) => {
    setCmsState((prev) => updater(prev));
  }, []);

  const handleSaveNow = useCallback(() => {
    const res = saveCmsState(cmsState);
    if (res.ok) {
      storageErrorShownRef.current = false;
      pushToast('success', 'Tüm değişiklikler kaydedildi.');
    } else {
      pushToast('error', res.error || 'Değişiklikler tarayıcıya kaydedilemedi.');
    }
  }, [cmsState, pushToast]);

  const handleReplaceState = useCallback((next: CmsState) => {
    setCmsState(next);
    const res = saveCmsState(next);
    if (!res.ok && res.error) {
      pushToast('error', res.error);
    }
  }, [pushToast]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenDemo = (demoType: DemoType, title?: string) => {
    if (demoType === 'none') return;
    setActiveDemo({ type: demoType, title });
    applyCmsUpdate((prev) => incrementDemoAnalytics(prev, demoType));
  };

  const navigateHome = () => {
    window.history.pushState(null, '', '/');
    setAdminRoute(null);
  };

  const handleAuthenticated = (session: AdminSessionPayload) => {
    setAuthSession(session);
    // Keep URL synchronized if user changed the secret slug during setup
    window.history.replaceState(null, '', `/#${session.secretPath}`);
    setAdminRoute({
      slug: session.secretPath,
      configured: true,
      envControlled: session.envControlled,
    });
    pushToast('success', `Hoş geldiniz, ${session.username}.`);
  };

  const handleAuthUpdated = (next: AdminSessionPayload) => {
    setAuthSession(next);
    window.history.replaceState(null, '', `/#${next.secretPath}`);
    setAdminRoute({
      slug: next.secretPath,
      configured: true,
      envControlled: next.envControlled,
    });
  };

  const handleLogout = async () => {
    if (authSession?.token) {
      await logoutAdmin(authSession.token);
    }
    setAuthSession(null);
    navigateHome();
    pushToast('info', 'Yönetim paneli oturumu kapatıldı.');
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

  // Secret route active & not yet signed in -> show credential sign-in / first-run setup
  if (adminRoute && !authSession) {
    return (
      <>
        <AdminLoginView
          brandName={cmsState.brand.name}
          brandTld={cmsState.brand.tld}
          slug={adminRoute.slug}
          configured={adminRoute.configured}
          envControlled={adminRoute.envControlled}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onAuthenticated={handleAuthenticated}
          onBackToSite={navigateHome}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Secret route active & authenticated -> show full CMS Dashboard
  if (adminRoute && authSession) {
    return (
      <>
        <AdminPanel
          state={cmsState}
          authSession={authSession}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onAuthUpdated={handleAuthUpdated}
          onUpdate={applyCmsUpdate}
          onSaveNow={handleSaveNow}
          onReplaceState={handleReplaceState}
          onRequestReset={() => setResetConfirmOpen(true)}
          onClose={navigateHome}
          onLogout={handleLogout}
          onToast={pushToast}
        />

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

        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Public homepage — zero visible links, buttons, or hints to the admin panel
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Header
        brand={cmsState.brand}
        theme={theme}
        onToggleTheme={handleToggleTheme}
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
      />

      <DemoModal
        demoType={activeDemo?.type ?? null}
        title={activeDemo?.title}
        onClose={() => setActiveDemo(null)}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
