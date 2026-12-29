import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import {
  loginAdmin,
  setupAdminAccount,
  type AdminSessionPayload,
} from '../../services/adminAuth';

interface AdminLoginViewProps {
  brandName: string;
  brandTld: string;
  slug: string;
  configured: boolean;
  envControlled?: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAuthenticated: (session: AdminSessionPayload) => void;
  onBackToSite: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  brandName,
  brandTld,
  slug,
  configured,
  envControlled = false,
  theme,
  onToggleTheme,
  onAuthenticated,
  onBackToSite,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [customSlug, setCustomSlug] = useState(slug);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const triggerError = (msg: string) => {
    setError(msg);
    setShake(true);
    window.setTimeout(() => setShake(false), 360);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUser = username.trim();
    if (!cleanUser) {
      triggerError('Lütfen kullanıcı adı veya e-posta adresinizi girin.');
      return;
    }
    if (!password) {
      triggerError('Lütfen şifrenizi girin.');
      return;
    }

    if (!configured) {
      if (cleanUser.length < 3) {
        triggerError('Kullanıcı adı veya e-posta en az 3 karakter olmalıdır.');
        return;
      }
      if (password.length < 8) {
        triggerError('Güvenli bir oturum için şifre en az 8 karakter olmalıdır.');
        return;
      }
      if (password !== confirmPassword) {
        triggerError('Girdiğiniz şifreler birbiriyle eşleşmiyor.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const session = configured
        ? await loginAdmin({ slug, username: cleanUser, password })
        : await setupAdminAccount({
            slug,
            username: cleanUser,
            password,
            customSlug: customSlug.trim() || undefined,
          });
      onAuthenticated(session);
    } catch (err) {
      triggerError(
        err instanceof Error ? err.message : 'Oturum açılamadı. Lütfen tekrar deneyin.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Minimal Top Bar */}
      <header className="h-16 px-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ana Sayfaya Dön</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Aydınlık moda geç' : 'Karanlık moda geç'}
          className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </header>

      {/* Centered Credential Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div
          className={`w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm ${
            shake ? 'animate-shake' : 'animate-fade-in'
          }`}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              <span>{brandName}</span>
              <span className="text-orange-500">{brandTld}</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center">
              {configured ? <Lock className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
          </div>

          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {configured ? 'Yönetici Girişi' : 'İlk Yönetici Kurulumu'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {configured
              ? 'Devam etmek için kullanıcı adı/e-posta ve şifre bilgilerinizi girin.'
              : 'Bu özel bağlantı için henüz yönetici hesabı tanımlanmamış. Kendi giriş bilgilerinizi ve dilerseniz yeni gizli linkinizi oluşturun.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Kullanıcı Adı veya E-posta
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Kullanıcı adı veya e-posta"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Şifre
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={configured ? 'current-password' : 'new-password'}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={configured ? '••••••••' : 'En az 8 karakter'}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {configured && envControlled && (
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Giriş bilgileri <span className="font-semibold">Settings → Secrets</span> (<code className="font-mono">ADMIN_USERNAME</code> / <code className="font-mono">ADMIN_PASSWORD</code>) ile eşleşmeli ve şifre büyük/küçük harfe duyarlıdır.
                </p>
              )}
            </div>

            {!configured && (
              <>
                <div>
                  <label
                    htmlFor="admin-password-confirm"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Şifre Tekrar
                  </label>
                  <input
                    id="admin-password-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Şifreyi tekrar yazın"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-custom-slug"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Özel Gizli Giriş Anahtarı (İsteğe bağlı)
                  </label>
                  <div className="flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 overflow-hidden focus-within:ring-2 focus-within:ring-orange-500/40 focus-within:border-orange-500">
                    <span className="pl-3 pr-1 text-xs font-mono text-slate-400 select-none">
                      /
                    </span>
                    <input
                      id="admin-custom-slug"
                      type="text"
                      value={customSlug}
                      onChange={(e) => setCustomSlug(e.target.value)}
                      placeholder="ozel-panel-9482"
                      className="flex-1 py-2.5 pr-3 bg-transparent text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    Sadece küçük harf, rakam ve tire (-) kullanın. Daha sonra ayarlardan da değiştirebilirsiniz.
                  </p>
                </div>
              </>
            )}

            {error && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {submitting
                ? 'Doğrulanıyor...'
                : configured
                ? 'Oturum Aç'
                : 'Hesabı Oluştur ve Giriş Yap'}
            </button>
          </form>

          <p className="mt-5 text-[11px] text-center text-slate-400 dark:text-slate-500 leading-relaxed">
            Oturum doğrulaması sunucu tarafında güvenli şifre özetiyle yapılır ve ana sayfada hiçbir yönetim bağlantısı gösterilmez.
          </p>
        </div>
      </main>
    </div>
  );
};
