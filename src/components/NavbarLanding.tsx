"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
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
  "inline-flex items-center justify-center whitespace-nowrap rounded-full border border-accent/70 bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-secondary hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function NavbarLanding({ authCta = defaultAuthCta }: { authCta?: AuthCta }) {
  const { navigation } = useGlobalSettings();
  const { t, language, toggleLanguage } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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
        scrolled ? "bg-white shadow-sm" : "bg-white"
      }`}
    >
      <div className="w-full max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="font-serif text-xl font-bold tracking-tight text-black"
        >
          {t.nav.logo}
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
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
                    className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-gray-700 hover:text-black rounded-full hover:bg-gray-100 transition-colors"
                  >
                    {translateNav(item.label)}
                    <IconChevronDown size={14} className="opacity-70 group-hover:rotate-180 transition-transform" />
                  </Link>
                  <div 
                    className="absolute top-full mt-2 w-56 bg-white border border-gray-100 shadow-xl rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2 flex flex-col z-50"
                    dir={language === "ar" ? "rtl" : "ltr"}
                    style={{ [language === "ar" ? "right" : "left"]: 0 }}
                  >
                    {courseLinks.map((course) => (
                      <Link
                        key={course.href}
                        href={course.href}
                        className={`px-4 py-2 text-sm text-gray-600 hover:text-black hover:bg-gray-50 transition-colors ${language === 'ar' ? 'text-right' : 'text-start'}`}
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
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-black rounded-full hover:bg-gray-100 transition-colors"
            >
              {translateNav(item.label)}
            </Link>
            );
          })}
          <Link
            href="/explore"
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-black rounded-full hover:bg-gray-100 transition-colors"
          >
            Explore Courses
          </Link>
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1 text-sm font-semibold text-gray-700 hover:text-black transition-colors px-2 py-2"
          >
            <IconLanguage size={18} />
            {t.nav.language}
          </button>
          <Link href="#contact-cta" className="btn-accent text-sm">
            {t.nav.startTrial}
          </Link>
          <Link href={authCta.href} className={authCtaClass}>
            {authCta.navLabel}
          </Link>
        </div>

        {/* Mobile toggle */}
        <div className="lg:hidden flex items-center gap-3">
          <button
            onClick={toggleLanguage}
            className="text-sm font-semibold text-gray-700 p-2"
          >
            {t.nav.language}
          </button>
          <button
            className="p-2 rounded-md"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <IconX size={22} /> : <IconMenu2 size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div 
          className="lg:hidden bg-white border-t border-gray-100 px-6 py-4 flex flex-col gap-3 max-h-[80vh] overflow-y-auto"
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
                  <span className={`text-sm font-medium text-gray-900 py-2 ${language === 'ar' ? 'text-right' : ''}`}>
                    {translateNav(item.label)}
                  </span>
                  <div className={`flex flex-col gap-2 ${language === 'ar' ? 'pr-4 border-r-2 mr-2' : 'pl-4 border-l-2 ml-2'} border-gray-100`}>
                    {courseLinks.map((course) => (
                      <Link
                        key={course.href}
                        href={course.href}
                        onClick={() => setMobileOpen(false)}
                        className={`text-sm font-medium text-gray-500 hover:text-gray-900 py-1 ${language === 'ar' ? 'text-right' : ''}`}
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
                className={`text-sm font-medium text-gray-700 py-2 ${language === 'ar' ? 'text-right' : ''}`}
              >
                {translateNav(item.label)}
              </Link>
            );
          })}
          <Link
            href="/explore"
            onClick={() => setMobileOpen(false)}
            className={`text-sm font-medium text-gray-700 py-2 ${language === 'ar' ? 'text-right' : ''}`}
          >
            Explore Courses
          </Link>
          <div className="mt-2 flex flex-col gap-3 border-t border-gray-100 pt-4">
            <Link
              href={authCta.href}
              className={`${authCtaClass} w-full py-3 text-center`}
              onClick={() => setMobileOpen(false)}
            >
              {authCta.navLabel}
            </Link>
            <Link href="#contact-cta" className="btn-accent text-sm text-center" onClick={() => setMobileOpen(false)}>
              {t.nav.startTrial}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
