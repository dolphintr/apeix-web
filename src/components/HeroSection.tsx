import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import type { DemoType, HeroConfig, SlideItem } from '../types/cms';
import { SmartImage } from './SmartImage';

interface HeroSectionProps {
  hero: HeroConfig;
  slides: SlideItem[];
  intervalMs: number;
  onOpenDemo: (demoType: DemoType, title?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  hero,
  slides,
  intervalMs,
  onOpenDemo,
}) => {
  const activeSlides = slides.filter((s) => s.active);
  const effectiveInterval = Math.max(2000, intervalMs || 4500);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tickKey, setTickKey] = useState(0);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (currentIndex >= activeSlides.length) {
      setCurrentIndex(0);
    }
  }, [activeSlides.length, currentIndex]);

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
      setTickKey((k) => k + 1);
    }, effectiveInterval);
    return () => window.clearInterval(timer);
  }, [paused, activeSlides.length, effectiveInterval, currentIndex]);

  const goTo = (index: number) => {
    if (activeSlides.length === 0) return;
    const wrapped = (index + activeSlides.length) % activeSlides.length;
    setCurrentIndex(wrapped);
    setTickKey((k) => k + 1);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    setPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
      const delta = endX - touchStartX.current;
      if (Math.abs(delta) > 45) {
        goTo(delta < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    }
    touchStartX.current = null;
    setPaused(false);
  };

  const currentSlide = activeSlides[currentIndex];

  return (
    <section
      id="top"
      className="relative bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Copy, Actions & KPI Stats */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              {hero.badge && (
                <p className="text-xs sm:text-[13px] font-semibold text-orange-600 dark:text-orange-400 tracking-wide mb-4">
                  {hero.badge}
                </p>
              )}

              <h1
                className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', textWrap: 'balance' }}
              >
                <span className="block">{hero.headlineLine1}</span>
                <span className="block text-orange-500 mt-1">{hero.headlineLine2}</span>
              </h1>

              <p className="mt-5 text-base sm:text-[17px] leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                {hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href={hero.primaryCtaHref}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{hero.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href={hero.secondaryCtaHref}
                  className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {hero.secondaryCtaLabel}
                </a>
              </div>
            </div>

            {hero.stats.length > 0 && (
              <div className="mt-10 pt-7 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4 sm:gap-6">
                {hero.stats.map((stat) => (
                  <div key={stat.id}>
                    <div className="font-display tabular-nums text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 leading-snug">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Auto-Rotating Image Showcase Slider */}
          <div className="lg:col-span-7 flex flex-col">
            <div
              className="relative w-full h-full min-h-[320px] sm:min-h-[420px] lg:min-h-[470px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 select-none group"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {currentSlide ? (
                <>
                  {/* Slides Layer */}
                  {activeSlides.map((slide, idx) => {
                    const isActive = idx === currentIndex;
                    return (
                      <div
                        key={slide.id}
                        aria-hidden={!isActive}
                        className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                          isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                        }`}
                      >
                        <SmartImage
                          src={slide.imageUrl}
                          fallbackTitle={slide.title}
                          fallbackSubtitle={slide.badge}
                          alt={slide.title}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                        {/* Measured contrast scrim */}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-slate-950/10" />
                      </div>
                    );
                  })}

                  {/* Progress Bar */}
                  {activeSlides.length > 1 && (
                    <div className="absolute top-0 inset-x-0 z-30 h-1 bg-white/20">
                      <div
                        key={`${tickKey}-${currentIndex}-${effectiveInterval}`}
                        className="h-full bg-orange-500 animate-slide-progress"
                        style={{
                          ['--slide-duration' as string]: `${effectiveInterval}ms`,
                          animationPlayState: paused ? 'paused' : 'running',
                        }}
                      />
                    </div>
                  )}

                  {/* Top Slide Counter */}
                  <div className="absolute top-4 right-4 z-30 px-2.5 py-1 rounded-md bg-slate-950/60 backdrop-blur-sm text-[11px] font-mono tabular-nums text-white/90">
                    {String(currentIndex + 1).padStart(2, '0')} /{' '}
                    {String(activeSlides.length).padStart(2, '0')}
                  </div>

                  {/* Prev / Next Arrows */}
                  {activeSlides.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => goTo(currentIndex - 1)}
                        aria-label="Önceki slayt"
                        className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white border border-white/15 flex items-center justify-center transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => goTo(currentIndex + 1)}
                        aria-label="Sonraki slayt"
                        className="absolute right-3 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-slate-950/55 hover:bg-slate-950/80 text-white border border-white/15 flex items-center justify-center transition-colors opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  {/* Bottom Overlay Content */}
                  <div className="absolute bottom-0 inset-x-0 z-20 p-5 sm:p-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="max-w-lg">
                      <p className="text-xs font-semibold text-orange-400 tracking-wide mb-1.5">
                        {currentSlide.badge}
                      </p>
                      <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-snug">
                        {currentSlide.title}
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-200/90 leading-relaxed line-clamp-2">
                        {currentSlide.description}
                      </p>
                    </div>

                    {currentSlide.demoType !== 'none' && (
                      <button
                        type="button"
                        onClick={() => onOpenDemo(currentSlide.demoType, currentSlide.title)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{currentSlide.buttonLabel || 'Canlı Demoyu Dene'}</span>
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm p-8 text-center">
                  Aktif slayt bulunmuyor. Yönetim panelinden yeni bir görsel slayt ekleyebilirsiniz.
                </div>
              )}
            </div>

            {/* Dot Indicators below slider frame for clean unobstructed image */}
            {activeSlides.length > 1 && (
              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2" role="tablist" aria-label="Vitrin slaytları">
                  {activeSlides.map((slide, idx) => {
                    const active = idx === currentIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        aria-label={`${idx + 1}. slayt: ${slide.title}`}
                        onClick={() => goTo(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          active
                            ? 'w-7 bg-orange-500'
                            : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                        }`}
                      />
                    );
                  })}
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {paused ? 'Duraklatıldı' : 'Otomatik geçiş aktif · Üzerine gelerek duraklatın'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
