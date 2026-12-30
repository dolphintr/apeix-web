export const API_BASE_URL = 'https://api.apeix.com.tr';

const DIRECT_ALLOWED_HOSTS = new Set([
  'apeix.com.tr',
  'www.apeix.com.tr',
  'localhost',
  '127.0.0.1',
]);

export function getApiBaseUrl(): string {
  if (typeof window === 'undefined') return API_BASE_URL;
  const host = window.location.hostname.toLowerCase();
  if (DIRECT_ALLOWED_HOSTS.has(host)) {
    return API_BASE_URL;
  }
  return '/apeix-proxy';
}

const JWT_STORAGE_KEY = 'apeix_jwt_token';
const USER_STORAGE_KEY = 'apeix_auth_user';

export interface ApiService {
  id: number;
  title: string;
  slug: string;
  description: string;
  price: string | number;
  features: string[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiServicePayload {
  title: string;
  slug: string;
  description: string;
  price: string | number;
  features: string[];
  isActive: boolean;
}

export interface ApiDemoCategory {
  id: number;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    demos: number;
  };
}

export interface ApiDemoCategoryPayload {
  name: string;
  slug: string;
  isActive: boolean;
}

export interface ApiDemo {
  id: number;
  title: string;
  slug: string;
  categoryId: number | null;
  category: ApiDemoCategory | null;
  description: string;
  imageUrl: string;
  demoUrl: string;
  features: string[];
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiDemoPayload {
  title: string;
  slug: string;
  categoryId: number;
  description: string;
  imageUrl: string;
  demoUrl: string;
  features: string[];
  isActive: boolean;
}

export interface ApiWorkStep {
  id: number;
  stepNumber: string;
  title: string;
  description: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiWorkStepPayload {
  stepNumber: string;
  title: string;
  description: string;
  order: number;
  isActive: boolean;
}

export interface ApiQuote {
  id: number | string;
  name: string;
  email: string;
  phone?: string;
  serviceType: string;
  message: string;
  status: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ApiUser {
  id?: number | string;
  name?: string;
  email: string;
  phone?: string;
  company?: string;
  role?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiUpdateProfilePayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface ApiAdminUpdateUserPayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  role: 'CUSTOMER' | 'ADMIN' | string;
  password?: string;
}

export interface ApiAuthResult {
  token: string;
  user: ApiUser;
}

export interface PublicQuotePayload {
  name: string;
  email: string;
  phone?: string;
  serviceType: string;
  message: string;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/* ── JWT & User Storage (localStorage) ── */

export function getStoredJwtToken(): string | null {
  try {
    return localStorage.getItem(JWT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredAuthUser(): ApiUser | null {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ApiUser;
  } catch {
    return null;
  }
}

export function saveStoredAuth(token: string, user: ApiUser): void {
  try {
    localStorage.setItem(JWT_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota / privacy mode errors gracefully
  }
}

export function clearStoredAuth(): void {
  try {
    localStorage.removeItem(JWT_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/* ── Internal Fetch Helper ── */

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const activeToken = token ?? null;
  if (activeToken) {
    headers.set('Authorization', `Bearer ${activeToken}`);
  }

  let res: Response;
  try {
    res = await fetch(`${getApiBaseUrl()}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
      0
    );
  }

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const body = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    const msg =
      (body && typeof body === 'object' && ('error' in body || 'message' in body)
        ? String((body as { error?: string; message?: string }).error || (body as { message?: string }).message)
        : null) || `İstek başarısız oldu (${res.status}).`;
    throw new ApiError(msg, res.status);
  }

  return body as T;
}

function unwrapArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.items)) return obj.items as T[];
    if (Array.isArray(obj.services)) return obj.services as T[];
    if (Array.isArray(obj.quotes)) return obj.quotes as T[];
    if (Array.isArray(obj.demos)) return obj.demos as T[];
    if (Array.isArray(obj.categories)) return obj.categories as T[];
    if (Array.isArray(obj.workSteps)) return obj.workSteps as T[];
    if (Array.isArray(obj.steps)) return obj.steps as T[];
    if (Array.isArray(obj.users)) return obj.users as T[];
  }
  return [];
}

export function resolveDemoImageUrl(imageUrl?: string | null): string {
  const raw = (imageUrl || '').trim();
  if (!raw) return '';
  if (raw.startsWith('/uploads/')) return `${API_BASE_URL}${raw}`;
  if (raw.startsWith('/')) return `${API_BASE_URL}${raw}`;
  if (/^https?:\/\//i.test(raw)) return raw;
  return '';
}

export function sanitizeExternalUrl(url?: string | null): string {
  const raw = (url || '').trim();
  if (!raw) return '';
  if (/^https?:\/\//i.test(raw)) return raw;
  return '';
}

function parseFeaturesList(rawFeatures: unknown): string[] {
  if (Array.isArray(rawFeatures)) {
    return rawFeatures.map((f) => String(f).trim()).filter(Boolean);
  }
  if (typeof rawFeatures === 'string') {
    try {
      const parsed = JSON.parse(rawFeatures);
      if (Array.isArray(parsed)) {
        return parsed.map((f) => String(f).trim()).filter(Boolean);
      }
    } catch {
      return rawFeatures
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return [];
}

function normalizeDemoCategory(raw: Record<string, unknown>): ApiDemoCategory {
  const rawCount =
    raw._count && typeof raw._count === 'object'
      ? (raw._count as Record<string, unknown>)
      : null;
  const demoCount =
    rawCount && rawCount.demos !== undefined && Number.isFinite(Number(rawCount.demos))
      ? Number(rawCount.demos)
      : undefined;

  return {
    id: Number(raw.id ?? 0),
    name: String(raw.name ?? ''),
    slug: String(raw.slug ?? ''),
    isActive: raw.isActive === undefined ? true : Boolean(raw.isActive),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
    ...(demoCount !== undefined ? { _count: { demos: demoCount } } : {}),
  };
}

function normalizeDemo(raw: Record<string, unknown>): ApiDemo {
  let category: ApiDemoCategory | null = null;
  if (raw.category && typeof raw.category === 'object') {
    category = normalizeDemoCategory(raw.category as Record<string, unknown>);
  } else if (typeof raw.category === 'string' && raw.category.trim()) {
    category = {
      id: Number(raw.categoryId ?? 0),
      name: raw.category.trim(),
      slug: slugifyTurkish(raw.category.trim()),
      isActive: true,
    };
  }

  const parsedCategoryId =
    raw.categoryId !== undefined && raw.categoryId !== null && raw.categoryId !== ''
      ? Number(raw.categoryId)
      : category && category.id > 0
      ? category.id
      : null;

  return {
    id: Number(raw.id ?? 0),
    title: String(raw.title ?? ''),
    slug: String(raw.slug ?? ''),
    categoryId: Number.isFinite(parsedCategoryId) ? parsedCategoryId : null,
    category,
    description: String(raw.description ?? ''),
    imageUrl: typeof raw.imageUrl === 'string' ? raw.imageUrl.trim() : '',
    demoUrl: typeof raw.demoUrl === 'string' ? raw.demoUrl.trim() : '',
    features: parseFeaturesList(raw.features),
    isActive: raw.isActive === undefined ? true : Boolean(raw.isActive),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

function normalizeService(raw: Record<string, unknown>): ApiService {
  const rawFeatures = raw.features;
  let features: string[] = [];
  if (Array.isArray(rawFeatures)) {
    features = rawFeatures.map((f) => String(f).trim()).filter(Boolean);
  } else if (typeof rawFeatures === 'string') {
    try {
      const parsed = JSON.parse(rawFeatures);
      if (Array.isArray(parsed)) {
        features = parsed.map((f) => String(f).trim()).filter(Boolean);
      }
    } catch {
      features = rawFeatures
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }

  return {
    id: Number(raw.id ?? 0),
    title: String(raw.title ?? ''),
    slug: String(raw.slug ?? ''),
    description: String(raw.description ?? ''),
    price: (raw.price as string | number) ?? '0',
    features,
    isActive: raw.isActive === undefined ? true : Boolean(raw.isActive),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

function normalizeQuote(raw: Record<string, unknown>): ApiQuote {
  return {
    id: (raw.id as number | string) ?? '',
    name: String(raw.name ?? ''),
    email: String(raw.email ?? ''),
    phone: typeof raw.phone === 'string' ? raw.phone : undefined,
    serviceType: String(raw.serviceType ?? raw.projectType ?? 'Genel Hizmet'),
    message: String(raw.message ?? raw.notes ?? ''),
    status: String(raw.status ?? 'Yeni'),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

export function formatServicePrice(price: string | number): string {
  const num = Number(String(price).replace(/[^\d.,-]/g, '').replace(',', '.'));
  if (!Number.isFinite(num) || num <= 0) return 'Teklif Alınız';
  return `${new Intl.NumberFormat('tr-TR', {
    maximumFractionDigits: 0,
  }).format(num)} TL`;
}

export function slugifyTurkish(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/* ── Public Endpoints ── */

export async function fetchPublicServices(): Promise<ApiService[]> {
  const res = await requestJson<unknown>('/api/services', { method: 'GET' });
  return unwrapArray<Record<string, unknown>>(res).map(normalizeService);
}

export async function submitPublicQuote(payload: PublicQuotePayload): Promise<ApiQuote | null> {
  const res = await requestJson<{ data?: Record<string, unknown> } & Record<string, unknown>>(
    '/api/quotes',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  if (res && typeof res === 'object') {
    const inner = res.data && typeof res.data === 'object' ? res.data : res;
    return normalizeQuote(inner as Record<string, unknown>);
  }
  return null;
}

/* ── Auth Endpoints ── */

function extractAuthResult(res: unknown, fallbackEmail: string): ApiAuthResult {
  const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const data =
    root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : root;

  const token =
    typeof data.token === 'string'
      ? data.token
      : typeof data.accessToken === 'string'
      ? data.accessToken
      : typeof root.token === 'string'
      ? root.token
      : '';

  if (!token) {
    throw new ApiError('Sunucudan geçerli bir oturum anahtarı (token) alınamadı.', 500);
  }

  const rawUser =
    data.user && typeof data.user === 'object'
      ? (data.user as Record<string, unknown>)
      : root.user && typeof root.user === 'object'
      ? (root.user as Record<string, unknown>)
      : data;

  const user = normalizeUser(rawUser, fallbackEmail);

  saveStoredAuth(token, user);
  return { token, user };
}

function normalizeUser(raw: Record<string, unknown>, fallbackEmail = ''): ApiUser {
  return {
    id: (raw.id as number | string) ?? undefined,
    name: typeof raw.name === 'string' ? raw.name : undefined,
    email: typeof raw.email === 'string' ? raw.email : fallbackEmail,
    phone: typeof raw.phone === 'string' ? raw.phone : undefined,
    company: typeof raw.company === 'string' ? raw.company : undefined,
    role: typeof raw.role === 'string' ? raw.role : undefined,
    isActive: raw.isActive === undefined ? undefined : Boolean(raw.isActive),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

export async function loginWithApi(email: string, password: string): Promise<ApiAuthResult> {
  const res = await requestJson<unknown>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password }),
  });
  return extractAuthResult(res, email.trim());
}

export async function registerWithApi(
  name: string,
  email: string,
  password: string
): Promise<ApiAuthResult> {
  const res = await requestJson<unknown>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
  });
  return extractAuthResult(res, email.trim());
}

export async function fetchMeWithApi(token: string): Promise<ApiUser> {
  const res = await requestJson<unknown>('/api/auth/me', { method: 'GET' }, token);
  const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const raw =
    root.user && typeof root.user === 'object'
      ? (root.user as Record<string, unknown>)
      : root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;

  return normalizeUser(raw);
}

export async function updateProfileWithApi(
  token: string,
  payload: ApiUpdateProfilePayload
): Promise<ApiAuthResult> {
  const bodyPayload: Record<string, string> = {
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: (payload.phone ?? '').trim(),
    company: (payload.company ?? '').trim(),
  };

  if (payload.currentPassword && payload.newPassword) {
    bodyPayload.currentPassword = payload.currentPassword;
    bodyPayload.newPassword = payload.newPassword;
  }

  const res = await requestJson<unknown>(
    '/api/auth/profile',
    {
      method: 'PUT',
      body: JSON.stringify(bodyPayload),
    },
    token
  );

  const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const data =
    root.data && typeof root.data === 'object' ? (root.data as Record<string, unknown>) : root;

  const nextToken =
    typeof data.token === 'string' && data.token
      ? data.token
      : typeof data.accessToken === 'string' && data.accessToken
      ? data.accessToken
      : typeof root.token === 'string' && root.token
      ? root.token
      : token;

  const rawUser =
    data.user && typeof data.user === 'object'
      ? (data.user as Record<string, unknown>)
      : root.user && typeof root.user === 'object'
      ? (root.user as Record<string, unknown>)
      : data;

  const user = normalizeUser(rawUser, payload.email.trim());
  const mergedUser: ApiUser = {
    ...user,
    name: user.name ?? payload.name.trim(),
    email: user.email || payload.email.trim(),
    phone: user.phone !== undefined ? user.phone : (payload.phone ?? '').trim(),
    company: user.company !== undefined ? user.company : (payload.company ?? '').trim(),
  };

  saveStoredAuth(nextToken, mergedUser);
  return { token: nextToken, user: mergedUser };
}

export async function fetchAdminUsers(token: string): Promise<ApiUser[]> {
  const res = await requestJson<unknown>('/api/admin/users', { method: 'GET' }, token);
  return unwrapArray<Record<string, unknown>>(res).map((raw) => normalizeUser(raw));
}

export async function updateAdminUser(
  token: string,
  id: number | string,
  payload: ApiAdminUpdateUserPayload
): Promise<ApiUser> {
  const bodyPayload: Record<string, string> = {
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: (payload.phone ?? '').trim(),
    company: (payload.company ?? '').trim(),
    role: payload.role,
  };

  if (payload.password && payload.password.trim().length > 0) {
    bodyPayload.password = payload.password;
  }

  const res = await requestJson<unknown>(
    `/api/admin/users/${encodeURIComponent(String(id))}`,
    {
      method: 'PUT',
      body: JSON.stringify(bodyPayload),
    },
    token
  );
  const root = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const raw =
    root.user && typeof root.user === 'object'
      ? (root.user as Record<string, unknown>)
      : root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;
  const user = normalizeUser(raw, payload.email.trim());
  return {
    ...user,
    id: user.id ?? id,
    name: user.name ?? payload.name.trim(),
    email: user.email || payload.email.trim(),
    phone: user.phone !== undefined ? user.phone : (payload.phone ?? '').trim(),
    company: user.company !== undefined ? user.company : (payload.company ?? '').trim(),
    role: user.role || payload.role,
  };
}

export async function deleteAdminUser(token: string, id: number | string): Promise<void> {
  await requestJson<unknown>(
    `/api/admin/users/${encodeURIComponent(String(id))}`,
    { method: 'DELETE' },
    token
  );
}

/* ── Customer Quotes (JWT Bearer) ── */

export async function fetchMyQuotes(token: string): Promise<ApiQuote[]> {
  const res = await requestJson<unknown>('/api/quotes/my', { method: 'GET' }, token);
  return unwrapArray<Record<string, unknown>>(res).map(normalizeQuote);
}

/* ── Admin Quotes (JWT Bearer) ── */

export async function fetchAdminQuotes(token: string): Promise<ApiQuote[]> {
  const res = await requestJson<unknown>('/api/admin/quotes', { method: 'GET' }, token);
  return unwrapArray<Record<string, unknown>>(res).map(normalizeQuote);
}

export async function updateAdminQuoteStatus(
  token: string,
  id: number | string,
  status: string
): Promise<ApiQuote | null> {
  const res = await requestJson<unknown>(
    `/api/admin/quotes/${encodeURIComponent(String(id))}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    },
    token
  );
  if (res && typeof res === 'object') {
    const obj = res as Record<string, unknown>;
    const inner = obj.data && typeof obj.data === 'object' ? obj.data : obj;
    return normalizeQuote(inner as Record<string, unknown>);
  }
  return null;
}

export async function deleteAdminQuote(token: string, id: number | string): Promise<void> {
  await requestJson<unknown>(
    `/api/admin/quotes/${encodeURIComponent(String(id))}`,
    { method: 'DELETE' },
    token
  );
}

/* ── Admin Services / Packages (JWT Bearer) ── */

export async function fetchAdminServices(token: string): Promise<ApiService[]> {
  const res = await requestJson<unknown>('/api/admin/services', { method: 'GET' }, token);
  return unwrapArray<Record<string, unknown>>(res).map(normalizeService);
}

export async function createAdminService(
  token: string,
  payload: ApiServicePayload
): Promise<ApiService> {
  const res = await requestJson<unknown>(
    '/api/admin/services',
    {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        price: Number(payload.price) || 0,
      }),
    },
    token
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeService(inner);
}

export async function updateAdminService(
  token: string,
  id: number,
  payload: ApiServicePayload
): Promise<ApiService> {
  const res = await requestJson<unknown>(
    `/api/admin/services/${encodeURIComponent(String(id))}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        ...payload,
        price: Number(payload.price) || 0,
      }),
    },
    token
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeService(inner);
}

export async function deleteAdminService(token: string, id: number): Promise<void> {
  await requestJson<unknown>(
    `/api/admin/services/${encodeURIComponent(String(id))}`,
    { method: 'DELETE' },
    token
  );
}

/* ── Public Demo Categories & Demos Endpoints ── */

export async function fetchPublicDemoCategories(): Promise<ApiDemoCategory[]> {
  const res = await requestJson<unknown>('/api/demo-categories', { method: 'GET' });
  return unwrapArray<Record<string, unknown>>(res).map(normalizeDemoCategory);
}

export async function fetchPublicDemos(categorySlug?: string): Promise<ApiDemo[]> {
  const query =
    categorySlug && categorySlug !== 'all'
      ? `?category=${encodeURIComponent(categorySlug)}`
      : '';
  const res = await requestJson<unknown>(`/api/demos${query}`, { method: 'GET' });
  return unwrapArray<Record<string, unknown>>(res).map(normalizeDemo);
}

export async function fetchPublicDemoBySlug(slug: string): Promise<ApiDemo> {
  const res = await requestJson<unknown>(
    `/api/demos/${encodeURIComponent(slug)}`,
    { method: 'GET' }
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeDemo(inner);
}

/* ── Admin Demo Categories Endpoints (JWT Bearer) ── */

export async function fetchAdminDemoCategories(token: string): Promise<ApiDemoCategory[]> {
  const res = await requestJson<unknown>('/api/admin/demo-categories', { method: 'GET' }, token);
  return unwrapArray<Record<string, unknown>>(res).map(normalizeDemoCategory);
}

export async function createAdminDemoCategory(
  token: string,
  payload: ApiDemoCategoryPayload
): Promise<ApiDemoCategory> {
  const res = await requestJson<unknown>(
    '/api/admin/demo-categories',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    token
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeDemoCategory(inner);
}

export async function updateAdminDemoCategory(
  token: string,
  id: number,
  payload: ApiDemoCategoryPayload
): Promise<ApiDemoCategory> {
  const res = await requestJson<unknown>(
    `/api/admin/demo-categories/${encodeURIComponent(String(id))}`,
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    token
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeDemoCategory(inner);
}

export async function deleteAdminDemoCategory(token: string, id: number): Promise<void> {
  await requestJson<unknown>(
    `/api/admin/demo-categories/${encodeURIComponent(String(id))}`,
    { method: 'DELETE' },
    token
  );
}

/* ── Admin Demos Endpoints (JWT Bearer) ── */

export async function fetchAdminDemos(token: string): Promise<ApiDemo[]> {
  const res = await requestJson<unknown>('/api/admin/demos', { method: 'GET' }, token);
  return unwrapArray<Record<string, unknown>>(res).map(normalizeDemo);
}

export async function uploadAdminDemoImage(
  token: string,
  file: File
): Promise<{ imageUrl: string }> {
  const formData = new FormData();
  formData.append('image', file);

  const headers = new Headers();
  headers.set('Accept', 'application/json');
  headers.set('Authorization', `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${getApiBaseUrl()}/api/admin/demos/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });
  } catch {
    throw new ApiError(
      'Görsel yüklenirken sunucuya bağlanılamadı. Lütfen tekrar deneyin.',
      0
    );
  }

  const contentType = res.headers.get('content-type') || '';
  const body = contentType.includes('application/json')
    ? await res.json().catch(() => null)
    : null;

  if (!res.ok) {
    const msg =
      (body && typeof body === 'object' && ('error' in body || 'message' in body)
        ? String((body as { error?: string; message?: string }).error || (body as { message?: string }).message)
        : null) || `Görsel yüklenemedi (${res.status}).`;
    throw new ApiError(msg, res.status);
  }

  const root = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const data =
    root.data && typeof root.data === 'object'
      ? (root.data as Record<string, unknown>)
      : root;
  const imageUrl = typeof data.imageUrl === 'string' ? data.imageUrl.trim() : '';

  if (!imageUrl) {
    throw new ApiError('Sunucudan görsel adresi (imageUrl) alınamadı.', 500);
  }

  return { imageUrl };
}

export async function createAdminDemo(
  token: string,
  payload: ApiDemoPayload
): Promise<ApiDemo> {
  const res = await requestJson<unknown>(
    '/api/admin/demos',
    {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        categoryId: Number(payload.categoryId),
      }),
    },
    token
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeDemo(inner);
}

export async function updateAdminDemo(
  token: string,
  id: number,
  payload: ApiDemoPayload
): Promise<ApiDemo> {
  const res = await requestJson<unknown>(
    `/api/admin/demos/${encodeURIComponent(String(id))}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        ...payload,
        categoryId: Number(payload.categoryId),
      }),
    },
    token
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeDemo(inner);
}

export async function deleteAdminDemo(token: string, id: number): Promise<void> {
  await requestJson<unknown>(
    `/api/admin/demos/${encodeURIComponent(String(id))}`,
    { method: 'DELETE' },
    token
  );
}

/* ── Work Steps Endpoints (Public & Admin JWT Bearer) ── */

function normalizeWorkStep(raw: Record<string, unknown>, index: number): ApiWorkStep {
  const rawOrder = raw.order ?? raw.sortOrder ?? raw.stepOrder;
  const rawNum = raw.stepNumber ?? raw.number;
  const parsedOrder =
    rawOrder !== undefined && rawOrder !== null && Number.isFinite(Number(rawOrder))
      ? Number(rawOrder)
      : rawNum !== undefined && Number.isFinite(Number(String(rawNum).replace(/\D/g, '')))
      ? Number(String(rawNum).replace(/\D/g, ''))
      : index + 1;

  const stepNumber =
    typeof rawNum === 'string' && rawNum.trim()
      ? rawNum.trim().padStart(2, '0')
      : typeof rawNum === 'number' && Number.isFinite(rawNum)
      ? String(rawNum).padStart(2, '0')
      : String(parsedOrder).padStart(2, '0');

  return {
    id: Number(raw.id ?? index + 1),
    stepNumber,
    title: String(raw.title ?? ''),
    description: String(raw.description ?? ''),
    order: parsedOrder,
    isActive: raw.isActive === undefined ? true : Boolean(raw.isActive),
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : undefined,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
  };
}

function sortWorkSteps(list: ApiWorkStep[]): ApiWorkStep[] {
  return [...list].sort((a, b) => a.order - b.order || a.stepNumber.localeCompare(b.stepNumber, 'tr'));
}

export async function fetchPublicWorkSteps(): Promise<ApiWorkStep[]> {
  const res = await requestJson<unknown>('/api/work-steps', { method: 'GET' });
  return sortWorkSteps(unwrapArray<Record<string, unknown>>(res).map(normalizeWorkStep));
}

export async function fetchAdminWorkSteps(token: string): Promise<ApiWorkStep[]> {
  const res = await requestJson<unknown>('/api/admin/work-steps', { method: 'GET' }, token);
  return sortWorkSteps(unwrapArray<Record<string, unknown>>(res).map(normalizeWorkStep));
}

export async function createAdminWorkStep(
  token: string,
  payload: ApiWorkStepPayload
): Promise<ApiWorkStep> {
  const res = await requestJson<unknown>(
    '/api/admin/work-steps',
    {
      method: 'POST',
      body: JSON.stringify({
        stepNumber: payload.stepNumber.trim(),
        title: payload.title.trim(),
        description: payload.description.trim(),
        order: Number(payload.order) || 1,
        isActive: payload.isActive,
      }),
    },
    token
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeWorkStep(inner, 0);
}

export async function updateAdminWorkStep(
  token: string,
  id: number,
  payload: ApiWorkStepPayload
): Promise<ApiWorkStep> {
  const res = await requestJson<unknown>(
    `/api/admin/work-steps/${encodeURIComponent(String(id))}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        stepNumber: payload.stepNumber.trim(),
        title: payload.title.trim(),
        description: payload.description.trim(),
        order: Number(payload.order) || 1,
        isActive: payload.isActive,
      }),
    },
    token
  );
  const obj = (res && typeof res === 'object' ? res : {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<string, unknown>;
  return normalizeWorkStep(inner, 0);
}

export async function deleteAdminWorkStep(token: string, id: number): Promise<void> {
  await requestJson<unknown>(
    `/api/admin/work-steps/${encodeURIComponent(String(id))}`,
    { method: 'DELETE' },
    token
  );
}
