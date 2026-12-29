import React from 'react';
import type { ProcessStep, SectionHeaders, ServiceItem } from '../types/cms';
import { ServiceIcon } from './ServiceIcon';

interface ServicesProcessProps {
  headers: SectionHeaders;
  services: ServiceItem[];
  processSteps: ProcessStep[];
}

export const ServicesProcess: React.FC<ServicesProcessProps> = ({
  headers,
  services,
  processSteps,
}) => {
  return (
    <>
      {/* Services Grid */}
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <div
                key={service.id}
                className="flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-500/50 transition-colors"
              >
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="w-11 h-11 rounded-xl bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                    <ServiceIcon name={service.icon} className="w-5 h-5" />
                  </div>
                  {service.badge && (
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {service.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
            {processSteps.map((step) => (
              <div
                key={step.id}
                className="pt-6 border-t-2 border-slate-200 dark:border-slate-800 hover:border-orange-500 dark:hover:border-orange-500 transition-colors"
              >
                <div className="font-mono tabular-nums text-2xl font-bold text-orange-500 mb-3">
                  {step.stepNumber}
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
