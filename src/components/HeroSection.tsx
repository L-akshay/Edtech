"use client";
import { useState } from "react";
import type { HeroContent } from "@/lib/home";
import { useLanguage } from "@/providers/LanguageProvider";
import Image from "next/image";
import Link from "next/link";

type AuthCta = {
  href: string;
  heroLabel: string;
};

const defaultAuthCta: AuthCta = {
  href: "/login",
  heroLabel: "Login to Dashboard",
};

function HeroSection({
  content,
  authCta = defaultAuthCta,
}: {
  content: HeroContent;
  authCta?: AuthCta;
}) {
  const { t, language } = useLanguage();
  const headline = t.hero.headline || content.headline;
  const subheadline = t.hero.subheadline || content.subheadline;

  const [enrollFor, setEnrollFor] = useState<"myself" | "child">("myself");

  return (
    <section className="relative w-full min-h-screen overflow-hidden pb-5">
      {/* Looping background video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        src="/hero-section.mp4"
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/55" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 text-center pt-16">
        <div className="max-w-[860px] w-full mx-auto">

          {/* Bismillah */}
          <div className="flex items-center justify-center mb-6">
            <Image
              style={{ height: "auto" }}
              src="/bismillah.png"
              alt="Bismillah"
              className="w-64 sm:w-80 brightness-0 invert opacity-90"
              width={320}
              height={80}
            />
          </div>

          {/* Headline */}
          <h1 className="font-serif text-[2.6rem] sm:text-[3.2rem] lg:text-[4.2rem] font-normal leading-[1.08] tracking-tight text-white mb-6 whitespace-pre-line">
            {headline}
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-white/80 max-w-[580px] mx-auto mb-10 leading-relaxed">
            {subheadline}
          </p>

          {/* ── Enrollment widget ── */}
          <div className="flex flex-col items-center gap-3">
            {/* Pill row */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center bg-white rounded-full overflow-hidden shadow-xl w-full max-w-[560px]">

              <span 
                dir={language === "ar" ? "rtl" : "ltr"}
                className={`px-5 py-4 text-sm font-semibold text-gray-500 whitespace-nowrap border-b sm:border-b-0 sm:border-r border-gray-200 text-center ${language === 'ar' ? 'text-right' : 'sm:text-left'}`}
              >
                {t.hero.enrollFor}
              </span>

              {/* Radio options */}
              <div 
                dir={language === "ar" ? "rtl" : "ltr"}
                className="flex items-center justify-center gap-6 px-5 py-4 flex-1"
              >
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="enrollFor"
                    value="myself"
                    checked={enrollFor === "myself"}
                    onChange={() => setEnrollFor("myself")}
                    className="w-4 h-4 accent-black cursor-pointer"
                  />
                  <span className="text-sm font-medium text-gray-700">{t.hero.mySelf}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="enrollFor"
                    value="child"
                    checked={enrollFor === "child"}
                    onChange={() => setEnrollFor("child")}
                    className="w-4 h-4 accent-black cursor-pointer"
                  />
                  <span className="text-sm font-medium text-gray-700">{t.hero.myChild}</span>
                </label>
              </div>

              {/* CTA button */}
              <Link
                href={`/#contact-cta?for=${enrollFor}`}
                className="bg-black text-white text-sm font-bold px-8 py-4 hover:bg-black/80 transition-colors whitespace-nowrap text-center sm:rounded-r-full"
              >
                {t.hero.startNow}
              </Link>
            </div>

            {/* Trust line */}
            <p className="text-white/50 text-xs">
              {t.hero.trustLine}
            </p>

            <Link
              href={authCta.href}
              className="mt-2 inline-flex items-center justify-center rounded-full border border-accent/70 bg-white/10 px-6 py-3 text-sm font-bold text-white shadow-lg backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              {authCta.heroLabel}
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}

export default HeroSection;
