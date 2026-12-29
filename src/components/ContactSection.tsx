import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import type { ContactInfo, FormConfig, ProjectItem } from '../types/cms';
import { buildWhatsAppUrl } from '../utils/imageFallback';

interface ContactSectionProps {
  contact: ContactInfo;
  form: FormConfig;
  projects: ProjectItem[];
  onSubmitQuote: (payload: {
    name: string;
    phone: string;
    projectType: string;
    notes: string;
  }) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  contact,
  form,
  projects,
  onSubmitQuote,
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const visibleProjects = projects.filter((p) => p.visible);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setError('Lütfen adınızı ve soyadınızı girin.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setError('Lütfen geçerli bir telefon veya WhatsApp numarası girin.');
      return;
    }
    setError('');
    onSubmitQuote({
      name: name.trim(),
      phone: phone.trim(),
      projectType: projectType || 'Özel Web Projesi',
      notes: notes.trim(),
    });
    setName('');
    setPhone('');
    setProjectType('');
    setNotes('');
    setSubmitted(true);
  };

  const whatsappUrl = buildWhatsAppUrl(
    contact.whatsappNumber,
    'Merhaba Apeix ekibi, yeni bir web projesi hakkında bilgi ve teklif almak istiyorum.'
  );

  return (
    <section id="teklif" className="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Contact Info */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold text-orange-600 dark:text-orange-400 tracking-wide mb-2">
              İletişim &amp; Teklif
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {contact.sectionTitle}
            </h2>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {contact.sectionSubtitle}
            </p>

            <div className="mt-8 space-y-5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-500/60 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    WhatsApp Hattı
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {contact.whatsappDisplay}
                  </div>
                </div>
              </a>

              <a
                href={`mailto:${contact.email}`}
                className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-orange-400 dark:hover:border-orange-500/60 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    E-Posta
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {contact.email}
                  </div>
                </div>
              </a>

              <div className="flex items-start gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Konum
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                    {contact.location}
                  </div>
                </div>
              </div>

              {contact.workingHours && (
                <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400 px-1">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{contact.workingHours}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Quote Form */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {submitted ? (
                <div className="py-10 text-center animate-fade-in">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {form.successTitle}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto leading-relaxed">
                    {form.successMessage}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-orange-500 text-white text-sm font-semibold hover:bg-orange-500 dark:hover:bg-orange-600 transition-colors cursor-pointer"
                  >
                    Yeni Talep Gönder
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                    {form.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                    {form.subtitle}
                  </p>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="quote-name"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                        >
                          {form.nameLabel} *
                        </label>
                        <input
                          id="quote-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={form.namePlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="quote-phone"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                        >
                          {form.phoneLabel} *
                        </label>
                        <input
                          id="quote-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={form.phonePlaceholder}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 tabular-nums"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="quote-project"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {form.projectTypeLabel}
                      </label>
                      <select
                        id="quote-project"
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500"
                      >
                        <option value="">{form.projectTypePlaceholder}</option>
                        {visibleProjects.map((p) => (
                          <option key={p.id} value={p.title}>
                            {p.title} ({p.domain})
                          </option>
                        ))}
                        <option value="Özel Web Uygulaması / Diğer">
                          Özel Web Uygulaması / Diğer
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="quote-notes"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        {form.notesLabel}
                      </label>
                      <textarea
                        id="quote-notes"
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={form.notesPlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:border-orange-500 resize-y"
                      />
                    </div>

                    {error && (
                      <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{form.submitLabel}</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
