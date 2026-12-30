import { DEFAULT_CMS_DATA } from '../data/defaultCmsData';
import type { CmsState, DemoType, QuoteRequest, QuoteStatus } from '../types/cms';

const STORAGE_KEY = 'apeix_cms_state_v1';
const THEME_KEY = 'apeix_theme';

/**
 * Clean data-access layer designed for instant localStorage persistence today
 * and effortless swap to a Node.js + MongoDB REST API later.
 */
export function cloneDefaults(): CmsState {
  return JSON.parse(JSON.stringify(DEFAULT_CMS_DATA)) as CmsState;
}

export function loadCmsState(): CmsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    return mergeWithDefaults(parsed);
  } catch {
    return cloneDefaults();
  }
}

export function saveCmsState(state: CmsState): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return { ok: true };
  } catch {
    return {
      ok: false,
      error:
        'Tarayıcı depolama alanı doldu. Lütfen yüklediğiniz görselleri küçültün veya harici URL kullanın.',
    };
  }
}

export function resetCmsState(): CmsState {
  const defaults = cloneDefaults();
  saveCmsState(defaults);
  return defaults;
}

export function exportCmsJson(state: CmsState): string {
  return JSON.stringify(state, null, 2);
}

export function importCmsJson(rawJson: string): { state?: CmsState; error?: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<CmsState>;
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'Geçersiz JSON formatı.' };
    }
    const merged = mergeWithDefaults(parsed);
    const saveRes = saveCmsState(merged);
    if (!saveRes.ok) {
      return { error: saveRes.error };
    }
    return { state: merged };
  } catch {
    return { error: 'JSON dosyası çözümlenemedi. Lütfen geçerli bir yedek dosyası seçin.' };
  }
}

function mergeWithDefaults(partial: Partial<CmsState>): CmsState {
  const def = cloneDefaults();
  return {
    version: partial.version ?? def.version,
    brand: {
      ...def.brand,
      ...(partial.brand ?? {}),
      navItems: Array.isArray(partial.brand?.navItems) ? partial.brand.navItems : def.brand.navItems,
    },
    hero: {
      ...def.hero,
      ...(partial.hero ?? {}),
      stats: Array.isArray(partial.hero?.stats) ? partial.hero.stats : def.hero.stats,
    },
    sectionHeaders: {
      ...def.sectionHeaders,
      ...(partial.sectionHeaders ?? {}),
    },
    slides: Array.isArray(partial.slides) ? partial.slides : def.slides,
    categories: Array.isArray(partial.categories) && partial.categories.length > 0
      ? partial.categories
      : def.categories,
    projects: Array.isArray(partial.projects) ? partial.projects : def.projects,
    services: Array.isArray(partial.services) ? partial.services : def.services,
    processSteps: Array.isArray(partial.processSteps) ? partial.processSteps : def.processSteps,
    contact: {
      ...def.contact,
      ...(partial.contact ?? {}),
    },
    form: {
      ...def.form,
      ...(partial.form ?? {}),
    },
    footer: {
      ...def.footer,
      ...(partial.footer ?? {}),
    },
    quotes: Array.isArray(partial.quotes) ? partial.quotes : def.quotes,
    analytics: {
      demoClicks:
        typeof partial.analytics?.demoClicks === 'number'
          ? partial.analytics.demoClicks
          : def.analytics.demoClicks,
      demoClicksByType: partial.analytics?.demoClicksByType ?? def.analytics.demoClicksByType,
    },
    settings: {
      ...def.settings,
      ...(partial.settings ?? {}),
    },
  };
}

export function getSavedThemePreference(): 'light' | 'dark' | null {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' || saved === 'light' ? saved : null;
  } catch {
    return null;
  }
}

export function loadTheme(): 'light' | 'dark' {
  const saved = getSavedThemePreference();
  if (saved) return saved;
  try {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // ignore matchMedia errors
  }
  return 'light';
}

export function applyThemeClass(theme: 'light' | 'dark'): void {
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
  applyThemeClass(theme);
}

export function createQuoteRecord(payload: {
  name: string;
  phone: string;
  projectType: string;
  notes: string;
}): QuoteRequest {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: payload.name.trim(),
    phone: payload.phone.trim(),
    projectType: payload.projectType.trim(),
    notes: payload.notes.trim(),
    status: 'Yeni' as QuoteStatus,
    createdAt: new Date().toISOString(),
  };
}

export function incrementDemoAnalytics(state: CmsState, demoType: DemoType): CmsState {
  if (demoType === 'none') return state;
  return {
    ...state,
    analytics: {
      demoClicks: state.analytics.demoClicks + 1,
      demoClicksByType: {
        ...state.analytics.demoClicksByType,
        [demoType]: (state.analytics.demoClicksByType[demoType] ?? 0) + 1,
      },
    },
  };
}
