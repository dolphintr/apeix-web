export interface AdminEntryStatus {
  matched: boolean;
  configured?: boolean;
  envControlled?: boolean;
}

export interface AdminSessionPayload {
  token: string;
  username: string;
  secretPath: string;
  envControlled: boolean;
  secretPathEnvControlled: boolean;
}

export interface AdminMePayload {
  username: string;
  secretPath: string;
  envControlled: boolean;
  secretPathEnvControlled: boolean;
}

/**
 * Extracts a potential secret admin slug from either the URL pathname
 * (e.g. /apeix-gizli-giris) or hash fragment (e.g. #apeix-gizli-giris).
 * Public section anchors like #projeler are ignored quickly.
 */
export function extractCandidateSlug(): string | null {
  if (typeof window === 'undefined') return null;

  const knownPublicHashes = new Set(['top', 'projeler', 'hizmetler', 'surec', 'teklif', '']);
  const hashClean = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (hashClean && !knownPublicHashes.has(hashClean) && /^[a-z0-9][a-z0-9-_]{3,63}$/.test(hashClean)) {
    return hashClean;
  }

  const pathClean = window.location.pathname.replace(/^\/+|\/+$/g, '').trim().toLowerCase();
  if (pathClean && /^[a-z0-9][a-z0-9-_]{3,63}$/.test(pathClean)) {
    return pathClean;
  }

  return null;
}

export async function checkAdminEntry(slug: string): Promise<AdminEntryStatus> {
  const res = await fetch(`/api/admin/entry?slug=${encodeURIComponent(slug)}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const ct = res.headers.get('content-type') || '';
  if (!res.ok || !ct.includes('application/json')) {
    return { matched: false };
  }
  return (await res.json()) as AdminEntryStatus;
}

export async function setupAdminAccount(payload: {
  slug: string;
  username: string;
  password: string;
  customSlug?: string;
}): Promise<AdminSessionPayload> {
  const res = await fetch('/api/admin/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as AdminSessionPayload & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Kurulum tamamlanamadı.');
  }
  return data;
}

export async function loginAdmin(payload: {
  slug: string;
  username: string;
  password: string;
}): Promise<AdminSessionPayload> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as AdminSessionPayload & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Giriş yapılamadı.');
  }
  return data;
}

export async function fetchAdminMe(token: string): Promise<AdminMePayload | null> {
  const res = await fetch('/api/admin/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return (await res.json()) as AdminMePayload;
}

export async function updateAdminCredentials(
  token: string,
  payload: {
    currentPassword: string;
    newUsername?: string;
    newPassword?: string;
    newSecretPath?: string;
  }
): Promise<AdminMePayload> {
  const res = await fetch('/api/admin/update-credentials', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = (await res.json()) as AdminMePayload & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Bilgiler güncellenemedi.');
  }
  return data;
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}
