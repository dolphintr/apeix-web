import React from 'react';
import { AlertCircle, Check, RefreshCw } from 'lucide-react';
import { formatServicePrice, type ApiService, type ApiWorkStep } from '../services/apeixApi';
import type { ProcessStep, SectionHeaders, ServiceIconName } from '../types/cms';
import { ServiceIcon } from './ServiceIcon';

interface ServicesProcessProps {
  headers: SectionHeaders;
  apiServices: ApiService[];
  servicesLoading: boolean;
  servicesError: string | null;
  onRetryServices: () => void;
  processSteps: ProcessStep[];
  apiWorkSteps?: ApiWorkStep[];
  afterServices?: React.ReactNode;
}

const FALLBACK_ICONS: ServiceIconName[] = [
  'Globe',
  'Layers',
  'ShoppingCart',
  'Smartphone',
  'Server',
  'Zap',
  'BarChart3',
  'ShieldCheck',
  'Palette',
  'Code2',
];

function resolveServiceIcon(service: ApiService, index: number): ServiceIconName {
  const haystack = `${service.slug} ${service.title}`.toLocaleLowerCase('tr-TR');
  if (haystack.includes('eticaret') || haystack.includes('e-ticaret') || haystack.includes('satış') || haystack.includes('pazar')) {
    return 'ShoppingCart';
  }
  if (haystack.includes('kurumsal') || haystack.includes('web')) {
    return 'Globe';
  }
  if (haystack.includes('mobil') || haystack.includes('qr') || haystack.includes('uygulama')) {
    return 'Smartphone';
  }
  if (haystack.includes('sunucu') || haystack.includes('altyapı') || haystack.includes('it') || haystack.includes('sistem')) {
    return 'Server';
  }
  if (haystack.includes('tasarım') || haystack.includes('ui') || haystack.includes('ux')) {
    return 'Palette';
  }
  if (haystack.includes('güvenlik') || haystack.includes('bakım')) {
    return 'ShieldCheck';
  }
  if (haystack.includes('seo') || haystack.includes('analitik') || haystack.includes('rapor')) {
    return 'BarChart3';
  }
  if (haystack.includes('özel') || haystack.includes('yazılım') || haystack.includes('api')) {
    return 'Code2';
  }
  return FALLBACK_ICONS[index % FALLBACK_ICONS.length];
}

export const ServicesProcess: React.FC<ServicesProcessProps> = ({
  headers,
  apiServices,
  servicesLoading,
  servicesError,
  onRetryServices,
  processSteps,
  apiWorkSteps = [],
  afterServices,
}) => {
  const activeServices = apiServices.filter((s) => s.isActive !== false);
  const activeApiSteps = apiWorkSteps.filter((s) => s.isActive !== false);
  const displayedSteps =
    activeApiSteps.length > 0
      ? activeApiSteps.map((s) => ({
          id: `api-step-${s.id}`,
          stepNumber: s.stepNumber,
          title: s.title,
          description: s.description,
        }))
      : processSteps;

  return (
    <>
      {/* Services Grid (Live API) */}
      <section
        id="hizmetler"
        className="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 tracking-wide mb-2">
              {headers.servicesEyebrow}
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {headers.servicesTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {headers.servicesSubtitle}
            </p>
          </div>

          {servicesLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((skeletonIdx) => (
                <div
                  key={skeletonIdx}
                  className="flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 animate-pulse"
                >
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-800" />
                    <div className="h-5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                  <div className="h-5 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="mt-3 h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                  <div className="mt-2 h-3.5 w-5/6 rounded bg-slate-100 dark:bg-slate-800/70" />
                  <div className="mt-5 space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800/70" />
                    <div className="h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : servicesError ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-red-200 dark:border-red-900/50 text-center max-w-xl">
              <div className="w-11 h-11 mx-auto rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mb-3">
                <AlertCircle className="w-5 h-5" />
              </div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Hizmet paketleri yüklenemedi
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                {servicesError}
              </p>
              <button
                type="button"
                onClick={onRetryServices}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Tekrar Dene</span>
              </button>
            </div>
          ) : activeServices.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 text-center text-sm text-slate-500 dark:text-slate-400">
              Şu anda aktif hizmet paketi bulunmuyor.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeServices.map((service, idx) => (
                <div
                  key={service.id}
                  className="flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-500/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                      <ServiceIcon
                        name={resolveServiceIcon(service, idx)}
                        className="w-5 h-5"
                      />
                    </div>
                    <span className="font-display text-sm font-bold text-orange-600 dark:text-orange-400 tabular-nums text-right">
                      {formatServicePrice(service.price)}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {service.description}
                  </p>
                  {service.features.length > 0 && (
                    <ul className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      {service.features.map((feat, fIdx) => (
                        <li
                          key={`${service.id}-feat-${fIdx}`}
                          className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                        >
                          <Check className="w-3.5 h-3.5 text-orange-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {afterServices}

      {/* Process Steps */}
      <section
        id="surec"
        className="py-16 sm:py-24 bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 tracking-wide mb-2">
              {headers.processEyebrow}
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {headers.processTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {headers.processSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayedSteps.map((step, idx) => (
              <div
                key={step.id}
                className="pt-6 border-t-2 border-slate-200 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 transition-colors"
              >
                <div className="font-mono tabular-nums text-2xl font-bold text-orange-500 mb-3">
                  {step.stepNumber || String(idx + 1).padStart(2, '0')}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
