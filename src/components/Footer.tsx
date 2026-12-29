import React from 'react';
import { Lock } from 'lucide-react';
import type { BrandConfig, ContactInfo, FooterConfig } from '../types/cms';

interface FooterProps {
  brand: BrandConfig;
  contact: ContactInfo;
  footer: FooterConfig;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  brand,
  contact,
  footer,
  onOpenAdmin,
}) => {
  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="md:col-span-6">
            <a
              href="#top"
              className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white"
            >
              <span>{brand.name}</span>
              <span className="text-orange-500">{brand.tld}</span>
            </a>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              {footer.summary}
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-3">
              {footer.quickLinksTitle}
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {brand.navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="hover:text-orange-500 transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-3">
              İletişim
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>{contact.email}</li>
              <li className="tabular-nums">{contact.whatsappDisplay}</li>
              <li>{contact.location}</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {footer.copyright}
          </p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-orange-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{footer.adminLinkLabel}</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
