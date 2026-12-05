import { SITE_CONFIG } from './siteConfig';

export const generateJsonLd = () => {
  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_CONFIG.url}#website`,
        "url": SITE_CONFIG.url,
        "name": SITE_CONFIG.title,
        "inLanguage": ["en", "fa"],
        "publisher": {
          "@id": `${SITE_CONFIG.url}#person`
        }
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_CONFIG.url}#webpage`,
        "url": SITE_CONFIG.url,
        "name": SITE_CONFIG.title,
        "isPartOf": {
          "@id": `${SITE_CONFIG.url}#website`
        },
        "about": {
          "@id": `${SITE_CONFIG.url}#person`
        },
        "description": SITE_CONFIG.description,
        "inLanguage": ["en", "fa"]
      },
      {
        "@type": "Organization",
        "@id": `${SITE_CONFIG.url}#organization`,
        "name": SITE_CONFIG.affiliation.universityEn,
        "alternateName": SITE_CONFIG.affiliation.universityFa
      },
      {
        "@type": "ResearchOrganization",
        "@id": `${SITE_CONFIG.url}#research-center`,
        "name": SITE_CONFIG.affiliation.departmentEn,
        "alternateName": SITE_CONFIG.affiliation.departmentFa,
        "parentOrganization": {
          "@id": `${SITE_CONFIG.url}#organization`
        }
      },
      {
        "@type": "Person",
        "@id": `${SITE_CONFIG.url}#person`,
        "name": SITE_CONFIG.author.nameFa,
        "alternateName": [
          SITE_CONFIG.author.nameEn,
          `دکتر ${SITE_CONFIG.author.nameFa}`,
          `Dr. ${SITE_CONFIG.author.nameEn}`
        ],
        "honorificPrefix": SITE_CONFIG.author.honorificPrefix,
        "url": SITE_CONFIG.url,
        "image": `${SITE_CONFIG.url}assets/drea.jpg`,
        "jobTitle": SITE_CONFIG.author.titleEn,
        "affiliation": {
          "@id": `${SITE_CONFIG.url}#research-center`
        },
        "worksFor": {
          "@id": `${SITE_CONFIG.url}#organization`
        },
        "mainEntityOfPage": {
          "@id": `${SITE_CONFIG.url}#webpage`
        },
        "knowsAbout": [
          "Health Data Governance",
          "حکمرانی داده‌های سلامت",
          "Health Management and Policy",
          "مدیریت و سیاست‌گذاری سلامت",
          "Structural Equation Modeling",
          "مدل‌سازی معادلات ساختاری",
          "Statistical Computing with R",
          "محاسبات آماری با R",
          "Digital Health",
          "سلامت دیجیتال",
          "Health Information Systems",
          "سیستم‌های اطلاعات سلامت",
          "Urban Primary Healthcare",
          "مراقبت‌های اولیه و سلامت شهری",
          "Hospital Cost-Benefit Analysis",
          "تحلیل هزینه ـ فایده بیمارستانی"
        ],
        "sameAs": [
          SITE_CONFIG.links.orcid,
          SITE_CONFIG.links.googleScholar,
          SITE_CONFIG.links.elmnet,
          SITE_CONFIG.links.researchGate,
          SITE_CONFIG.links.wikidata,
          SITE_CONFIG.links.linkedin,
          SITE_CONFIG.links.github
        ]
      }
    ]
  };

  return JSON.stringify(schemaGraph, null, 2);
};
