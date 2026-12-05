import React, { useEffect, useMemo, useState } from 'react';
import { ScrollProgress } from './components/common/ScrollProgress';
import { SiteHeader } from './components/layout/Header/SiteHeader';
import { SiteFooter } from './components/layout/Footer/SiteFooter';
import { PersianBio } from "./components/sections/About/PersianBio";
import { EnglishBio } from './components/sections/About/EnglishBio';
import { ToolboxSidebar } from './features/toolbox/components/ToolboxSidebar';
import { useLanguage } from './i18n/useLanguage';
import { books } from './data/books';




type Publication = {
  year: number;
  title: string;
  journal: string;
  citation: string;
  links: { label: string; href: string }[];
  tags: string[];
};

type LinkItem = { label: string; href: string };

export const App: React.FC = () => {
  const { isPersian } = useLanguage();

  const [showBackTop, setShowBackTop] = useState(false);


  useEffect(() => {
    const handleScroll = () => {
      setShowBackTop((window.scrollY || document.documentElement.scrollTop) > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const publications: Publication[] = useMemo(
    () => [
      {
        year: 2026,
        title: 'Health system governance assessment tool: A model for improving governance in the health system',
        journal: 'International Journal of Health Governance',
        citation: '2026;31(3):398–418',
        links: [{ label: 'DOI', href: 'https://doi.org/10.1108/IJHG-07-2025-0104' }],
        tags: ['Policy Making', 'Health Governance'],
      },
      {
        year: 2025,
        title: 'Psychometric evaluation of the Persian version of the Reported and Intended Behaviour Scale (RIBS)',
        journal: 'Frontiers in Psychiatry',
        citation: '2025;16(3):227–234',
        links: [{ label: 'DOI', href: 'https://doi.org/10.3389/fpsyt.2025.1553002' }],
        tags: ['Psychometrics'],
      },
      {
        year: 2023,
        title: 'Hospital performance analysis in the northern provinces of Iran: pre- and post-COVID-19 using the Pabon Lasso model',
        journal: 'Africa Journal of Nursing and Midwifery',
        citation: '2023;25(2):1–17',
        links: [{ label: 'DOI', href: 'https://doi.org/10.21203/rs.3.rs-2502495/v1' }],
        tags: ['Hospital performance', 'Efficiency analysis'],
      },
      {
        year: 2021,
        title: 'Ethical Predictability of Patient Safety in Iranian Hospitals',
        journal: 'International Journal of Risk & Safety in Medicine',
        citation: '2021;32(1):51–60',
        links: [
          { label: 'DOI', href: 'https://doi.org/10.3233/JRS-200022' },
          { label: 'PubMed', href: 'https://pubmed.ncbi.nlm.nih.gov/32597821/' },
        ],
        tags: ['Patient safety', 'Healthcare ethics'],
      },
      {
        year: 2018,
        title: 'Investigating the SWOT Analysis of the Health Reform Plan in Iran',
        journal: 'Journal of Mazandaran University of Medical Sciences',
        citation: '2018;28(166):199–212',
        links: [{ label: 'ResearchGate', href: 'https://www.researchgate.net/' }],
        tags: ['Health policy', 'Qualitative research'],
      },
      {
        year: 2017,
        title: 'Applying the marketing mix model and analytical hierarchy process in hospital service tendency',
        journal: 'International Journal of Healthcare Management',
        citation: '2017;10(1):34–41',
        links: [
          { label: 'DOI', href: 'https://doi.org/10.1080/20479700.2016.1231435' },
          { label: 'T&F', href: 'https://www.tandfonline.com/' },
        ],
        tags: ['Hospital service quality'],
      },
      {
        year: 2017,
        title: 'Polycyclic aromatic hydrocarbons and cardiometabolic impairment: a systematic review',
        journal: 'International Journal of Preventive Medicine',
        citation: '2017;8:19',
        links: [
          { label: 'DOI', href: 'https://doi.org/10.4103/ijpvm.IJPVM_144_17' },
          { label: 'PMC', href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5404352/' },
        ],
        tags: ['Environmental health', 'Systematic review'],
      },
    ],
    []
  );

  const profileLinks: LinkItem[] = useMemo(
    () => [
      { label: 'Google Scholar', href: 'https://scholar.google.com/citations?user=ncZmq8oAAAAJ' },
      { label: 'ORCID', href: 'https://orcid.org/0000-0003-3767-0780' },
      { label: 'Elmnet', href: 'https://elmnet.ir/eid/d-0053-9819' },
      { label: 'Wikidata', href: 'https://www.wikidata.org/wiki/Q141622304' },
      { label: 'ResearchGate', href: 'https://www.researchgate.net/' },
      { label: 'GitHub', href: 'https://github.com/ehsan-abedini' },
    ],
    []
  );

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  return (
<div
  className={`min-h-screen bg-[var(--color-parchment)] text-[var(--color-ink)] flex flex-col ${
    isPersian ? 'font-fa' : 'font-sans'
  }`}
>
      <ScrollProgress />
      <SiteHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-12">
        {/* ABOUT */}
        <section id="about" className="panel">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

            {/* Left Column: Biographies & Buttons */}
            <div className="lg:col-span-2 space-y-5">
{isPersian ? <PersianBio /> : <EnglishBio />}


              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[var(--color-brand)] text-white font-medium hover:bg-[var(--color-brand-dark)] shadow-sm transition"
                  href="https://scholar.google.com/citations?user=ncZmq8oAAAAJ"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {isPersian ? 'مشاهدهٔ مقالات' : 'View publications'} ↗
                </a>

                <a
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[var(--color-line)] bg-white text-[var(--color-ink)] font-medium hover:bg-black/[0.02] shadow-sm transition"
                  href="https://orcid.org/0000-0003-3767-0780"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {isPersian ? 'پروفایل ORCID' : 'ORCID profile'} ↗
                </a>
              </div>
            </div>

            {/* Right Column (Sidebar): Research Tools & Academic Profiles */}
<aside className="space-y-6 pt-2 lg:pt-0 lg:border-l lg:border-[var(--color-line)] lg:pl-8">
  <ToolboxSidebar />

</aside>


          </div>
        </section>

        {/* RESEARCH */}
        <section id="research" className="space-y-6">
          <div className="flex items-end justify-between gap-6 border-b border-[var(--color-line)] pb-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[var(--color-muted)]">{isPersian ? 'علایق پژوهشی' : 'Research interests'}</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">{isPersian ? 'محورهای پژوهشی' : 'Research agenda'}</h2>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[
              { code: '01', group: 'CORE', title: 'Health Data Governance', fa: 'حکمرانی داده‌های سلامت' },
              { code: '02', group: 'CORE', title: 'Health Management & Policy', fa: 'مدیریت و سیاست‌گذاری سلامت' },
              { code: '03', group: 'METHODS', title: 'SEM & Statistical Computing', fa: 'مدل‌سازی معادلات ساختاری و محاسبات آماری' },
              { code: '04', group: 'SYSTEMS', title: 'Digital Health & HIS', fa: 'سلامت دیجیتال و سیستم‌های اطلاعات سلامت' },
              { code: '05', group: 'SERVICES', title: 'Urban Primary Healthcare', fa: 'مراقبت‌های اولیه و سلامت شهری' },
              { code: '06', group: 'ECONOMICS', title: 'Hospital Cost-Benefit Analysis', fa: 'تحلیل هزینه ـ فایده بیمارستانی' },
            ].map((card) => (
              <div key={card.code} className="panel !p-6 hover:shadow-md transition">
                <div className="flex items-baseline justify-between">
                  <span className="text-[11px] font-mono font-semibold text-[var(--color-muted)] bg-black/[0.04] px-2 py-0.5 rounded" dir={isPersian ? 'rtl' : 'ltr'}>{card.code}/{isPersian ? ({ CORE: 'محوری', METHODS: 'روش‌ها', SYSTEMS: 'سامانه‌ها', SERVICES: 'خدمات', ECONOMICS: 'اقتصاد' } as Record<string, string>)[card.group] : card.group}</span>
                </div>
<h3
  lang={isPersian ? 'fa' : 'en'}
  dir={isPersian ? 'rtl' : 'ltr'}
  className={`mt-2 text-base font-bold text-[var(--color-ink)] ${
    isPersian ? 'font-fa' : 'font-sans'
  }`}
>
  {isPersian ? card.fa : card.title}
</h3>
              </div>
            ))}
          </div>
        </section>

        {/* PUBLICATIONS */}
        <section id="publications" className="space-y-6">
          <div className="flex items-end justify-between gap-6 border-b border-[var(--color-line)] pb-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[var(--color-muted)]">{isPersian ? 'آثار منتخب' : 'Selected work'}</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">{isPersian ? 'مقالات منتخب' : books.length > 0 ? 'Selected articles' : 'Selected publications'}</h2>
            </div>

            <a
              className="text-sm font-medium text-[var(--color-brand)] hover:underline"
              href="https://scholar.google.com/citations?user=ncZmq8oAAAAJ"
              target="_blank"
              rel="noopener noreferrer"
            >
              {isPersian ? 'فهرست کامل در گوگل اسکالر' : 'Full list on Google Scholar'} ↗
            </a>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {publications.map((p) => (
              <article key={`${p.year}-${p.title}`} lang="en" dir="ltr" className="panel !p-6 text-left font-sans hover:border-[var(--color-brand-accent)] transition">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs sm:text-sm text-[var(--color-muted)]">
                    <span className="font-semibold text-[var(--color-ink)]">{p.journal}</span> · {p.citation}
                  </div>
                  <div className="text-xs font-mono font-semibold bg-emerald-50 text-[var(--color-brand-dark)] px-2.5 py-0.5 rounded-full border border-emerald-200">
                    {p.year}
                  </div>
                </div>

                <h3 className="mt-2.5 text-base sm:text-lg font-bold text-[var(--color-ink)] leading-snug">{p.title}</h3>

                <div className="mt-3 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="text-[11px] px-2.5 py-1 rounded bg-black/[0.04] text-[var(--color-ink-secondary)] font-medium">
                      {t}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap gap-3 pt-2 border-t border-[var(--color-line-subtle)]">
                  {p.links.map((l) => (
                    <a
                      key={l.href}
                      className="text-xs sm:text-sm font-semibold text-[var(--color-brand)] hover:underline inline-flex items-center gap-1"
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {books.length > 0 && (
          <section id="books" aria-labelledby="books-heading" className="space-y-6">
            <div className="border-b border-[var(--color-line)] pb-4">
              <h2 id="books-heading" className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
                {isPersian ? 'کتاب‌ها' : 'Books'}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {books.map((book) => {
                const copy = isPersian ? book.fa : book.en;
                return (
                  <article key={book.id} className="panel !p-6 flex flex-col items-start gap-4 sm:flex-row">
                    {book.cover && <img src={book.cover} alt="" loading="lazy" className="w-24 shrink-0 rounded object-contain" />}
                    <div className="min-w-0 space-y-2">
                      <h3 className="text-base sm:text-lg font-bold text-[var(--color-ink)]"><bdi>{copy.title}</bdi></h3>
                      {(copy.role || copy.publisher || copy.year) && (
                        <p className="text-sm text-[var(--color-muted)]">
                          {[copy.role, copy.publisher, copy.year].filter(Boolean).map((value, index) => (
                            <React.Fragment key={index}>{index > 0 && ' · '}<bdi>{value}</bdi></React.Fragment>
                          ))}
                        </p>
                      )}
                      {copy.description && <p className="text-sm text-[var(--color-ink-secondary)]">{copy.description}</p>}
                      {book.isbn && <p className="text-sm text-[var(--color-muted)]">{isPersian ? 'شابک' : 'ISBN'}: <bdi dir="ltr">{book.isbn}</bdi></p>}
                      {book.publisherUrl && (
                        <a href={book.publisherUrl} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-semibold text-[var(--color-brand)] hover:underline">
                          {isPersian ? 'صفحهٔ ناشر' : 'Publisher page'} ↗
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* EDITORIAL */}
        <section id="editorial" className="space-y-6">
          <div className="flex items-end justify-between gap-6 border-b border-[var(--color-line)] pb-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[var(--color-muted)]">{isPersian ? 'خدمات علمی' : 'Academic service'}</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">{isPersian ? 'خدمات علمی و نقش‌های تحریریه' : 'Academic Service & Editorial Roles'}</h2>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              {
                org: 'PLOS ONE',
                role: isPersian ? 'دبیر علمی' : 'Academic Editor',
                desc: isPersian ? 'نظارت بر داوری علمی دقیق مقالات در زمینهٔ پژوهش خدمات سلامت، مدل‌سازی کمّی، اپیدمیولوژی و سیاست‌گذاری سلامت.' : 'Overseeing rigorous peer review for submissions in health services research, quantitative modeling, epidemiology, and health policy.',
                href: 'https://journals.plos.org/plosone/',
                linkLabel: isPersian ? 'پروفایل در PLOS ONE' : 'PLOS ONE Profile',
              },
              {
                org: 'Medical Science',
                role: isPersian ? 'عضو تحریریه' : 'Editor',
                desc: isPersian ? 'نظارت تحریریه بر مقالات مرتبط با پیامدهای بالینی، پژوهش نظام سلامت و مطالعات کمّی سلامت عمومی.' : 'Editorial oversight for manuscripts covering clinical outcomes, health systems research, and quantitative public health studies.',
                href: 'https://discoveryjournals.org/',
                linkLabel: isPersian ? 'صفحهٔ هیئت تحریریه' : 'Editorial Board Record',
              },
            ].map((c) => (
              <div key={c.org} className="panel !p-6">
                <p className="text-xs font-bold tracking-[0.2em] uppercase text-[var(--color-brand)]">{c.org}</p>
                <h3 className="mt-2 text-lg font-bold text-[var(--color-ink)]">{c.role}</h3>
                <p className="mt-3 text-sm text-[var(--color-ink-secondary)] leading-relaxed">{c.desc}</p>
                <a className="mt-4 inline-block text-xs sm:text-sm font-semibold text-[var(--color-brand)] hover:underline" href={c.href} target="_blank" rel="noopener noreferrer">
                  {c.linkLabel} ↗
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* PROFILES */}
        <section id="profiles" className="space-y-6">
          <div className="border-b border-[var(--color-line)] pb-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[var(--color-muted)]">{isPersian ? 'پروفایل‌ها و مخازن' : 'Profiles & repositories'}</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">{isPersian ? 'پروفایل‌ها' : 'Profiles'}</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profileLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                className="panel !p-5 hover:border-[var(--color-brand)] transition block"
              >
                <div className="font-semibold text-sm text-[var(--color-ink)]">{l.label}</div>
                <div className="mt-1 text-xs text-[var(--color-muted)] truncate">{l.href}</div>
              </a>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="space-y-6">
          <div className="border-b border-[var(--color-line)] pb-4">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[var(--color-muted)]">{isPersian ? 'همکاری پژوهشی' : 'Research collaboration'}</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">{isPersian ? 'تماس' : 'Contact'}</h2>
          </div>

          <div className="panel !p-8">
            <p className="text-[var(--color-ink-secondary)] leading-relaxed">
              {isPersian
                ? 'برای همکاری، لطفاً از راه‌های ارتباطی رسمی دانشگاه علوم پزشکی مازندران استفاده کنید یا از طریق پروفایل‌های علمی در ارتباط باشید.'
                : 'If you would like to collaborate, please use official contact channels of Mazandaran University of Medical Sciences or connect via academic profiles.'}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[var(--color-brand)] text-white font-medium hover:bg-[var(--color-brand-dark)] shadow-sm transition"
                href="https://orcid.org/0000-0003-3767-0780"
                target="_blank"
                rel="noopener noreferrer"
              >
                {isPersian ? 'ارتباط از طریق ORCID' : 'Connect via ORCID'} ↗
              </a>

              <a
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[var(--color-line)] bg-white text-[var(--color-ink)] font-medium hover:bg-black/[0.02] shadow-sm transition"
                href="https://github.com/ehsan-abedini"
                target="_blank"
                rel="noopener noreferrer"
              >
                {isPersian ? 'پروفایل فنی' : 'Technical profile'} ↗
              </a>
            </div>
          </div>
        </section>



        {showBackTop && (
          <button
            type="button"
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-[1000] w-10 h-10 rounded-full bg-white border border-[var(--color-line)] shadow-md hover:bg-black/[0.03] transition flex items-center justify-center text-[var(--color-ink)]"
            aria-label={isPersian ? 'بازگشت به بالا' : 'Back to top'}
            title={isPersian ? 'بازگشت به بالا' : 'Back to top'}
          >
            ↑
          </button>
        )}
      </main>
      <SiteFooter />
    </div>
  );
};

export default App;
