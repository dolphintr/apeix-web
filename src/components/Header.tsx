import React, { useState } from 'react';
import { LayoutDashboard, Menu, Moon, Sun, X } from 'lucide-react';
import type { BrandConfig } from '../types/cms';

interface HeaderProps {
  brand: BrandConfig;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  showAdminButton?: boolean;
  onOpenAdminPanel?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  brand,
  theme,
  onToggleTheme,
  showAdminButton = false,
  onOpenAdminPanel,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const hasDemosLink = brand.navItems.some(
    (item) => item.href === '#demolar' || item.label.toLocaleLowerCase('tr-TR') === 'demolar'
  );
  const effectiveNavItems = hasDemosLink
    ? brand.navItems.filter((item) => item.href !== '#projeler')
    : brand.navItems.some((item) => item.href === '#projeler')
    ? brand.navItems.map((item) =>
        item.href === '#projeler'
          ? { ...item, label: 'Demolar', href: '#demolar' }
          : item
      )
    : [...brand.navItems, { id: 'nav-demos-auto', label: 'Demolar', href: '#demolar' }];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 rounded-md"
        >
          <span>{brand.name}</span>
          <span className="text-orange-500">{brand.tld}</span>
        </a>

        {/* Navigation Links */}
        <nav
          aria-label="Ana menü"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          {effectiveNavItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="relative py-1 whitespace-nowrap shrink-0 hover:text-slate-900 dark:hover:text-white transition-colors after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-orange-500 after:transition-all hover:after:w-full"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Aydınlık moda geç' : 'Karanlık moda geç'}
            title={theme === 'dark' ? 'Aydınlık Mod' : 'Karanlık Mod'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {showAdminButton && onOpenAdminPanel && (
            <button
              type="button"
              onClick={onOpenAdminPanel}
              className="hidden sm:inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border border-orange-300 dark:border-orange-500/40 bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-500/20 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
              <span>Yönetici Paneli</span>
            </button>
          )}

          <a
            href={brand.ctaHref}
            className="hidden sm:inline-flex items-center justify-center h-9 px-4 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {brand.ctaLabel}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Menüyü kapat' : 'Menüyü aç'}
            className="md:hidden w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-2 animate-fade-in">
          <nav className="flex flex-col space-y-1">
            {effectiveNavItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
            {showAdminButton && onOpenAdminPanel && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAdminPanel();
                }}
                className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg border border-orange-300 dark:border-orange-500/40 bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 text-sm font-semibold cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Yönetici Paneli</span>
              </button>
            )}
            <a
              href={brand.ctaHref}
              onClick={() => setMobileOpen(false)}
              className="w-full h-11 inline-flex items-center justify-center rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold"
            >
              {brand.ctaLabel}
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
