"use client";
import { useState } from "react";
import Image from "next/image";

const differentiatorsData = [
  {
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="11" r="5" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M6 28c0-5.5 4.5-10 10-10s10 4.5 10 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 4L4 10l12 6 12-6-12-6z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M4 10v8M28 10v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M8 18c0 4 3.6 7 8 7s8-3 8-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 24l6-8 5 5 5-10 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="3" y="4" width="26" height="24" rx="2" stroke="currentColor" strokeWidth="1.8"/>
      </svg>
    ),
  },
  {
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M16 9v2M16 21v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M12 13.5c0-1.7 1.8-2.5 4-2.5s4 .8 4 2.5-2 2.5-4 2.5-4 .8-4 2.5 1.8 2.5 4 2.5 4-.8 4-2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M16 9v7l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 16l6 6L26 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

import { useLanguage } from "@/providers/LanguageProvider";

function ComparisonSection() {
  const [hovered, setHovered] = useState<number | null>(null);
  const { t, language } = useLanguage();

  const differentiators = t.comparison.items.map((item, i) => ({
    ...item,
    icon: differentiatorsData[i].icon
  }));

  return (
    <section className="px-6 py-24">
      <div className="max-w-[1100px] mx-auto">

        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center">
            <Image 
  style={{ height: "auto" }} 
              src="/quote.png"
              alt="Bismillah"
              className="w-64 sm:w-90"
              width={800}
              height={90}
            />
          </div>
          <h2 className="mb-5 font-serif text-[2.2rem] font-bold text-primary sm:text-[3rem]">
            {t.comparison.title}
          </h2>
          <p className="mx-auto max-w-[560px] text-lg leading-relaxed text-muted-foreground">
            {t.comparison.subtitle}
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {differentiators.map((item, i) => {
            const isActive = hovered === i;
            return (
              <div
                key={i}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                dir={language === "ar" ? "rtl" : "ltr"}
                className={`flex cursor-default flex-col gap-4 rounded-2xl border p-7 transition-all duration-200 ${
                  isActive
                    ? "bg-primary border-primary shadow-2xl shadow-primary/20 -translate-y-1"
                    : "premium-surface"
                } ${language === 'ar' ? 'text-right' : ''}`}
              >
                {/* Icon circle */}
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
                    isActive ? "bg-white/10" : "bg-accent/15"
                  } ${language === 'ar' ? 'mr-0 ml-auto' : ''}`}
                >
                  <span className={isActive ? "text-white" : "text-primary"}>
                    {item.icon}
                  </span>
                </div>

                {/* Title */}
                <h3
                  className={`font-sans font-semibold text-base leading-snug transition-colors duration-200 ${
                    isActive ? "text-white" : "text-primary"
                  }`}
                >
                  {item.title}
                </h3>

                {/* Description */}
                <p
                  className={`text-sm leading-relaxed transition-colors duration-200 ${
                    isActive ? "text-white/70" : "text-muted-foreground"
                  }`}
                >
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ComparisonSection;
