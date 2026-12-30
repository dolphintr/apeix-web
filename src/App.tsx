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
import { checkAdminEntry, extractCandidateSlug } from './services/adminAuth';
import {
  ApiError,
  clearStoredAuth,
  createAdminService,
  deleteAdminQuote,
  deleteAdminService,
  fetchAdminQuotes,
  fetchAdminServices,
  fetchMeWithApi,
  fetchMyQuotes,
  fetchPublicServices,
  getStoredAuthUser,
  getStoredJwtToken,
  saveStoredAuth,
  submitPublicQuote,
  updateAdminQuoteStatus,
  updateAdminService,
  type ApiAuthResult,
  type ApiQuote,
  type ApiService,
  type ApiServicePayload,
  type ApiUser,
} from './services/apeixApi';
import {
  applyThemeClass,
  getSavedThemePreference,
  incrementDemoAnalytics,
  loadCmsState,
  loadTheme,
  resetCmsState,
  saveCmsState,
  saveTheme,
} from './services/cmsRepository';
import type { CmsState, DemoType } from './types/cms';

const CLIENT_FALLBACK_ENTRY_SLUGS = new Set([
  'apeix-gizli-giris',
  'giris',
  'panel',
]);

function isExplicitCustomerRole(role?: string): boolean {
  if (!role) return false;
  const normalized = role.trim().toLowerCase();
  return (
    normalized === 'user' ||
    normalized === 'customer' ||
    normalized === 'client' ||
    normalized === 'member'
  );
}

export default function App() {
  const [cmsState, setCmsState] = useState<CmsState>(() => loadCmsState());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [activeDemo, setActiveDemo] = useState<{ type: DemoType; title?: string } | null>(null);
  const [panelSlug, setPanelSlug] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Live API: Public Services
  const [publicServices, setPublicServices] = useState<ApiService[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [servicesError, setServicesError] = useState<string | null>(null);

  // Live API: JWT Auth
  const [jwtToken, setJwtToken] = useState<string | null>(() => getStoredJwtToken());
  const [authUser, setAuthUser] = useState<ApiUser | null>(() => getStoredAuthUser());
  const [isAdmin, setIsAdmin] = useState(false);

  // Live API: Admin Panel Data
  const [adminServices, setAdminServices] = useState<ApiService[]>([]);
  const [adminServicesLoading, setAdminServicesLoading] = useState(false);
  const [adminServicesError, setAdminServicesError] = useState<string | null>(null);

  const [adminQuotes, setAdminQuotes] = useState<ApiQuote[]>([]);
  const [adminQuotesLoading, setAdminQuotesLoading] = useState(false);
  const [adminQuotesError, setAdminQuotesError] = useState<string | null>(null);

  // Live API: Customer Panel Data
  const [myQuotes, setMyQuotes] = useState<ApiQuote[]>([]);
  const [myQuotesLoading, setMyQuotesLoading] = useState(false);
  const [myQuotesError, setMyQuotesError] = useState<string | null>(null);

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

  const clearPanelSession = useCallback(
    (notifyExpired = false) => {
      clearStoredAuth();
      setJwtToken(null);
      setAuthUser(null);
      setIsAdmin(false);
      setAdminServices([]);
      setAdminQuotes([]);
      setMyQuotes([]);
      setAdminServicesError(null);
      setAdminQuotesError(null);
      setMyQuotesError(null);
      if (notifyExpired) {
        pushToast('error', 'Oturum süreniz doldu. Lütfen tekrar giriş yapın.');
      }
    },
    [pushToast]
  );

  // Sync theme class to <html class="dark"> without forcing a manual override
  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  // Follow browser/OS dark mode changes live when the user hasn't manually chosen a theme
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (getSavedThemePreference() === null) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  // Fetch public Hizmet Paketleri from live API
  const loadPublicServices = useCallback(async () => {
    setServicesLoading(true);
    setServicesError(null);
    try {
      const list = await fetchPublicServices();
      setPublicServices(list);
    } catch (err) {
      setServicesError(
        err instanceof Error
          ? err.message
          : 'Hizmet paketleri sunucudan alınamadı.'
      );
    } finally {
      setServicesLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicServices();
  }, [loadPublicServices]);

  // Secret / panel entry link detection
  useEffect(() => {
    let cancelled = false;

    const evaluateRoute = async () => {
      const candidate = extractCandidateSlug();
      if (!candidate) {
        if (!cancelled) setPanelSlug(null);
        return;
      }

      if (CLIENT_FALLBACK_ENTRY_SLUGS.has(candidate.toLowerCase())) {
        if (!cancelled) setPanelSlug(candidate);
        return;
      }

      try {
        const res = await checkAdminEntry(candidate);
        if (!cancelled) {
          setPanelSlug(res.matched ? candidate : null);
        }
      } catch {
        if (!cancelled) setPanelSlug(null);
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

  // Validate stored JWT token via /api/auth/me on initial mount
  useEffect(() => {
    const token = getStoredJwtToken();
    if (!token) return;
    let cancelled = false;

    const validateSession = async () => {
      try {
        const user = await fetchMeWithApi(token);
        if (cancelled) return;
        saveStoredAuth(token, user);
        setJwtToken(token);
        setAuthUser(user);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          clearPanelSession(false);
        }
      }
    };

    void validateSession();
    return () => {
      cancelled = true;
    };
  }, [clearPanelSession]);

  // Protected API loaders
  const loadAdminServices = useCallback(
    async (token: string): Promise<'ok' | 'forbidden' | 'unauthorized' | 'error'> => {
      setAdminServicesLoading(true);
      setAdminServicesError(null);
      try {
        const list = await fetchAdminServices(token);
        setAdminServices(list);
        return 'ok';
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearPanelSession(true);
          return 'unauthorized';
        }
        if (err instanceof ApiError && err.status === 403) {
          return 'forbidden';
        }
        setAdminServicesError(
          err instanceof Error ? err.message : 'Hizmet paketleri yüklenemedi.'
        );
        return 'error';
      } finally {
        setAdminServicesLoading(false);
      }
    },
    [clearPanelSession]
  );

  const loadAdminQuotes = useCallback(
    async (token: string): Promise<'ok' | 'forbidden' | 'unauthorized' | 'error'> => {
      setAdminQuotesLoading(true);
      setAdminQuotesError(null);
      try {
        const list = await fetchAdminQuotes(token);
        setAdminQuotes(list);
        return 'ok';
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearPanelSession(true);
          return 'unauthorized';
        }
        if (err instanceof ApiError && err.status === 403) {
          return 'forbidden';
        }
        setAdminQuotesError(
          err instanceof Error ? err.message : 'Teklif talepleri yüklenemedi.'
        );
        return 'error';
      } finally {
        setAdminQuotesLoading(false);
      }
    },
    [clearPanelSession]
  );

  const loadMyQuotes = useCallback(
    async (token: string) => {
      setMyQuotesLoading(true);
      setMyQuotesError(null);
      try {
        const list = await fetchMyQuotes(token);
        setMyQuotes(list);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearPanelSession(true);
          return;
        }
        setMyQuotesError(
          err instanceof Error ? err.message : 'Teklifleriniz yüklenemedi.'
        );
      } finally {
        setMyQuotesLoading(false);
      }
    },
    [clearPanelSession]
  );

  // Hydrate panel data whenever authenticated & panel is open
  useEffect(() => {
    if (!panelSlug || !jwtToken || !authUser) return;
    let cancelled = false;

    const hydratePanel = async () => {
      if (isExplicitCustomerRole(authUser.role)) {
        if (!cancelled) setIsAdmin(false);
        await loadMyQuotes(jwtToken);
        return;
      }

      const [srvStatus, quoteStatus] = await Promise.all([
        loadAdminServices(jwtToken),
        loadAdminQuotes(jwtToken),
      ]);

      if (cancelled) return;
      if (srvStatus === 'unauthorized' || quoteStatus === 'unauthorized') return;

      if (srvStatus === 'forbidden' || quoteStatus === 'forbidden') {
        setIsAdmin(false);
        setAdminServicesError(null);
        setAdminQuotesError(null);
        await loadMyQuotes(jwtToken);
      } else {
        setIsAdmin(true);
      }
    };

    void hydratePanel();
    return () => {
      cancelled = true;
    };
  }, [panelSlug, jwtToken, authUser, loadAdminServices, loadAdminQuotes, loadMyQuotes]);

  const storageErrorShownRef = useRef(false);
  const isFirstPersistRef = useRef(true);

  // Persist CMS visual state changes safely outside React state updaters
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

  const handleReplaceState = useCallback(
    (next: CmsState) => {
      setCmsState(next);
      const res = saveCmsState(next);
      if (!res.ok && res.error) {
        pushToast('error', res.error);
      }
    },
    [pushToast]
  );

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      saveTheme(next);
      return next;
    });
  };

  const handleOpenDemo = (demoType: DemoType, title?: string) => {
    if (demoType === 'none') return;
    setActiveDemo({ type: demoType, title });
    applyCmsUpdate((prev) => incrementDemoAnalytics(prev, demoType));
  };

  const navigateHome = () => {
    window.history.pushState(null, '', '/');
    setPanelSlug(null);
  };

  const handleAuthenticated = (result: ApiAuthResult) => {
    setJwtToken(result.token);
    setAuthUser(result.user);
    setIsAdmin(!isExplicitCustomerRole(result.user.role));
    pushToast('success', `Hoş geldiniz, ${result.user.name || result.user.email}.`);
  };

  const handleLogout = () => {
    clearPanelSession(false);
    navigateHome();
    pushToast('info', 'Oturumunuz kapatıldı.');
  };

  const handleSubmitQuote = async (payload: {
    name: string;
    email: string;
    phone: string;
    serviceType: string;
    message: string;
  }) => {
    await submitPublicQuote(payload);
    pushToast('success', 'Teklif talebiniz başarıyla gönderildi.');
  };

  // Admin CRUD callbacks (Bearer JWT)
  const handleCreateService = async (payload: ApiServicePayload) => {
    if (!jwtToken) return;
    try {
      await createAdminService(jwtToken, payload);
      await Promise.all([loadAdminServices(jwtToken), loadPublicServices()]);
      pushToast('success', 'Yeni hizmet paketi eklendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Paket eklenemedi.');
      }
      throw err;
    }
  };

  const handleUpdateService = async (id: number, payload: ApiServicePayload) => {
    if (!jwtToken) return;
    try {
      await updateAdminService(jwtToken, id, payload);
      await Promise.all([loadAdminServices(jwtToken), loadPublicServices()]);
      pushToast('success', 'Hizmet paketi güncellendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Paket güncellenemedi.');
      }
      throw err;
    }
  };

  const handleDeleteService = async (id: number) => {
    if (!jwtToken) return;
    try {
      await deleteAdminService(jwtToken, id);
      setAdminServices((prev) => prev.filter((s) => s.id !== id));
      await loadPublicServices();
      pushToast('info', 'Hizmet paketi silindi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Paket silinemedi.');
      }
      throw err;
    }
  };

  const handleUpdateQuoteStatus = async (id: number | string, status: string) => {
    if (!jwtToken) return;
    try {
      await updateAdminQuoteStatus(jwtToken, id, status);
      setAdminQuotes((prev) =>
        prev.map((q) => (q.id === id ? { ...q, status } : q))
      );
      pushToast('success', 'Teklif durumu güncellendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Durum güncellenemedi.');
      }
      throw err;
    }
  };

  const handleDeleteQuote = async (id: number | string) => {
    if (!jwtToken) return;
    try {
      await deleteAdminQuote(jwtToken, id);
      setAdminQuotes((prev) => prev.filter((q) => q.id !== id));
      pushToast('info', 'Teklif talebi silindi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Teklif silinemedi.');
      }
      throw err;
    }
  };

  const handleConfirmReset = () => {
    const defaults = resetCmsState();
    setCmsState(defaults);
    setResetConfirmOpen(false);
    pushToast('info', 'Tüm yerel içerik ayarları varsayılana sıfırlandı.');
  };

  // Panel route active & not yet signed in -> live API Login / Register
  if (panelSlug && (!jwtToken || !authUser)) {
    return (
      <>
        <AdminLoginView
          brandName={cmsState.brand.name}
          brandTld={cmsState.brand.tld}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onAuthenticated={handleAuthenticated}
          onBackToSite={navigateHome}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  // Panel route active & authenticated -> Admin CMS or Customer Tekliflerim Panel
  if (panelSlug && jwtToken && authUser) {
    return (
      <>
        <AdminPanel
          state={cmsState}
          authUser={authUser}
          isAdmin={isAdmin}
          apiServices={adminServices}
          adminServicesLoading={adminServicesLoading}
          adminServicesError={adminServicesError}
          apiQuotes={adminQuotes}
          adminQuotesLoading={adminQuotesLoading}
          adminQuotesError={adminQuotesError}
          myQuotes={myQuotes}
          myQuotesLoading={myQuotesLoading}
          myQuotesError={myQuotesError}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onRefreshAdminServices={async () => {
            await loadAdminServices(jwtToken);
          }}
          onCreateService={handleCreateService}
          onUpdateService={handleUpdateService}
          onDeleteService={handleDeleteService}
          onRefreshAdminQuotes={async () => {
            await loadAdminQuotes(jwtToken);
          }}
          onUpdateQuoteStatus={handleUpdateQuoteStatus}
          onDeleteQuote={handleDeleteQuote}
          onRefreshMyQuotes={async () => {
            await loadMyQuotes(jwtToken);
          }}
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
          title="Tüm Yerel Verileri Varsayılana Sıfırla"
          description="Yaptığınız tüm içerik, slider ve proje düzenlemeleri silinerek fabrika ayarlarına dönülecektir. Canlı API üzerindeki hizmet paketleri ve teklif talepleri etkilenmez."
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

  // Public homepage — exact existing design, live API data for services & quotes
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
          apiServices={publicServices}
          servicesLoading={servicesLoading}
          servicesError={servicesError}
          onRetryServices={() => {
            void loadPublicServices();
          }}
          processSteps={cmsState.processSteps}
        />

        <ContactSection
          contact={cmsState.contact}
          form={cmsState.form}
          projects={cmsState.projects}
          apiServices={publicServices}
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
