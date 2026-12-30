import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Pencil,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import {
  ApiError,
  deleteAdminUser,
  fetchAdminUsers,
  updateAdminUser,
  updateProfileWithApi,
  type ApiAuthResult,
  type ApiUser,
} from '../../services/apeixApi';
import { formatTurkishDate } from '../../utils/imageFallback';
import { ConfirmDialog } from '../Toast';

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500';
const labelCls = 'block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5';

interface EditUserFormState {
  id: number | string;
  name: string;
  email: string;
  phone: string;
  company: string;
  role: 'CUSTOMER' | 'ADMIN';
  password: string;
}

interface AdminProfileTabProps {
  jwtToken: string;
  authUser: ApiUser;
  isAdmin: boolean;
  onAuthUpdated: (result: ApiAuthResult) => void;
  onRefreshMe: () => Promise<ApiUser | null>;
  onUnauthorized: () => void;
  onToast: (type: 'success' | 'error' | 'info', text: string) => void;
}

function isSameUser(a: ApiUser, b: ApiUser): boolean {
  if (a.id !== undefined && b.id !== undefined && String(a.id) === String(b.id)) {
    return true;
  }
  return a.email.trim().toLowerCase() === b.email.trim().toLowerCase();
}

function normalizeRoleValue(role?: string): 'CUSTOMER' | 'ADMIN' {
  return (role || '').trim().toUpperCase() === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
}

export const AdminProfileTab: React.FC<AdminProfileTabProps> = ({
  jwtToken,
  authUser,
  isAdmin,
  onAuthUpdated,
  onRefreshMe,
  onUnauthorized,
  onToast,
}) => {
  // Own Profile state (ADMIN & CUSTOMER)
  const [name, setName] = useState(authUser.name || '');
  const [email, setEmail] = useState(authUser.email || '');
  const [phone, setPhone] = useState(authUser.phone || '');
  const [company, setCompany] = useState(authUser.company || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [refreshingMe, setRefreshingMe] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Admin Users list state (ADMIN only)
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState<string | null>(null);

  // Admin User edit modal
  const [editingUser, setEditingUser] = useState<EditUserFormState | null>(null);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [savingUser, setSavingUser] = useState(false);
  const [editUserError, setEditUserError] = useState<string | null>(null);

  // Admin User delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<ApiUser | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    setName(authUser.name || '');
    setEmail(authUser.email || '');
    setPhone(authUser.phone || '');
    setCompany(authUser.company || '');
  }, [authUser.name, authUser.email, authUser.phone, authUser.company]);

  const loadUsers = useCallback(async () => {
    if (!isAdmin) return;
    setUsersLoading(true);
    setUsersError(null);
    try {
      const list = await fetchAdminUsers(jwtToken);
      setUsers(list);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setUsersError(
        err instanceof Error ? err.message : 'Kullanıcı listesi sunucudan alınamadı.'
      );
    } finally {
      setUsersLoading(false);
    }
  }, [isAdmin, jwtToken, onUnauthorized]);

  useEffect(() => {
    if (isAdmin) {
      void loadUsers();
    }
  }, [isAdmin, loadUsers]);

  const handleRefreshProfile = async () => {
    setRefreshingMe(true);
    setProfileError(null);
    try {
      const fresh = await onRefreshMe();
      if (fresh) {
        setName(fresh.name || '');
        setEmail(fresh.email || '');
        setPhone(fresh.phone || '');
        setCompany(fresh.company || '');
        onToast('info', 'Profil bilgileri sunucudan yenilendi.');
      }
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Profil bilgileri yenilenemedi.'
      );
    } finally {
      setRefreshingMe(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const cleanCompany = company.trim();
    const wantsPasswordChange = currentPassword.length > 0 || newPassword.length > 0;

    if (cleanName.length < 2) {
      setProfileError('Lütfen en az 2 karakterli geçerli bir ad soyad girin.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setProfileError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (wantsPasswordChange) {
      if (!currentPassword) {
        setProfileError('Şifrenizi değiştirmek için mevcut şifrenizi girin.');
        return;
      }
      if (newPassword.length < 6) {
        setProfileError('Yeni şifre en az 6 karakter olmalıdır.');
        return;
      }
    }

    setSavingProfile(true);
    try {
      const result = await updateProfileWithApi(jwtToken, {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        company: cleanCompany,
        ...(wantsPasswordChange ? { currentPassword, newPassword } : {}),
      });
      onAuthUpdated(result);
      setCurrentPassword('');
      setNewPassword('');
      onToast('success', 'Profil bilgileriniz başarıyla güncellendi.');
      if (isAdmin) {
        void loadUsers();
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        const lower = err.message.toLocaleLowerCase('tr-TR');
        const isWrongPassword =
          wantsPasswordChange &&
          (lower.includes('şifre') || lower.includes('sifre') || lower.includes('password') || lower.includes('mevcut'));
        if (!isWrongPassword) {
          onUnauthorized();
          return;
        }
      }
      const msg = err instanceof Error ? err.message : 'Profil bilgileri güncellenemedi.';
      setProfileError(msg);
      onToast('error', msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const openEditUser = (u: ApiUser) => {
    if (u.id === undefined) {
      onToast('error', 'Bu kullanıcının kimlik numarası (id) bulunamadı.');
      return;
    }
    setEditUserError(null);
    setShowEditPassword(false);
    setEditingUser({
      id: u.id,
      name: u.name || '',
      email: u.email || '',
      phone: u.phone || '',
      company: u.company || '',
      role: normalizeRoleValue(u.role),
      password: '',
    });
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditUserError(null);

    const cleanName = editingUser.name.trim();
    const cleanEmail = editingUser.email.trim();
    const cleanPhone = editingUser.phone.trim();
    const cleanCompany = editingUser.company.trim();

    if (cleanName.length < 2) {
      setEditUserError('Lütfen en az 2 karakterli geçerli bir ad soyad girin.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setEditUserError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    if (editingUser.password && editingUser.password.length < 6) {
      setEditUserError('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }

    setSavingUser(true);
    try {
      const updated = await updateAdminUser(jwtToken, editingUser.id, {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        company: cleanCompany,
        role: editingUser.role,
        ...(editingUser.password.trim().length > 0
          ? { password: editingUser.password }
          : {}),
      });

      setUsers((prev) =>
        prev.map((u) => (String(u.id) === String(editingUser.id) ? { ...u, ...updated } : u))
      );

      if (authUser.id !== undefined && String(authUser.id) === String(editingUser.id)) {
        onAuthUpdated({
          token: jwtToken,
          user: { ...authUser, ...updated },
        });
      }

      setEditingUser(null);
      onToast('success', 'Kullanıcı bilgileri ve yetkisi güncellendi.');
      void loadUsers();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      const msg = err instanceof Error ? err.message : 'Kullanıcı güncellenemedi.';
      setEditUserError(msg);
      onToast('error', msg);
    } finally {
      setSavingUser(false);
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteTarget || deleteTarget.id === undefined) {
      setDeleteTarget(null);
      return;
    }
    const targetId = deleteTarget.id;
    setDeletingId(String(targetId));
    try {
      await deleteAdminUser(jwtToken, targetId);
      setUsers((prev) => prev.filter((u) => String(u.id) !== String(targetId)));
      onToast('info', 'Kullanıcı hesabı silindi.');
      setDeleteTarget(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      onToast('error', err instanceof Error ? err.message : 'Kullanıcı silinemedi.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Own Profile Update Form (ADMIN & CUSTOMER) */}
      <form
        onSubmit={handleSaveProfile}
        className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCog className="w-4 h-4 text-orange-500" />
              <span>Profil Bilgilerim</span>
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              İletişim bilgilerinizi ve isteğe bağlı olarak şifrenizi güncelleyin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleRefreshProfile()}
            disabled={refreshingMe}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshingMe ? 'animate-spin' : ''}`} />
            <span>Yenile</span>
          </button>
        </div>

        {profileError && (
          <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{profileError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-name" className={labelCls}>
              Ad Soyad *
            </label>
            <input
              id="profile-name"
              type="text"
              required
              autoComplete="name"
              className={inputCls}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Adınız Soyadınız"
            />
          </div>

          <div>
            <label htmlFor="profile-email" className={labelCls}>
              E-Posta Adresi *
            </label>
            <input
              id="profile-email"
              type="email"
              required
              autoComplete="email"
              className={inputCls}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@firma.com.tr"
            />
          </div>

          <div>
            <label htmlFor="profile-phone" className={labelCls}>
              Telefon
            </label>
            <input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              className={inputCls}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+90 5XX XXX XX XX"
            />
          </div>

          <div>
            <label htmlFor="profile-company" className={labelCls}>
              Şirket Adı
            </label>
            <input
              id="profile-company"
              type="text"
              autoComplete="organization"
              className={inputCls}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Firma / Kurum Adı"
            />
          </div>
        </div>

        {/* Optional Password Section */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <KeyRound className="w-3.5 h-3.5 text-orange-500" />
            <span>Şifre Değişikliği (Opsiyonel)</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Şifrenizi değiştirmek istemiyorsanız aşağıdaki alanları boş bırakabilirsiniz.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-current-password" className={labelCls}>
                Mevcut Şifre
              </label>
              <div className="relative">
                <input
                  id="profile-current-password"
                  type={showCurrent ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`${inputCls} pr-9`}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Mevcut şifreniz"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  aria-label={showCurrent ? 'Mevcut şifreyi gizle' : 'Mevcut şifreyi göster'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="profile-new-password" className={labelCls}>
                Yeni Şifre
              </label>
              <div className="relative">
                <input
                  id="profile-new-password"
                  type={showNew ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`${inputCls} pr-9`}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Yeni şifreniz (boş bırakılabilir)"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  aria-label={showNew ? 'Yeni şifreyi gizle' : 'Yeni şifreyi göster'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="inline-flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-orange-500 shrink-0" />
            <span>Rol:</span>
            <span className="font-bold uppercase tracking-wide text-orange-600 dark:text-orange-400">
              {authUser.role || (isAdmin ? 'ADMIN' : 'CUSTOMER')}
            </span>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            {savingProfile ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{savingProfile ? 'Kaydediliyor...' : 'Kaydet'}</span>
          </button>
        </div>
      </form>

      {/* 2. Admin Users Management & Role Assignment (ADMIN only) */}
      {isAdmin && (
        <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-orange-500" />
                <span>Kullanıcılar &amp; Yetkilendirme ({users.length})</span>
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Kayıtlı kullanıcıların bilgilerini düzenleyebilir, rol (Müşteri / Yönetici) atayabilir veya hesap silebilirsiniz.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadUsers()}
              disabled={usersLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${usersLoading ? 'animate-spin' : ''}`} />
              <span>Yenile</span>
            </button>
          </div>

          {usersError && (
            <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300">
              {usersError}
            </div>
          )}

          {usersLoading && users.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 inline-flex items-center justify-center gap-2 w-full">
              <Loader2 className="w-4 h-4 animate-spin text-orange-500" />
              <span>Kullanıcılar yükleniyor...</span>
            </div>
          ) : users.length === 0 ? (
            <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
              Listelenecek kullanıcı bulunamadı.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Ad Soyad</th>
                    <th className="px-4 py-2.5 font-semibold">E-Posta</th>
                    <th className="px-4 py-2.5 font-semibold">Telefon / Şirket</th>
                    <th className="px-4 py-2.5 font-semibold">Rol</th>
                    <th className="px-4 py-2.5 font-semibold">Kayıt Tarihi</th>
                    <th className="px-4 py-2.5 font-semibold text-right">İşlemler</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {users.map((u, idx) => {
                    const isCurrent = isSameUser(u, authUser);
                    const isRoleAdmin = normalizeRoleValue(u.role) === 'ADMIN';
                    const isDeleting = u.id !== undefined && deletingId === String(u.id);
                    return (
                      <tr
                        key={String(u.id ?? u.email ?? idx)}
                        className="bg-white dark:bg-slate-900"
                      >
                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                          {u.name || '—'}
                          {isCurrent && (
                            <span className="ml-2 text-[10px] font-bold uppercase text-orange-600 dark:text-orange-400">
                              (Siz)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          {u.email}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                          <div>{u.phone || '—'}</div>
                          {u.company && (
                            <div className="text-[11px] text-slate-400">{u.company}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`font-semibold uppercase ${
                              isRoleAdmin
                                ? 'text-orange-600 dark:text-orange-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {isRoleAdmin ? 'Yönetici (ADMIN)' : 'Müşteri (CUSTOMER)'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {u.createdAt ? formatTurkishDate(u.createdAt) : '—'}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditUser(u)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Düzenle</span>
                            </button>
                            {!isCurrent && u.id !== undefined && (
                              <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setDeleteTarget(u)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50 cursor-pointer"
                              >
                                {isDeleting ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                                <span>Sil</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveUser}
            className="animate-fade-in w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl"
          >
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Kullanıcıyı Düzenle
              </h4>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label="Kapat"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              {editUserError && (
                <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs font-medium text-red-700 dark:text-red-300 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{editUserError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-user-name" className={labelCls}>
                    Ad Soyad *
                  </label>
                  <input
                    id="edit-user-name"
                    type="text"
                    required
                    className={inputCls}
                    value={editingUser.name}
                    onChange={(e) =>
                      setEditingUser((prev) => (prev ? { ...prev, name: e.target.value } : null))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="edit-user-email" className={labelCls}>
                    E-Posta *
                  </label>
                  <input
                    id="edit-user-email"
                    type="email"
                    required
                    className={inputCls}
                    value={editingUser.email}
                    onChange={(e) =>
                      setEditingUser((prev) => (prev ? { ...prev, email: e.target.value } : null))
                    }
                  />
                </div>
                <div>
                  <label htmlFor="edit-user-phone" className={labelCls}>
                    Telefon
                  </label>
                  <input
                    id="edit-user-phone"
                    type="tel"
                    className={inputCls}
                    value={editingUser.phone}
                    onChange={(e) =>
                      setEditingUser((prev) => (prev ? { ...prev, phone: e.target.value } : null))
                    }
                    placeholder="+90 5XX XXX XX XX"
                  />
                </div>
                <div>
                  <label htmlFor="edit-user-company" className={labelCls}>
                    Şirket
                  </label>
                  <input
                    id="edit-user-company"
                    type="text"
                    className={inputCls}
                    value={editingUser.company}
                    onChange={(e) =>
                      setEditingUser((prev) =>
                        prev ? { ...prev, company: e.target.value } : null
                      )
                    }
                    placeholder="Firma Adı"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-user-role" className={labelCls}>
                  Yetki / Rol *
                </label>
                <select
                  id="edit-user-role"
                  className={inputCls}
                  value={editingUser.role}
                  onChange={(e) =>
                    setEditingUser((prev) =>
                      prev
                        ? {
                            ...prev,
                            role: e.target.value === 'ADMIN' ? 'ADMIN' : 'CUSTOMER',
                          }
                        : null
                    )
                  }
                >
                  <option value="CUSTOMER">Müşteri (CUSTOMER)</option>
                  <option value="ADMIN">Yönetici (ADMIN)</option>
                </select>
              </div>

              <div>
                <label htmlFor="edit-user-password" className={labelCls}>
                  Yeni Şifre Belirle (Opsiyonel)
                </label>
                <div className="relative">
                  <input
                    id="edit-user-password"
                    type={showEditPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`${inputCls} pr-9`}
                    value={editingUser.password}
                    onChange={(e) =>
                      setEditingUser((prev) =>
                        prev ? { ...prev, password: e.target.value } : null
                      )
                    }
                    placeholder="Boş bırakılırsa mevcut şifre korunur"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPassword((prev) => !prev)}
                    aria-label={showEditPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showEditPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Vazgeç
              </button>
              <button
                type="submit"
                disabled={savingUser}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {savingUser && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{savingUser ? 'Kaydediliyor...' : 'Kaydet'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete User Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Kullanıcı Hesabını Sil"
        description={`${deleteTarget?.name || deleteTarget?.email || 'Bu kullanıcı'} hesabını kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz.`}
        confirmLabel="Evet, Sil"
        cancelLabel="Vazgeç"
        danger
        onConfirm={() => {
          void handleConfirmDeleteUser();
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
