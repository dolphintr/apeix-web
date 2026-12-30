import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Moon, Sun, UserPlus } from 'lucide-react';
import {
  loginWithApi,
  registerWithApi,
  type ApiAuthResult,
} from '../../services/apeixApi';

interface AdminLoginViewProps {
  brandName: string;
  brandTld: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onAuthenticated: (result: ApiAuthResult) => void;
  onBackToSite: () => void;
}

type AuthMode = 'login' | 'register';

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  brandName,
  brandTld,
  theme,
  onToggleTheme,
  onAuthenticated,
  onBackToSite,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const isLogin = mode === 'login';

  const triggerError = (msg: string) => {
    setError(msg);
    setShake(true);
    window.setTimeout(() => setShake(false), 360);
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!isLogin && cleanName.length < 2) {
      triggerError('Lütfen adınızı ve soyadınızı girin.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      triggerError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (!password) {
      triggerError('Lütfen şifrenizi girin.');
      return;
    }

    if (!isLogin) {
      if (password.length < 6) {
        triggerError('Şifreniz en az 6 karakter olmalıdır.');
        return;
      }
      if (password !== confirmPassword) {
        triggerError('Girdiğiniz şifreler birbiriyle eşleşmiyor.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = isLogin
        ? await loginWithApi(cleanEmail, password)
        : await registerWithApi(cleanName, cleanEmail, password);
      onAuthenticated(result);
    } catch (err) {
      triggerError(
        err instanceof Error ? err.message : 'İşlem tamamlanamadı. Lütfen tekrar deneyin.'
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
              {isLogin ? <Lock className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
            </div>
          </div>

          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {isLogin ? 'Panele Giriş Yap' : 'Yeni Hesap Oluştur'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {isLogin
              ? 'Müşteri veya yönetici paneline erişmek için e-posta ve şifre bilgilerinizi girin.'
              : 'Teklif taleplerinizi takip etmek için ücretsiz müşteri hesabı oluşturun.'}
          </p>

          {/* Segmented Mode Switcher */}
          <div
            className="mt-5 grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60"
            role="tablist"
            aria-label="Oturum işlemi"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              onClick={() => switchMode('login')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isLogin
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              onClick={() => switchMode('register')}
              className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                !isLogin
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {!isLogin && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Ad Soyad
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Adınız Soyadınız"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                E-Posta Adresi
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="ornek@apeix.com.tr"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Şifre
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={isLogin ? '••••••••' : 'En az 6 karakter'}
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
            </div>

            {!isLogin && (
              <div>
                <label
                  htmlFor="auth-password-confirm"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Şifre Tekrar
                </label>
                <input
                  id="auth-password-confirm"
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
                ? isLogin
                  ? 'Doğrulanıyor...'
                  : 'Hesap oluşturuluyor...'
                : isLogin
                ? 'Oturum Aç'
                : 'Kayıt Ol ve Giriş Yap'}
            </button>
          </form>

          <p className="mt-5 text-[11px] text-center text-slate-400 dark:text-slate-500 leading-relaxed">
            Oturum doğrulaması güvenli JWT bağlantısı ile <span className="font-mono">api.apeix.com.tr</span> üzerinden gerçekleştirilir.
          </p>
        </div>
      </main>
    </div>
  );
};
