"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useGlobalSettings } from "@/providers/GlobalSettingsProvider";
import { useLanguage } from "@/providers/LanguageProvider";
import { IconMenu2, IconX, IconLanguage, IconChevronDown } from "@tabler/icons-react";

type AuthCta = {
  href: string;
  navLabel: string;
};

const defaultAuthCta: AuthCta = {
  href: "/login",
  navLabel: "Login",
};

const authCtaClass =
  "inline-flex items-center justify-center whitespace-nowrap rounded-full border border-accent/40 bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/15 transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:bg-[#083C2B] hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function NavbarLanding({ authCta = defaultAuthCta }: { authCta?: AuthCta }) {
  const { navigation } = useGlobalSettings();
  const { t, language, toggleLanguage } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const showTrialCta = authCta.href === "/login";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const translateNav = (label: string) => {
    const key = label.toLowerCase();
    if (key === "courses") return t.nav.courses;
    if (key === "how it works") return t.nav.howItWorks;
    if (key === "features") return t.nav.features;
    if (key === "plug and play") return t.nav.plugAndPlay;
    if (key === "pricing") return t.nav.pricing;
    if (key === "faq") return t.nav.faq;
    return label;
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-border/80 bg-white/90 shadow-sm shadow-primary/5 backdrop-blur-xl"
          : "border-b border-white/10 bg-white/80 backdrop-blur-xl"
      }`}
    >
      <div className="mx-auto flex h-18 w-full max-w-[1440px] items-center justify-between gap-5 px-5 sm:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-serif text-xl font-bold tracking-tight text-primary"
        >
          <Image src="/favicon.png" alt="QuranLearn" width={32} height={32} />
          <span className="whitespace-nowrap">QuranLearn</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex">
          {navigation.map((item) => {
            if (item.label === "Courses") {
              const courseLinks = [
                { title: t.coursesPages?.quranReading?.title || "Learn Quran Reading", href: "/courses/quran-reading" },
                { title: t.coursesPages?.tajweed?.title || "Tajweed Course", href: "/courses/tajweed" },
                { title: t.coursesPages?.quranMemorization?.title || "Quran Memorization", href: "/courses/quran-memorization" },
                { title: t.coursesPages?.qaida?.title || "Learn Qaida Online", href: "/courses/qaida" },
                { title: t.coursesPages?.languageCourses?.title || "Language Courses", href: "/courses/language-courses" },
              ];
              return (
                <div key={item.href} className="relative group">
                  <Link
                    href={item.href}
                    className="flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent/10 hover:text-primary"
                  >
                    {translateNav(item.label)}
                    <IconChevronDown size={14} className="opacity-70 group-hover:rotate-180 transition-transform" />
                  </Link>
                  <div 
                    className="absolute top-full mt-2 w-60 rounded-2xl border border-border/80 bg-white p-2 shadow-xl shadow-primary/10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 flex flex-col z-50"
                    dir={language === "ar" ? "rtl" : "ltr"}
                    style={{ [language === "ar" ? "right" : "left"]: 0 }}
                  >
                    {courseLinks.map((course) => (
                      <Link
                        key={course.href}
                        href={course.href}
                        className={`rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/10 hover:text-primary ${language === 'ar' ? 'text-right' : 'text-start'}`}
                      >
                        {course.title}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }

            return (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent/10 hover:text-primary"
            >
              {translateNav(item.label)}
            </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent/10 hover:text-primary"
          >
            <IconLanguage size={18} />
            {t.nav.language}
          </button>
          {showTrialCta && (
            <Link href="#contact-cta" className="btn-accent px-6 py-3 text-sm">
              {t.nav.startTrial}
            </Link>
          )}
          <Link href={authCta.href} className={authCtaClass}>
            {authCta.navLabel}
          </Link>
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-3 xl:hidden">
          <button
            onClick={toggleLanguage}
            className="rounded-full p-2 text-sm font-semibold text-primary"
          >
            {t.nav.language}
          </button>
          <button
            className="rounded-full border border-border/70 bg-white/80 p-2 text-primary shadow-xs"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <IconX size={22} /> : <IconMenu2 size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
          className={`xl:hidden border-t border-border/80 bg-white/95 px-6 shadow-xl shadow-primary/10 backdrop-blur-xl transition-all duration-300 ${
            mobileOpen
              ? "max-h-[82vh] opacity-100 py-4"
              : "pointer-events-none max-h-0 opacity-0 py-0"
          } flex flex-col gap-3 overflow-y-auto`}
          dir={language === "ar" ? "rtl" : "ltr"}
        >
          {navigation.map((item) => {
            if (item.label === "Courses") {
              const courseLinks = [
                { title: t.coursesPages?.quranReading?.title || "Learn Quran Reading", href: "/courses/quran-reading" },
                { title: t.coursesPages?.tajweed?.title || "Tajweed Course", href: "/courses/tajweed" },
                { title: t.coursesPages?.quranMemorization?.title || "Quran Memorization", href: "/courses/quran-memorization" },
                { title: t.coursesPages?.qaida?.title || "Learn Qaida Online", href: "/courses/qaida" },
                { title: t.coursesPages?.languageCourses?.title || "Language Courses", href: "/courses/language-courses" },
              ];
              return (
                <div key={item.href} className="flex flex-col gap-2">
                  <span className={`py-2 text-sm font-bold text-primary ${language === 'ar' ? 'text-right' : ''}`}>
                    {translateNav(item.label)}
                  </span>
                  <div className={`flex flex-col gap-2 ${language === 'ar' ? 'pr-4 border-r-2 mr-2' : 'pl-4 border-l-2 ml-2'} border-accent/25`}>
                    {courseLinks.map((course) => (
                      <Link
                        key={course.href}
                        href={course.href}
                        onClick={() => setMobileOpen(false)}
                        className={`py-1 text-sm font-medium text-muted-foreground hover:text-primary ${language === 'ar' ? 'text-right' : ''}`}
                      >
                        {course.title}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`py-2 text-sm font-semibold text-muted-foreground hover:text-primary ${language === 'ar' ? 'text-right' : ''}`}
              >
                {translateNav(item.label)}
              </Link>
            );
          })}
          <div className="mt-2 flex flex-col gap-3 border-t border-border/80 pt-4">
            <Link
              href={authCta.href}
              className={`${authCtaClass} w-full py-3 text-center`}
              onClick={() => setMobileOpen(false)}
            >
              {authCta.navLabel}
            </Link>
            {showTrialCta && (
              <Link href="#contact-cta" className="btn-accent text-center text-sm" onClick={() => setMobileOpen(false)}>
                {t.nav.startTrial}
              </Link>
            )}
          </div>
        </div>
    </header>
  );
}
