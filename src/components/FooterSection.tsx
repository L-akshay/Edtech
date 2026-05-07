"use client";
import Link from "next/link";
import { useLanguage } from "@/providers/LanguageProvider";

function FooterSection() {
  const { t } = useLanguage();

  const footerLinks = {
    [t.footer.learn]: [
      { label: t.footer.quranReading, href: "/courses/quran-reading" },
      { label: t.footer.tajweedRules, href: "/courses/tajweed" },
      { label: t.footer.quranMemorization, href: "/courses/quran-memorization" },
      { label: t.footer.islamicStudies, href: "/courses/language-courses" },
    ],
    [t.footer.company]: [
      { label: t.footer.aboutUs, href: "/about" },
      { label: t.footer.contactUs, href: "/contact" },
      { label: t.footer.pricing, href: "/pricing" },
    ],
    [t.footer.support]: [
      { label: t.footer.privacyPolicy, href: "/privacy" },
      { label: t.footer.termsOfUse, href: "/terms" },
      { label: t.footer.faq, href: "#faqs" },
    ],
  };

  return (
    <footer className="bg-black text-white">
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        <div 
          className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10"
          dir={useLanguage().language === "ar" ? "rtl" : "ltr"}
        >
          {/* Brand */}
          <div className={`flex flex-col gap-4 ${useLanguage().language === 'ar' ? 'text-right' : ''}`}>
            <span className="font-serif text-xl font-bold">
              {t.nav.logo}
            </span>
            <p className="text-sm text-gray-400 leading-relaxed">
              {t.footer.description}
            </p>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div key={group} className={`flex flex-col gap-3 ${useLanguage().language === 'ar' ? 'text-right' : ''}`}>
              <span className="text-sm font-semibold text-white">{group}</span>
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

      </div>
    </footer>
  );
}

export default FooterSection;
