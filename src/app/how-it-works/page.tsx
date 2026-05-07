"use client";
import React from "react";
import Link from "next/link";
import { NavbarLanding } from "@/components/NavbarLanding";
import FooterSection from "@/components/FooterSection";
import { useLanguage } from "@/providers/LanguageProvider";

const CheckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PatternBackground = () => (
  <svg width="100%" height="100%" className="absolute inset-0 opacity-[0.03] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="islamic-pattern" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
        <path d="M30 0L35 25L60 30L35 35L30 60L25 35L0 30L25 25L30 0Z" fill="currentColor"/>
      </pattern>
    </defs>
    <rect x="0" y="0" width="100%" height="100%" fill="url(#islamic-pattern)" />
  </svg>
);

export default function HowItWorksPage() {
  const { t, language } = useLanguage();
  const isAr = language === "ar";
  const data = t.howItWorksPage;

  if (!data) return null;

  return (
    <div className="w-full min-h-screen bg-[#fcfaf8] text-[#1a1a1a]">
      <NavbarLanding />

      <main className="pt-24 md:pt-32 pb-0">
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 px-6 bg-[#0f3e30] text-white">
          <div className="absolute inset-0 opacity-10">
            <PatternBackground />
          </div>
          <div className="max-w-[800px] mx-auto text-center relative z-10">
            <h1 className="font-serif text-[2.5rem] md:text-[4rem] leading-tight mb-6 text-white font-medium">
              {data.hero.title}
            </h1>
            <p className="text-lg md:text-xl text-white/80 max-w-[600px] mx-auto mb-10 font-sans leading-relaxed">
              {data.hero.subtitle}
            </p>
            <Link
              href="#contact-cta"
              className="inline-flex items-center justify-center bg-[#d9b368] text-[#0f3e30] px-10 py-4 rounded-full text-lg font-bold hover:bg-[#c29c50] transition-all shadow-xl hover:-translate-y-1"
            >
              {data.hero.cta}
            </Link>
          </div>
        </section>

        {/* Steps Section */}
        <section className="py-24 px-6 relative">
          <div className="max-w-[1200px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#0f3e30] mb-4">
                {data.stepsTitle}
              </h2>
              <div className="w-16 h-1 bg-[#d9b368] mx-auto rounded-full" />
            </div>

            <div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
              dir={isAr ? "rtl" : "ltr"}
            >
              {data.steps.map((step: any, idx: number) => (
                <div 
                  key={idx}
                  className={`bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#d9b368]/30 transition-all relative ${isAr ? "text-right" : "text-left"}`}
                >
                  <div className={`w-12 h-12 rounded-2xl bg-[#0f3e30]/5 text-[#0f3e30] flex items-center justify-center font-serif text-2xl font-bold mb-6 ${isAr ? "ml-auto" : "mr-auto"}`}>
                    {idx + 1}
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#0f3e30] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600 font-sans text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Parents Choose Us */}
        <section className="py-24 px-6 bg-[#f5f1ea] border-y border-[#eae0d5]">
          <div className="max-w-[1000px] mx-auto">
            <div className="text-center mb-16">
              <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#0f3e30] mb-4">
                {data.whyTitle}
              </h2>
            </div>
            
            <div 
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
              dir={isAr ? "rtl" : "ltr"}
            >
              {data.whyItems.map((item: string, idx: number) => (
                <div 
                  key={idx}
                  className={`flex items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm ${isAr ? "flex-row-reverse text-right" : "text-left"}`}
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#d9b368]/20 text-[#d9b368] flex items-center justify-center">
                    <CheckIcon />
                  </div>
                  <span className="font-sans font-medium text-gray-800 text-sm md:text-base">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="py-24 px-6 relative overflow-hidden bg-white">
          <div className="max-w-[800px] mx-auto text-center relative z-10">
            <h2 className="font-serif text-[2.5rem] sm:text-[3.5rem] font-medium text-[#0f3e30] mb-6 leading-tight">
              {data.cta.title}
            </h2>
            <p className="text-gray-600 text-lg mb-10 font-sans max-w-[500px] mx-auto leading-relaxed">
              {data.cta.description}
            </p>
            <Link
              href="#contact-cta"
              className="inline-flex items-center justify-center bg-[#0f3e30] text-white px-10 py-5 rounded-full text-lg font-bold hover:bg-[#0a2b21] transition-all shadow-xl hover:-translate-y-1"
            >
              {data.cta.button}
            </Link>
          </div>
        </section>
      </main>

      <FooterSection />
    </div>
  );
}
