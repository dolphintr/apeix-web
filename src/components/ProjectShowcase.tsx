import React, { useMemo, useState } from 'react';
import { ExternalLink, Globe, Play } from 'lucide-react';
import type { DemoType, ProjectCategory, ProjectItem, SectionHeaders } from '../types/cms';
import { SmartImage } from './SmartImage';

interface ProjectShowcaseProps {
  headers: SectionHeaders;
  categories: ProjectCategory[];
  projects: ProjectItem[];
  onOpenDemo: (demoType: DemoType, title?: string) => void;
}

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({
  headers,
  categories,
  projects,
  onOpenDemo,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const visibleProjects = useMemo(
    () => projects.filter((p) => p.visible),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'all') return visibleProjects;
    return visibleProjects.filter((p) => p.categoryId === selectedCategory);
  }, [visibleProjects, selectedCategory]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.id, c.name));
    return map;
  }, [categories]);

  return (
    <section id="projeler" className="py-16 sm:py-24 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 tracking-wide mb-2">
              {headers.projectsEyebrow}
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {headers.projectsTitle}
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {headers.projectsSubtitle}
            </p>
          </div>

          <div className="text-sm text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            Gösterilen: <span className="font-semibold text-slate-900 dark:text-white">{filteredProjects.length}</span> / {visibleProjects.length} proje
          </div>
        </div>

        {/* Interactive Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Proje kategorileri"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8 border-b border-slate-200 dark:border-slate-800"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Bu kategoride henüz yayında olan bir proje bulunmuyor.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="mt-4 px-4 py-2 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
            >
              Tüm Projeleri Göster
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => {
              const catName = categoryMap.get(project.categoryId) || 'Proje';
              return (
                <article
                  key={project.id}
                  className="group flex flex-col rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-300 dark:hover:border-orange-500/60 transition-colors"
                >
                  {/* Minimal Domain Preview Header */}
                  <div className="px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/90 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Globe className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
                        {project.domain}
                      </span>
                    </div>
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} canlı sitesine git`}
                        className="text-slate-400 hover:text-orange-500 transition-colors shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  {/* Cover Image */}
                  <div className="relative aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <SmartImage
                      src={project.imageUrl}
                      fallbackTitle={project.title}
                      fallbackSubtitle={project.domain}
                      alt={project.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col">
                    {/* Clean unboxed metadata */}
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mb-2">
                      <span className="font-semibold text-orange-600 dark:text-orange-400">
                        {catName}
                      </span>
                      {project.metric && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums font-medium text-slate-600 dark:text-slate-300">
                            {project.metric}
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {project.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex-1">
                      {project.description}
                    </p>

                    {/* Clean unboxed tech tags */}
                    {project.techTags.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {project.techTags.map((tag, idx) => (
                          <React.Fragment key={`${project.id}-tag-${idx}`}>
                            <span>{tag}</span>
                            {idx < project.techTags.length - 1 && (
                              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                                ·
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    )}

                    {/* Card Actions */}
                    <div className="mt-4 flex items-center gap-2.5">
                      {project.demoType !== 'none' ? (
                        <button
                          type="button"
                          onClick={() => onOpenDemo(project.demoType, project.title)}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-orange-500 dark:bg-orange-500 dark:hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Canlı Demoyu Aç</span>
                        </button>
                      ) : (
                        <a
                          href={project.liveUrl || '#teklif'}
                          target={project.liveUrl ? '_blank' : undefined}
                          rel={project.liveUrl ? 'noopener noreferrer' : undefined}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-orange-500 dark:bg-orange-500 dark:hover:bg-orange-600 text-white text-xs font-semibold transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Siteyi İncele</span>
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          Canlı Link
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
