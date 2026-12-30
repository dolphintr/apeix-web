import crypto from 'node:crypto';
import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');
const DEFAULT_SECRET_SLUG = 'apeix-gizli-giris';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 saat
const MAX_LOGIN_ATTEMPTS = 8;
const RATE_WINDOW_MS = 5 * 60 * 1000; // 5 dakika

interface StoredAuthRecord {
  username: string;
  passwordSalt: string;
  passwordHash: string;
  secretPath: string;
  updatedAt: string;
}

interface SessionRecord {
  username: string;
  expiresAt: number;
}

interface RateBucket {
  count: number;
  resetAt: number;
}

const sessions = new Map<string, SessionRecord>();
const loginAttempts = new Map<string, RateBucket>();

function normalizeSlug(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase().replace(/^\/+|\/+$/g, '').replace(/^#\/?/, '');
  if (!/^[a-z0-9][a-z0-9-_]{3,63}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash };
}

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // sabit zamanlı benzeri karşılaştırma için sahte kontrol
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, 'hex');
    const bufB = Buffer.from(b, 'hex');
    if (bufA.length === 0 || bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function readStoredAuth(): StoredAuthRecord | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAuthRecord>;
    if (
      typeof parsed.username === 'string' &&
      typeof parsed.passwordSalt === 'string' &&
      typeof parsed.passwordHash === 'string'
    ) {
      return {
        username: parsed.username,
        passwordSalt: parsed.passwordSalt,
        passwordHash: parsed.passwordHash,
        secretPath: normalizeSlug(parsed.secretPath) || DEFAULT_SECRET_SLUG,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredAuth(record: StoredAuthRecord): void {
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  const tempPath = `${AUTH_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(record, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tempPath, AUTH_FILE);
}

function getEnvCredentials(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME || '').trim();
  const password = process.env.ADMIN_PASSWORD || '';
  if (username && password) {
    return { username, password };
  }
  return null;
}

function getActiveSecretSlug(): string {
  const envSlug = normalizeSlug(process.env.ADMIN_SECRET_PATH);
  if (envSlug) return envSlug;
  const stored = readStoredAuth();
  return stored?.secretPath || DEFAULT_SECRET_SLUG;
}

function isSecretPathEnvControlled(): boolean {
  return Boolean(normalizeSlug(process.env.ADMIN_SECRET_PATH));
}

function isAuthConfigured(): boolean {
  return Boolean(getEnvCredentials() || readStoredAuth());
}

function isSlugMatch(candidate: unknown): boolean {
  const normalized = normalizeSlug(candidate);
  if (!normalized) return false;
  return safeEqualText(normalized, getActiveSecretSlug());
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = loginAttempts.get(ip);
  if (!bucket || now > bucket.resetAt) return false;
  return bucket.count >= MAX_LOGIN_ATTEMPTS;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const bucket = loginAttempts.get(ip);
  if (!bucket || now > bucket.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    bucket.count += 1;
  }
}

function clearAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function issueSession(username: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    username,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

function readBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function requireSession(req: Request, res: Response): { token: string; session: SessionRecord } | null {
  const token = readBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Oturum açmanız gerekiyor.' });
    return null;
  }
  const session = sessions.get(token);
  if (!session || Date.now() > session.expiresAt) {
    if (session) sessions.delete(token);
    res.status(401).json({ error: 'Oturum süreniz doldu. Lütfen tekrar giriş yapın.' });
    return null;
  }
  return { token, session };
}

function verifyPasswordAgainstActive(password: string): { ok: boolean; username: string | null } {
  const envCreds = getEnvCredentials();
  if (envCreds) {
    const ok = safeEqualText(password, envCreds.password);
    return { ok, username: ok ? envCreds.username : null };
  }
  const stored = readStoredAuth();
  if (!stored) return { ok: false, username: null };
  const computed = hashPassword(password, stored.passwordSalt);
  const ok = safeEqualHex(computed.hash, stored.passwordHash);
  return { ok, username: ok ? stored.username : null };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Same-origin proxy for live https://api.apeix.com.tr (mounted before express.json so multipart uploads stream intact)
  const UPSTREAM_HOST = 'api.apeix.com.tr';
  const UPSTREAM_ORIGIN = `https://${UPSTREAM_HOST}`;
  const ALLOWED_PROXY_METHODS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);

  app.use('/apeix-proxy', (req: Request, res: Response) => {
    const method = (req.method || 'GET').toUpperCase();
    if (!ALLOWED_PROXY_METHODS.has(method)) {
      return res.status(405).json({ error: 'Desteklenmeyen HTTP metodu.' });
    }
    if (method === 'OPTIONS') {
      return res.status(204).end();
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(req.url || '/', UPSTREAM_ORIGIN);
    } catch {
      return res.status(400).json({ error: 'Geçersiz istek yolu.' });
    }

    if (
      parsedUrl.origin !== UPSTREAM_ORIGIN ||
      parsedUrl.pathname.includes('..') ||
      !(parsedUrl.pathname.startsWith('/api/') || parsedUrl.pathname.startsWith('/uploads/'))
    ) {
      return res.status(403).json({ error: 'Bu yol üzerinden proxy erişimine izin verilmiyor.' });
    }

    const forwardHeaders: Record<string, string> = {
      host: UPSTREAM_HOST,
      origin: 'https://apeix.com.tr',
      'accept-encoding': 'identity',
    };
    const safeReqHeaders = ['accept', 'authorization', 'content-type', 'content-length'] as const;
    for (const h of safeReqHeaders) {
      const val = req.headers[h];
      if (typeof val === 'string' && val.length > 0) {
        forwardHeaders[h] = val;
      }
    }

    const proxyReq = https.request(
      {
        hostname: UPSTREAM_HOST,
        port: 443,
        path: `${parsedUrl.pathname}${parsedUrl.search}`,
        method,
        headers: forwardHeaders,
        timeout: 30_000,
      },
      (proxyRes) => {
        const status = proxyRes.statusCode || 502;
        res.status(status);
        const safeResHeaders = ['content-type', 'content-length', 'cache-control', 'etag', 'last-modified'] as const;
        for (const h of safeResHeaders) {
          const val = proxyRes.headers[h];
          if (val !== undefined) {
            res.setHeader(h, val);
          }
        }
        proxyRes.pipe(res);
      }
    );

    proxyReq.on('timeout', () => {
      proxyReq.destroy();
      if (!res.headersSent) {
        res.status(504).json({ error: 'Canlı API sunucusu zaman aşımına uğradı.' });
      }
    });

    proxyReq.on('error', () => {
      if (!res.headersSent) {
        res.status(502).json({ error: 'Canlı API sunucusuna şu anda ulaşılamıyor.' });
      }
    });

    req.on('aborted', () => {
      proxyReq.destroy();
    });

    if (method === 'GET' || method === 'HEAD') {
      proxyReq.end();
    } else {
      req.pipe(proxyReq);
    }
  });

  app.use(express.json({ limit: '1mb' }));

  // Periodically prune expired sessions and rate buckets
  setInterval(() => {
    const now = Date.now();
    for (const [token, s] of sessions.entries()) {
      if (now > s.expiresAt) sessions.delete(token);
    }
    for (const [ip, b] of loginAttempts.entries()) {
      if (now > b.resetAt) loginAttempts.delete(ip);
    }
  }, 10 * 60 * 1000).unref();

  // Check whether the visited secret slug matches the configured admin entry
  app.get('/api/admin/entry', (req, res) => {
    const slug = req.query.slug;
    if (!isSlugMatch(slug)) {
      return res.json({ matched: false });
    }
    return res.json({
      matched: true,
      configured: isAuthConfigured(),
      envControlled: Boolean(getEnvCredentials()),
    });
  });

  // One-time first-run admin credential claim (locked once configured)
  app.post('/api/admin/setup', (req, res) => {
    const { slug, username, password, customSlug } = req.body ?? {};
    if (!isSlugMatch(slug)) {
      return res.status(404).json({ error: 'Geçersiz erişim bağlantısı.' });
    }
    if (isAuthConfigured()) {
      return res.status(409).json({
        error: 'Yönetici hesabı zaten oluşturulmuş. Lütfen oturum açın.',
      });
    }

    const cleanUsername = typeof username === 'string' ? username.trim() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (cleanUsername.length < 3 || cleanUsername.length > 100) {
      return res.status(400).json({ error: 'Kullanıcı adı veya e-posta en az 3 karakter olmalıdır.' });
    }
    if (cleanPassword.length < 8) {
      return res.status(400).json({ error: 'Şifre en az 8 karakter olmalıdır.' });
    }

    let nextSlug = getActiveSecretSlug();
    if (typeof customSlug === 'string' && customSlug.trim().length > 0) {
      const normalized = normalizeSlug(customSlug);
      if (!normalized) {
        return res.status(400).json({
          error: 'Gizli bağlantı sadece küçük harf, rakam ve tire (-) içerebilir (4-64 karakter).',
        });
      }
      if (!isSecretPathEnvControlled()) {
        nextSlug = normalized;
      }
    }

    const { salt, hash } = hashPassword(cleanPassword);
    writeStoredAuth({
      username: cleanUsername,
      passwordSalt: salt,
      passwordHash: hash,
      secretPath: nextSlug,
      updatedAt: new Date().toISOString(),
    });

    const token = issueSession(cleanUsername);
    return res.status(201).json({
      token,
      username: cleanUsername,
      secretPath: getActiveSecretSlug(),
      envControlled: false,
      secretPathEnvControlled: isSecretPathEnvControlled(),
    });
  });

  // Credential sign-in
  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      return res.status(429).json({
        error: 'Çok fazla başarısız deneme yapıldı. Lütfen 5 dakika sonra tekrar deneyin.',
      });
    }

    const { slug, username, password } = req.body ?? {};
    if (!isSlugMatch(slug)) {
      return res.status(404).json({ error: 'Geçersiz erişim bağlantısı.' });
    }
    if (!isAuthConfigured()) {
      return res.status(400).json({
        error: 'Yönetici hesabı henüz kurulmamış. Lütfen ilk kurulum formunu tamamlayın.',
      });
    }

    const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!cleanUsername || !cleanPassword) {
      return res.status(400).json({ error: 'Lütfen kullanıcı adı/e-posta ve şifre girin.' });
    }

    const envCreds = getEnvCredentials();
    if (envCreds) {
      const userOk = safeEqualText(cleanUsername, envCreds.username.toLowerCase());
      const passOk = safeEqualText(cleanPassword, envCreds.password);
      if (!userOk || !passOk) {
        recordFailedAttempt(ip);
        return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
      }
      clearAttempts(ip);
      const token = issueSession(envCreds.username);
      return res.json({
        token,
        username: envCreds.username,
        secretPath: getActiveSecretSlug(),
        envControlled: true,
        secretPathEnvControlled: isSecretPathEnvControlled(),
      });
    }

    const stored = readStoredAuth();
    if (!stored) {
      return res.status(400).json({ error: 'Yönetici hesabı bulunamadı.' });
    }

    const userOk = safeEqualText(cleanUsername, stored.username.toLowerCase());
    const computed = hashPassword(cleanPassword, stored.passwordSalt);
    const passOk = safeEqualHex(computed.hash, stored.passwordHash);

    if (!userOk || !passOk) {
      recordFailedAttempt(ip);
      return res.status(401).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
    }

    clearAttempts(ip);
    const token = issueSession(stored.username);
    return res.json({
      token,
      username: stored.username,
      secretPath: getActiveSecretSlug(),
      envControlled: false,
      secretPathEnvControlled: isSecretPathEnvControlled(),
    });
  });

  // Verify active Bearer session
  app.get('/api/admin/me', (req, res) => {
    const auth = requireSession(req, res);
    if (!auth) return;
    return res.json({
      username: auth.session.username,
      secretPath: getActiveSecretSlug(),
      envControlled: Boolean(getEnvCredentials()),
      secretPathEnvControlled: isSecretPathEnvControlled(),
    });
  });

  // Update admin credentials and/or secret path slug
  app.post('/api/admin/update-credentials', (req, res) => {
    const auth = requireSession(req, res);
    if (!auth) return;

    const { currentPassword, newUsername, newPassword, newSecretPath } = req.body ?? {};
    const envControlled = Boolean(getEnvCredentials());
    const secretPathEnv = isSecretPathEnvControlled();

    if (typeof currentPassword !== 'string' || !currentPassword) {
      return res.status(400).json({ error: 'Değişiklik yapmak için mevcut şifrenizi girin.' });
    }

    const check = verifyPasswordAgainstActive(currentPassword);
    if (!check.ok) {
      return res.status(401).json({ error: 'Mevcut şifreniz hatalı.' });
    }

    const stored = readStoredAuth();
    let updatedUsername = stored?.username || auth.session.username;
    let updatedSalt = stored?.passwordSalt || '';
    let updatedHash = stored?.passwordHash || '';
    let updatedSecretPath = stored?.secretPath || getActiveSecretSlug();

    if (typeof newSecretPath === 'string' && newSecretPath.trim().length > 0) {
      if (secretPathEnv) {
        return res.status(400).json({
          error: 'Gizli bağlantı ortam değişkeni (ADMIN_SECRET_PATH) ile kilitli.',
        });
      }
      const normalized = normalizeSlug(newSecretPath);
      if (!normalized) {
        return res.status(400).json({
          error: 'Gizli bağlantı sadece küçük harf, rakam ve tire (-) içerebilir (4-64 karakter).',
        });
      }
      updatedSecretPath = normalized;
    }

    const wantsCredChange =
      (typeof newUsername === 'string' && newUsername.trim().length > 0) ||
      (typeof newPassword === 'string' && newPassword.length > 0);

    if (wantsCredChange) {
      if (envControlled) {
        return res.status(400).json({
          error: 'Oturum bilgileri ortam değişkenleri (ADMIN_USERNAME / ADMIN_PASSWORD) ile yönetiliyor.',
        });
      }
      if (typeof newUsername === 'string' && newUsername.trim().length > 0) {
        if (newUsername.trim().length < 3 || newUsername.trim().length > 100) {
          return res.status(400).json({ error: 'Kullanıcı adı veya e-posta en az 3 karakter olmalıdır.' });
        }
        updatedUsername = newUsername.trim();
      }
      if (typeof newPassword === 'string' && newPassword.length > 0) {
        if (newPassword.length < 8) {
          return res.status(400).json({ error: 'Yeni şifre en az 8 karakter olmalıdır.' });
        }
        const hashed = hashPassword(newPassword);
        updatedSalt = hashed.salt;
        updatedHash = hashed.hash;
      }
    }

    if (!envControlled && updatedSalt && updatedHash) {
      writeStoredAuth({
        username: updatedUsername,
        passwordSalt: updatedSalt,
        passwordHash: updatedHash,
        secretPath: updatedSecretPath,
        updatedAt: new Date().toISOString(),
      });
    } else if (envControlled && !secretPathEnv) {
      // Allow secret path persistence separately if env credentials are used
      const dummy = stored || {
        username: auth.session.username,
        passwordSalt: '',
        passwordHash: '',
        secretPath: updatedSecretPath,
        updatedAt: new Date().toISOString(),
      };
      writeStoredAuth({
        ...dummy,
        secretPath: updatedSecretPath,
        updatedAt: new Date().toISOString(),
      });
    }

    sessions.set(auth.token, {
      username: updatedUsername,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    return res.json({
      username: updatedUsername,
      secretPath: getActiveSecretSlug(),
      envControlled,
      secretPathEnvControlled: secretPathEnv,
    });
  });

  // Sign out and revoke token
  app.post('/api/admin/logout', (req, res) => {
    const token = readBearerToken(req);
    if (token) sessions.delete(token);
    return res.json({ ok: true });
  });

  // Ensure unknown API routes return JSON 404 instead of index.html
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API uç noktası bulunamadı.' });
  });

  // Mount Vite in dev or serve static dist in production
  const distDir = path.resolve(process.cwd(), 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(distIndex)) {
        res.sendFile(distIndex);
      } else {
        res.status(500).send('Derlenmiş frontend (dist/index.html) bulunamadı. Önce npm run build çalıştırın.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const secretSource = isSecretPathEnvControlled()
      ? 'env (ADMIN_SECRET_PATH)'
      : readStoredAuth()
      ? 'kaydedilmiş özel link'
      : 'varsayılan (apeix-gizli-giris)';
    const authSource = getEnvCredentials()
      ? 'env (ADMIN_USERNAME/ADMIN_PASSWORD)'
      : readStoredAuth()
      ? 'kaydedilmiş yönetici hesabı'
      : 'ilk kurulum bekleniyor';
    console.log(
      `Apeix sunucusu http://0.0.0.0:${PORT} adresinde çalışıyor (${isProd ? 'production' : 'development'}).`
    );
    console.log(`Yönetim link kaynağı: ${secretSource} | Kimlik doğrulama: ${authSource}`);
  });
}

startServer().catch((err) => {
  console.error('Sunucu başlatılamadı:', err);
  process.exit(1);
});
