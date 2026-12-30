import { useCallback, useEffect, useRef, useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { DemosShowcase } from './components/DemosShowcase';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ServicesProcess } from './components/ServicesProcess';
import { ConfirmDialog, ToastStack, type ToastMessage } from './components/Toast';
import { AdminLoginView } from './components/admin/AdminLoginView';
import { AdminPanel } from './components/admin/AdminPanel';
import { DemoModal } from './components/demos/DemoModal';
import { checkAdminEntry, extractCandidateSlug } from './services/adminAuth';
import {
  ApiError,
  clearStoredAuth,
  createAdminDemo,
  createAdminDemoCategory,
  createAdminService,
  createAdminWorkStep,
  deleteAdminDemo,
  deleteAdminDemoCategory,
  deleteAdminQuote,
  deleteAdminService,
  deleteAdminWorkStep,
  fetchAdminDemoCategories,
  fetchAdminDemos,
  fetchAdminQuotes,
  fetchAdminServices,
  fetchAdminWorkSteps,
  fetchMeWithApi,
  fetchMyQuotes,
  fetchPublicDemoCategories,
  fetchPublicDemos,
  fetchPublicServices,
  fetchPublicWorkSteps,
  getStoredAuthUser,
  getStoredJwtToken,
  saveStoredAuth,
  submitPublicQuote,
  updateAdminDemo,
  updateAdminDemoCategory,
  updateAdminQuoteStatus,
  updateAdminService,
  updateAdminWorkStep,
  type ApiAuthResult,
  type ApiDemo,
  type ApiDemoCategory,
  type ApiDemoCategoryPayload,
  type ApiDemoPayload,
  type ApiQuote,
  type ApiService,
  type ApiServicePayload,
  type ApiUser,
  type ApiWorkStep,
  type ApiWorkStepPayload,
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

  // Live API: Public Demos & Categories
  const [publicDemoCategories, setPublicDemoCategories] = useState<ApiDemoCategory[]>([]);
  const [publicDemos, setPublicDemos] = useState<ApiDemo[]>([]);
  const [demosLoading, setDemosLoading] = useState(true);
  const [demosError, setDemosError] = useState<string | null>(null);
  const [prefilledQuoteService, setPrefilledQuoteService] = useState<string | null>(null);

  // Live API: Public Work Steps
  const [publicWorkSteps, setPublicWorkSteps] = useState<ApiWorkStep[]>([]);

  // Live API: JWT Auth
  const [jwtToken, setJwtToken] = useState<string | null>(() => getStoredJwtToken());
  const [authUser, setAuthUser] = useState<ApiUser | null>(() => getStoredAuthUser());
  const [isAdmin, setIsAdmin] = useState(false);

  // Live API: Admin Panel Data
  const [adminServices, setAdminServices] = useState<ApiService[]>([]);
  const [adminServicesLoading, setAdminServicesLoading] = useState(false);
  const [adminServicesError, setAdminServicesError] = useState<string | null>(null);

  const [adminDemoCategories, setAdminDemoCategories] = useState<ApiDemoCategory[]>([]);
  const [adminDemoCategoriesLoading, setAdminDemoCategoriesLoading] = useState(false);
  const [adminDemoCategoriesError, setAdminDemoCategoriesError] = useState<string | null>(null);

  const [adminDemos, setAdminDemos] = useState<ApiDemo[]>([]);
  const [adminDemosLoading, setAdminDemosLoading] = useState(false);
  const [adminDemosError, setAdminDemosError] = useState<string | null>(null);

  const [adminWorkSteps, setAdminWorkSteps] = useState<ApiWorkStep[]>([]);
  const [adminWorkStepsLoading, setAdminWorkStepsLoading] = useState(false);
  const [adminWorkStepsError, setAdminWorkStepsError] = useState<string | null>(null);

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
      setAdminDemoCategories([]);
      setAdminDemos([]);
      setAdminWorkSteps([]);
      setAdminQuotes([]);
      setMyQuotes([]);
      setAdminServicesError(null);
      setAdminDemoCategoriesError(null);
      setAdminDemosError(null);
      setAdminWorkStepsError(null);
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

  // Fetch public Demolar & Demo Kategorileri from live API
  const loadPublicDemos = useCallback(async () => {
    setDemosLoading(true);
    setDemosError(null);
    try {
      const [categoriesRes, demosRes] = await Promise.allSettled([
        fetchPublicDemoCategories(),
        fetchPublicDemos(),
      ]);

      if (categoriesRes.status === 'fulfilled') {
        setPublicDemoCategories(categoriesRes.value);
      }

      if (demosRes.status === 'fulfilled') {
        setPublicDemos(demosRes.value);
      } else {
        const err = demosRes.reason;
        setDemosError(
          err instanceof Error ? err.message : 'Demolar sunucudan alınamadı.'
        );
      }
    } finally {
      setDemosLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPublicDemos();
  }, [loadPublicDemos]);

  // Fetch public Çalışma Adımları (silently falls back to CMS processSteps if 404/empty)
  const loadPublicWorkSteps = useCallback(async () => {
    try {
      const list = await fetchPublicWorkSteps();
      setPublicWorkSteps(list);
    } catch {
      // Keep graceful fallback to existing CMS steps
    }
  }, []);

  useEffect(() => {
    void loadPublicWorkSteps();
  }, [loadPublicWorkSteps]);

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

  const loadAdminDemoCategories = useCallback(
    async (token: string): Promise<'ok' | 'forbidden' | 'unauthorized' | 'error'> => {
      setAdminDemoCategoriesLoading(true);
      setAdminDemoCategoriesError(null);
      try {
        const list = await fetchAdminDemoCategories(token);
        setAdminDemoCategories(list);
        return 'ok';
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearPanelSession(true);
          return 'unauthorized';
        }
        if (err instanceof ApiError && err.status === 403) {
          return 'forbidden';
        }
        setAdminDemoCategoriesError(
          err instanceof Error ? err.message : 'Demo kategorileri yüklenemedi.'
        );
        return 'error';
      } finally {
        setAdminDemoCategoriesLoading(false);
      }
    },
    [clearPanelSession]
  );

  const loadAdminDemos = useCallback(
    async (token: string): Promise<'ok' | 'forbidden' | 'unauthorized' | 'error'> => {
      setAdminDemosLoading(true);
      setAdminDemosError(null);
      try {
        const list = await fetchAdminDemos(token);
        setAdminDemos(list);
        return 'ok';
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearPanelSession(true);
          return 'unauthorized';
        }
        if (err instanceof ApiError && err.status === 403) {
          return 'forbidden';
        }
        setAdminDemosError(
          err instanceof Error ? err.message : 'Demolar yüklenemedi.'
        );
        return 'error';
      } finally {
        setAdminDemosLoading(false);
      }
    },
    [clearPanelSession]
  );

  const loadAdminWorkSteps = useCallback(
    async (token: string): Promise<'ok' | 'forbidden' | 'unauthorized' | 'error'> => {
      setAdminWorkStepsLoading(true);
      setAdminWorkStepsError(null);
      try {
        const list = await fetchAdminWorkSteps(token);
        setAdminWorkSteps(list);
        return 'ok';
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearPanelSession(true);
          return 'unauthorized';
        }
        if (err instanceof ApiError && err.status === 403) {
          return 'forbidden';
        }
        setAdminWorkStepsError(
          err instanceof Error ? err.message : 'Çalışma adımları yüklenemedi.'
        );
        return 'error';
      } finally {
        setAdminWorkStepsLoading(false);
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

      const [srvStatus, catStatus, demoStatus, stepStatus, quoteStatus] = await Promise.all([
        loadAdminServices(jwtToken),
        loadAdminDemoCategories(jwtToken),
        loadAdminDemos(jwtToken),
        loadAdminWorkSteps(jwtToken),
        loadAdminQuotes(jwtToken),
      ]);

      if (cancelled) return;
      if (
        srvStatus === 'unauthorized' ||
        catStatus === 'unauthorized' ||
        demoStatus === 'unauthorized' ||
        stepStatus === 'unauthorized' ||
        quoteStatus === 'unauthorized'
      ) {
        return;
      }

      if (
        srvStatus === 'forbidden' ||
        catStatus === 'forbidden' ||
        demoStatus === 'forbidden' ||
        quoteStatus === 'forbidden'
      ) {
        setIsAdmin(false);
        setAdminServicesError(null);
        setAdminDemoCategoriesError(null);
        setAdminDemosError(null);
        setAdminWorkStepsError(null);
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
  }, [
    panelSlug,
    jwtToken,
    authUser,
    loadAdminServices,
    loadAdminDemoCategories,
    loadAdminDemos,
    loadAdminWorkSteps,
    loadAdminQuotes,
    loadMyQuotes,
  ]);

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

  const navigateToPanel = () => {
    window.history.pushState(null, '', '/panel');
    setPanelSlug('panel');
  };

  const showHeaderAdminButton = Boolean(
    jwtToken && authUser && !isExplicitCustomerRole(authUser.role)
  );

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

  // Admin Demo Category CRUD callbacks (Bearer JWT)
  const handleCreateDemoCategory = async (payload: ApiDemoCategoryPayload) => {
    if (!jwtToken) return;
    try {
      await createAdminDemoCategory(jwtToken, payload);
      await Promise.all([loadAdminDemoCategories(jwtToken), loadPublicDemos()]);
      pushToast('success', 'Yeni demo kategorisi eklendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Kategori eklenemedi.');
      }
      throw err;
    }
  };

  const handleUpdateDemoCategory = async (id: number, payload: ApiDemoCategoryPayload) => {
    if (!jwtToken) return;
    try {
      await updateAdminDemoCategory(jwtToken, id, payload);
      await Promise.all([
        loadAdminDemoCategories(jwtToken),
        loadAdminDemos(jwtToken),
        loadPublicDemos(),
      ]);
      pushToast('success', 'Demo kategorisi güncellendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Kategori güncellenemedi.');
      }
      throw err;
    }
  };

  const handleDeleteDemoCategory = async (id: number) => {
    if (!jwtToken) return;
    try {
      await deleteAdminDemoCategory(jwtToken, id);
      setAdminDemoCategories((prev) => prev.filter((c) => c.id !== id));
      await loadPublicDemos();
      pushToast('info', 'Demo kategorisi silindi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast(
          'error',
          err instanceof Error
            ? err.message
            : 'Bağlı demolar bulunduğu için bu kategori silinemedi.'
        );
      }
      throw err;
    }
  };

  // Admin Demo CRUD callbacks (Bearer JWT)
  const handleCreateDemo = async (payload: ApiDemoPayload) => {
    if (!jwtToken) return;
    try {
      await createAdminDemo(jwtToken, payload);
      await Promise.all([
        loadAdminDemos(jwtToken),
        loadAdminDemoCategories(jwtToken),
        loadPublicDemos(),
      ]);
      pushToast('success', 'Yeni demo proje eklendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Demo eklenemedi.');
      }
      throw err;
    }
  };

  const handleUpdateDemo = async (id: number, payload: ApiDemoPayload) => {
    if (!jwtToken) return;
    try {
      await updateAdminDemo(jwtToken, id, payload);
      await Promise.all([
        loadAdminDemos(jwtToken),
        loadAdminDemoCategories(jwtToken),
        loadPublicDemos(),
      ]);
      pushToast('success', 'Demo proje güncellendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Demo güncellenemedi.');
      }
      throw err;
    }
  };

  const handleDeleteDemo = async (id: number) => {
    if (!jwtToken) return;
    try {
      await deleteAdminDemo(jwtToken, id);
      setAdminDemos((prev) => prev.filter((d) => d.id !== id));
      await Promise.all([loadAdminDemoCategories(jwtToken), loadPublicDemos()]);
      pushToast('info', 'Demo proje silindi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Demo silinemedi.');
      }
      throw err;
    }
  };

  // Admin Work Steps CRUD callbacks (Bearer JWT)
  const handleCreateWorkStep = async (payload: ApiWorkStepPayload) => {
    if (!jwtToken) return;
    try {
      await createAdminWorkStep(jwtToken, payload);
      await Promise.all([loadAdminWorkSteps(jwtToken), loadPublicWorkSteps()]);
      pushToast('success', 'Yeni çalışma adımı eklendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Çalışma adımı eklenemedi.');
      }
      throw err;
    }
  };

  const handleUpdateWorkStep = async (id: number, payload: ApiWorkStepPayload) => {
    if (!jwtToken) return;
    try {
      await updateAdminWorkStep(jwtToken, id, payload);
      await Promise.all([loadAdminWorkSteps(jwtToken), loadPublicWorkSteps()]);
      pushToast('success', 'Çalışma adımı güncellendi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Çalışma adımı güncellenemedi.');
      }
      throw err;
    }
  };

  const handleDeleteWorkStep = async (id: number) => {
    if (!jwtToken) return;
    try {
      await deleteAdminWorkStep(jwtToken, id);
      setAdminWorkSteps((prev) => prev.filter((s) => s.id !== id));
      await loadPublicWorkSteps();
      pushToast('info', 'Çalışma adımı silindi.');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearPanelSession(true);
      } else {
        pushToast('error', err instanceof Error ? err.message : 'Çalışma adımı silinemedi.');
      }
      throw err;
    }
  };

  const handleRequestQuoteForDemo = useCallback((demoTitle: string) => {
    setPrefilledQuoteService(demoTitle);
    const el = document.getElementById('teklif');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.location.hash = '#teklif';
    }
  }, []);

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
          jwtToken={jwtToken}
          authUser={authUser}
          isAdmin={isAdmin}
          apiServices={adminServices}
          adminServicesLoading={adminServicesLoading}
          adminServicesError={adminServicesError}
          apiDemos={adminDemos}
          adminDemosLoading={adminDemosLoading}
          adminDemosError={adminDemosError}
          apiDemoCategories={adminDemoCategories}
          adminDemoCategoriesLoading={adminDemoCategoriesLoading}
          adminDemoCategoriesError={adminDemoCategoriesError}
          apiWorkSteps={adminWorkSteps}
          adminWorkStepsLoading={adminWorkStepsLoading}
          adminWorkStepsError={adminWorkStepsError}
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
          onRefreshAdminDemoCategories={async () => {
            await loadAdminDemoCategories(jwtToken);
          }}
          onCreateDemoCategory={handleCreateDemoCategory}
          onUpdateDemoCategory={handleUpdateDemoCategory}
          onDeleteDemoCategory={handleDeleteDemoCategory}
          onRefreshAdminDemos={async () => {
            await loadAdminDemos(jwtToken);
          }}
          onCreateDemo={handleCreateDemo}
          onUpdateDemo={handleUpdateDemo}
          onDeleteDemo={handleDeleteDemo}
          onRefreshAdminWorkSteps={async () => {
            await loadAdminWorkSteps(jwtToken);
          }}
          onCreateWorkStep={handleCreateWorkStep}
          onUpdateWorkStep={handleUpdateWorkStep}
          onDeleteWorkStep={handleDeleteWorkStep}
          onUnauthorized={() => clearPanelSession(true)}
          onAuthUpdated={(result: ApiAuthResult) => {
            setJwtToken(result.token);
            setAuthUser(result.user);
            saveStoredAuth(result.token, result.user);
            if (result.user.role) {
              setIsAdmin(!isExplicitCustomerRole(result.user.role));
            }
          }}
          onRefreshMe={async () => {
            try {
              const fresh = await fetchMeWithApi(jwtToken);
              const merged = { ...authUser, ...fresh, email: fresh.email || authUser.email };
              setAuthUser(merged);
              saveStoredAuth(jwtToken, merged);
              return merged;
            } catch (err) {
              if (err instanceof ApiError && err.status === 401) {
                clearPanelSession(true);
                return null;
              }
              throw err;
            }
          }}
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
        showAdminButton={showHeaderAdminButton}
        onOpenAdminPanel={navigateToPanel}
      />

      <main className="flex-1">
        <HeroSection
          hero={cmsState.hero}
          slides={cmsState.slides}
          intervalMs={cmsState.settings.sliderIntervalMs}
          onOpenDemo={handleOpenDemo}
        />

        <div id="projeler" className="scroll-mt-16">
          <DemosShowcase
            categories={publicDemoCategories}
            demos={publicDemos}
            loading={demosLoading}
            error={demosError}
            onRetry={() => {
              void loadPublicDemos();
            }}
            onRequestQuoteForDemo={handleRequestQuoteForDemo}
          />
        </div>

        <ServicesProcess
          headers={cmsState.sectionHeaders}
          apiServices={publicServices}
          servicesLoading={servicesLoading}
          servicesError={servicesError}
          onRetryServices={() => {
            void loadPublicServices();
          }}
          processSteps={cmsState.processSteps}
          apiWorkSteps={publicWorkSteps}
        />

        <ContactSection
          contact={cmsState.contact}
          form={cmsState.form}
          projects={cmsState.projects}
          apiServices={publicServices}
          prefilledService={prefilledQuoteService}
          onPrefilledConsumed={() => setPrefilledQuoteService(null)}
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
