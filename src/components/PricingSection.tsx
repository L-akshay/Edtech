"use client";
import Link from "next/link";
import { useLanguage } from "@/providers/LanguageProvider";
import { useState } from "react";

const CheckIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M4.16666 10L8.33332 14.1667L15.8333 5.83334"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PlusIcon = ({ isOpen }: { isOpen: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    className={`transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
  >
    <path
      d="M8 1V15M1 8H15"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

// Decorative Islamic-inspired Star Pattern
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

export default function PricingSection({ showFull = true }: { showFull?: boolean }) {
  const { t, language } = useLanguage();
  const isAr = language === "ar";
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // Theme Colors
  // Primary Dark (Deep Forest Green): #0F3E30
  // Primary Light (Warm Ivory): #FCFAF8
  // Accent Gold: #D4AF37 or #D9B368

  return (
    <div className="w-full bg-[#fcfaf8] text-[#1a1a1a]">
      {/* Main Pricing Section */}
      <section className="py-24 px-6 relative overflow-hidden" id="pricing">
        <div className="absolute inset-0 text-[#0f3e30]">
          <PatternBackground />
        </div>
        
        <div className="max-w-[1200px] mx-auto relative z-10">
          {/* Header */}
          <div className="text-center mb-20">
            <span className="inline-block px-4 py-1.5 rounded-full bg-[#0f3e30]/10 text-[#0f3e30] text-xs font-bold tracking-widest uppercase mb-6 border border-[#0f3e30]/20">
              {t.pricing.badge}
            </span>
            <h2 className="font-serif text-[2.5rem] sm:text-[3.5rem] font-medium text-[#0f3e30] leading-tight mb-6">
              {t.pricing.title}
            </h2>
            <p className="text-gray-600 text-lg sm:text-xl max-w-[600px] mx-auto font-sans leading-relaxed">
              {t.pricing.subtitle}
            </p>
          </div>

          {/* Pricing Grid */}
          <div 
            dir={isAr ? "rtl" : "ltr"}
            className="flex flex-wrap justify-center gap-6 items-stretch"
          >
            {t.pricing.plans.map((plan: any, i: number) => (
              <div
                key={i}
                className={`relative rounded-[2rem] p-8 flex flex-col transition-all duration-300 w-full md:w-[45%] lg:w-[31%] ${
                  plan.popular 
                    ? "bg-[#0f3e30] text-white shadow-2xl scale-105 z-20 border border-[#1a5241]" 
                    : "bg-white text-gray-900 border border-gray-200 hover:border-[#d9b368] hover:shadow-xl z-10"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#d9b368] text-[#0f3e30] text-[11px] font-bold uppercase tracking-widest px-6 py-2 rounded-full whitespace-nowrap shadow-md">
                    {plan.label}
                  </div>
                )}

                <div className="mb-8 mt-2">
                  <h3 className={`text-2xl font-serif font-semibold mb-2 ${plan.popular ? "text-white" : "text-[#0f3e30]"}`}>
                    {plan.name}
                  </h3>
                  {!plan.popular && (
                    <p className="text-xs font-sans text-gray-500 mb-4 uppercase tracking-wider font-medium">{plan.label}</p>
                  )}
                  <div className={`flex items-baseline gap-2 mt-6 ${isAr ? "flex-row-reverse" : ""}`}>
                    <span className="text-4xl font-serif font-semibold">{plan.price}</span>
                    <span className={`text-sm font-sans ${plan.popular ? "text-white/70" : "text-gray-500"}`}>{plan.period}</span>
                  </div>
                  <p className={`text-sm mt-4 font-sans leading-relaxed h-10 overflow-hidden ${plan.popular ? "text-white/80" : "text-gray-600"}`}>
                    {plan.description}
                  </p>
                </div>

                <div className={`w-full h-px mb-8 ${plan.popular ? "bg-white/15" : "bg-gray-100"}`} />

                <ul className="flex flex-col gap-4 mb-10 flex-1">
                  {plan.features.map((feature: string, j: number) => (
                    <li key={j} className={`flex items-start gap-3 text-sm font-sans ${isAr ? "flex-row-reverse text-right" : "text-left"}`}>
                      <span className={`mt-0.5 flex-shrink-0 ${plan.popular ? "text-[#d9b368]" : "text-[#0f3e30]"}`}>
                        <CheckIcon />
                      </span>
                      <span className={plan.popular ? "text-gray-100 font-medium" : "text-gray-700 font-medium"}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="#contact-cta"
                  className={`block w-full text-center py-4 rounded-full text-sm font-bold transition-all duration-300 ${
                    plan.popular
                      ? "bg-[#d9b368] text-[#0f3e30] hover:bg-[#c29c50] shadow-lg shadow-[#d9b368]/20"
                      : "bg-[#0f3e30] text-white hover:bg-[#0a2b21] shadow-md shadow-[#0f3e30]/10"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>

          {/* Teacher Surcharge Note (If exists in translation) */}
          {t.pricing.teacherSurchargeTitle && (
            <div className={`mt-20 p-6 rounded-2xl bg-white border border-gray-200 shadow-sm max-w-[800px] mx-auto ${isAr ? "text-right" : "text-left"}`}>
              <h4 className="font-serif text-lg mb-2 flex items-center gap-2 font-medium text-[#0f3e30]">
                <span className="text-[#d9b368] text-xl">✦</span> {t.pricing.teacherSurchargeTitle}
              </h4>
              <p className="text-sm text-gray-600 font-sans leading-relaxed">
                {t.pricing.teacherSurchargeText}
              </p>
            </div>
          )}

          {t.pricing.guarantee && (
            <p className="mt-8 text-center text-sm text-gray-500 font-sans font-medium">
              {t.pricing.guarantee}
            </p>
          )}
        </div>
      </section>

      {showFull && (
        <>
          {/* Discounts Section (If exists) */}
          {t.pricing.discounts && t.pricing.discounts.length > 0 && (
            <section className="py-20 bg-white border-y border-gray-100">
              <div className="max-w-[1200px] mx-auto px-6">
                <div className="text-center mb-16">
                  <h2 className="font-serif text-3xl mb-4 text-[#0f3e30]">{t.pricing.discountsTitle}</h2>
                  <div className="w-16 h-1 bg-[#d9b368] mx-auto rounded-full" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {t.pricing.discounts.map((discount: any, i: number) => (
                    <div 
                      key={i} 
                      className={`bg-[#fcfaf8] p-8 rounded-2xl border border-gray-100 hover:border-[#d9b368]/30 hover:shadow-md transition-all ${isAr ? "text-right" : "text-left"}`}
                    >
                      <div className="text-2xl font-serif font-semibold text-[#0f3e30] mb-3">{discount.value}</div>
                      <h3 className="font-sans font-bold text-sm mb-3 text-gray-900">{discount.title}</h3>
                      <p className="text-sm text-gray-600 leading-relaxed font-sans">{discount.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* What's Included Section */}
          <section className="py-24 bg-[#0f3e30] text-white relative overflow-hidden">
             <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#1a5241] rounded-full blur-[100px] opacity-50 -mr-64 -mt-64" />
             <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[#d9b368]/20 rounded-full blur-[120px] opacity-40 -ml-64 -mb-64" />
            
            <div className="max-w-[1000px] mx-auto px-6 relative z-10">
              <div className={`flex flex-col md:flex-row items-center gap-16 ${isAr ? "md:flex-row-reverse" : ""}`}>
                <div className={`flex-1 ${isAr ? "text-right" : "text-left"}`}>
                  <h2 className="font-serif text-[2.5rem] mb-10 leading-tight">{t.pricing.includedTitle}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                    {t.pricing.includedItems.map((item: string, i: number) => (
                      <div key={i} className={`flex items-center gap-4 ${isAr ? "flex-row-reverse" : ""}`}>
                        <div className="w-6 h-6 rounded-full bg-[#d9b368]/20 flex items-center justify-center flex-shrink-0">
                          <div className="w-2.5 h-2.5 rounded-full bg-[#d9b368]" />
                        </div>
                        <span className="text-base font-sans text-white/90 font-medium">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex-shrink-0 w-64 h-64 rounded-full border-2 border-[#d9b368]/30 flex items-center justify-center relative bg-[#1a5241]/40 shadow-2xl backdrop-blur-sm">
                   <span className="font-serif text-7xl text-[#d9b368] opacity-80">✦</span>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ Section */}
          <section className="py-24 px-6 bg-[#fcfaf8]">
            <div className="max-w-[800px] mx-auto">
              <div className="text-center mb-16">
                <span className="text-[#d9b368] font-bold tracking-widest uppercase text-sm mb-4 block">Answers</span>
                <h2 className={`font-serif text-[2.5rem] text-[#0f3e30]`}>{t.pricing.faqTitle}</h2>
              </div>
              
              <div className="flex flex-col gap-4">
                {t.pricing.faqs.map((faq: any, i: number) => (
                  <div 
                    key={i} 
                    className="border border-gray-200 rounded-2xl overflow-hidden bg-white hover:border-gray-300 transition-all duration-300 shadow-sm"
                  >
                    <button
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                      className={`w-full flex items-center justify-between p-6 gap-4 text-left transition-colors ${isAr ? "flex-row-reverse text-right" : "text-left"}`}
                    >
                      <span className="font-sans font-semibold text-[#0f3e30] text-lg">{faq.question}</span>
                      <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${openFaq === i ? 'bg-[#0f3e30] text-white' : 'bg-gray-100 text-[#0f3e30]'}`}>
                        <PlusIcon isOpen={openFaq === i} />
                      </span>
                    </button>
                    <div 
                      className={`transition-all duration-300 ease-in-out overflow-hidden ${
                        openFaq === i ? "max-h-64 opacity-100" : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className={`p-6 pt-0 font-sans text-base text-gray-600 leading-relaxed ${isAr ? "text-right" : "text-left"}`}>
                        {faq.answer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Bottom CTA Section */}
          <section className="py-24 px-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#0f3e30] to-[#0a2b21] z-0" />
            <div className="absolute inset-0 text-white/5 z-0">
              <PatternBackground />
            </div>
            
            <div className="max-w-[800px] mx-auto text-center relative z-10">
              <h2 className="font-serif text-[2.5rem] sm:text-[3.5rem] font-medium text-white mb-8 leading-tight">
                {t.pricing.ctaTitle}
              </h2>
              <p className="text-white/80 text-xl mb-12 font-sans max-w-[600px] mx-auto leading-relaxed">
                {t.pricing.ctaDescription}
              </p>
              <Link
                href="#contact-cta"
                className="inline-flex items-center justify-center bg-[#d9b368] text-[#0f3e30] px-10 py-5 rounded-full text-lg font-bold hover:bg-[#c29c50] transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1"
              >
                {t.pricing.ctaButton}
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}



