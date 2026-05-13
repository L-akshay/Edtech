"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/providers/LanguageProvider";

function FooterSection() {
  const { t, language } = useLanguage();
  const isArabic = language === "ar";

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
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <div
          className="grid grid-cols-1 gap-10 border-b border-white/10 pb-10 md:grid-cols-[1.25fr_0.8fr_0.8fr_0.8fr]"
          dir={isArabic ? "rtl" : "ltr"}
        >
          <div className={`flex flex-col gap-5 ${isArabic ? "text-right" : ""}`}>
            <Link href="/" className="flex items-center gap-3">
              <Image src="/favicon.png" alt="QuranLearn" width={38} height={38} />
              <span className="font-serif text-2xl font-bold">QuranLearn</span>
            </Link>
            <p className="max-w-sm text-sm leading-7 text-primary-foreground/70">
              {t.footer.description}
            </p>
            <div className="flex flex-col gap-2 text-sm text-primary-foreground/70">
              <span className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-accent" />
                Contact support
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-accent" />
                Safe private learning for families
              </span>
            </div>
          </div>

          {Object.entries(footerLinks).map(([group, links]) => (
            <div
              key={group}
              className={`flex flex-col gap-3 ${isArabic ? "text-right" : ""}`}
            >
              <span className="text-sm font-bold text-white">{group}</span>
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="text-sm text-primary-foreground/65 transition-colors hover:text-accent"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-primary-foreground/55 sm:flex-row sm:items-center sm:justify-between">
          <span>(c) 2026 QuranLearn. All rights reserved.</span>
          <span>Live Quran classes, homework, notes, and progress tracking.</span>
        </div>
      </div>
    </footer>
  );
}

export default FooterSection;
