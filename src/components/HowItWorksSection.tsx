"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Divider } from "./Divider";

const stepsData = [
  {
    image: "/how-it-works/assessment.png",
    imageAlt: "A tutor on a video call",
    icon: (
      <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 3C8 3 3 8 3 14s5 11 11 11 11-5 11-11S20 3 14 3z" stroke="currentColor" strokeWidth="1.6" fill="none"/>
        <path d="M14 9v5l3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    image: "/how-it-works/programme.png",
    imageAlt: "A personalised curriculum plan",
    icon: (
      <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <rect x="5" y="4" width="18" height="20" rx="2" stroke="currentColor" strokeWidth="1.6"/>
        <path d="M9 10h10M9 14h10M9 18h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    image: "/how-it-works/instructor.png",
    imageAlt: "A certified Quran instructor",
    icon: (
      <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <circle cx="14" cy="10" r="4" stroke="currentColor" strokeWidth="1.6"/>
        <path d="M6 24c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    image: "/how-it-works/sessions.png",
    imageAlt: "A live one-on-one learning session",
    icon: (
      <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <rect x="3" y="6" width="22" height="16" rx="2" stroke="currentColor" strokeWidth="1.6"/>
        <path d="M3 11h22" stroke="currentColor" strokeWidth="1.6"/>
        <path d="M8 3v3M20 3v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    image: "/how-it-works/support.png",
    imageAlt: "Practice materials and feedback",
    icon: (
      <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <path d="M5 14l5 5L23 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    image: "/how-it-works/assessment-monthly.png",
    imageAlt: "A monthly progress chart",
    icon: (
      <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 20l4-6 4 4 4-8 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="3" y="4" width="22" height="20" rx="2" stroke="currentColor" strokeWidth="1.6"/>
      </svg>
    ),
  },
  {
    image: "/how-it-works/accountability.png",
    imageAlt: "Long-term progress and community",
    icon: (
      <svg viewBox="0 0 28 28" fill="none" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 4C8.5 4 4 8.5 4 14s4.5 10 10 10 10-4.5 10-10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
        <path d="M20 4v6h-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

// ── Image panel shown on the vacant side ──────────────────────────────────────
function StepImage({
  src,
  alt,
  align,
}: {
  src: string;
  alt: string;
  align: "left" | "right";
}) {
  return (
    <div
      className={`flex-1 flex ${
        align === "right" ? "justify-start pl-38" : "justify-end pr-38"
      }`}
    >
      <div className="relative w-[280px] xl:w-[320px] aspect-[4/3] rounded-2xl overflow-hidden border border-[#e5e5e5] bg-[#f7f7f7]">
        <Image 
          // style={{ height: "auto" }} 
          src={src}
          alt={alt}
          width={600}
          height={450}
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      </div>
    </div>
  );
}

// ── Step row (desktop alternating layout) ─────────────────────────────────────
function StepRow({
  step,
  index,
  onVisible,
}: {
  step: any;
  index: number;
  onVisible: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const isRight = index % 2 !== 0; // card on right → image on left, and vice-versa

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          onVisible(index);
        }
      },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [index, onVisible]);

  return (
    <div
      ref={ref}
      className={`flex items-center gap-0 transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${index * 60}ms` }}
    >
      {/* ── Left side ── */}
      <div className="flex-1 flex justify-end">
        {isRight ? (
          // Card is on the right → image fills the left
          <StepImage src={step.image} alt={step.imageAlt} align="right" />
        ) : (
          // Card is on the left
          <div className="flex justify-end pr-4 w-full">
            <StepCard step={step} align="right" />
          </div>
        )}
      </div>

      {/* ── Centre spine node ── */}
      <div className="flex flex-col items-center mx-2 flex-shrink-0">
        <div className="relative z-10 p-3">
          <div
            className="relative flex h-9 w-9 items-center justify-center bg-white"
            style={{ border: "0.5px solid rgba(0,0,0,0.5)" }}
          >
            <div
              className="absolute inset-[-5px]"
              style={{
                border: "0.5px solid rgba(0,0,0,0.5)",
                transform: "rotate(45deg)",
              }}
            />
            <span className="text-black">{step.icon}</span>
          </div>
        </div>
      </div>

      {/* ── Right side ── */}
      <div className="flex-1 flex justify-start">
        {isRight ? (
          // Card is on the right
          <div className="pl-4 w-full">
            <StepCard step={step} align="left" />
          </div>
        ) : (
          // Card is on the left → image fills the right
          <StepImage src={step.image} alt={step.imageAlt} align="left" />
        )}
      </div>
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
function StepCard({
  step,
  align,
}: {
  step: any;
  align: "left" | "right";
}) {
  const { language } = useLanguage();
  return (
    <div
      dir={language === "ar" ? "rtl" : "ltr"}
      className={`bg-white border border-[#ebebeb] rounded-2xl p-6 w-full max-w-[380px] ${
        align === "right" ? "ml-auto" : "mr-auto"
      } ${language === 'ar' ? 'text-right' : ''}`}
    >
      <div className={`flex items-center gap-3 mb-3 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
        <span className="text-xs font-bold tracking-widest text-gray-300 uppercase">
          {step.number}
        </span>
        <span className="text-xs font-semibold text-gray-400 bg-[#f5f5f5] px-2.5 py-1 rounded-full">
          {step.label}
        </span>
      </div>
      <h3 className="font-sans font-semibold text-base text-black mb-2 leading-snug">
        {step.title}
      </h3>
      <p className="text-sm text-gray-500 leading-relaxed">{step.description}</p>
    </div>
  );
}

// ── Scroll-driven spine line ───────────────────────────────────────────────────
function VerticalTimeline() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [fillPct, setFillPct] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const windowH = window.innerHeight;
      const start = windowH * 0.75;
      const end = -(rect.height - windowH * 0.5);
      const total = start - end;
      const current = start - rect.top;
      setFillPct(Math.min(Math.max(current / total, 0), 1));
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      ref={trackRef}
      className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-[2px] bg-[#ebebeb]"
    >
      <div
        className="absolute top-0 left-0 w-full bg-black origin-top"
        style={{ height: `${fillPct * 100}%`, transition: "height 0.08s linear" }}
      />
    </div>
  );
}

import { useLanguage } from "@/providers/LanguageProvider";

// ── Section ───────────────────────────────────────────────────────────────────
export default function HowItWorks() {
  const [, setActiveCount] = useState(0);
  const handleVisible = (i: number) =>
    setActiveCount((prev) => Math.max(prev, i + 1));
  const { t } = useLanguage();

  const steps = t.howItWorks.steps.map((step, i) => ({
    ...step,
    number: `0${i + 1}`,
    ...stepsData[i]
  }));

  return (
    <section className="py-10 px-6" id="howitworks">
      <div className="max-w-[1100px] mx-auto">
        {/* Header */}
        <div className="text-center mb-20">
          <div className="flex items-center justify-center">
            <Image 
  style={{ height: "auto" }}  src="/bismillah.png" alt="Bismillah" className="w-64 sm:w-80" width={320} height={80} />
          </div>
          <h2 className="font-serif text-[2.4rem] sm:text-[3.2rem] font-normal text-black mb-5 leading-tight">
            {t.howItWorks.title}
          </h2>
          <Divider/>
          <p className="text-gray-500 text-lg max-w-[520px] mx-auto leading-relaxed">
            {t.howItWorks.subtitle}
          </p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Spine — desktop only */}
          <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-5 bottom-5">
            <VerticalTimeline />
          </div>

          <div className="flex flex-col gap-10">
            {steps.map((step, i) => (
              <div key={i}>
                {/* ── Mobile layout ── */}
                <div className="md:hidden flex items-start gap-4">
                  <div className="flex flex-col items-center gap-1 flex-shrink-0">
                    <div className="relative z-10 p-3">
                      <div
                        className="relative flex h-9 w-9 items-center justify-center bg-white"
                        style={{ border: "0.5px solid rgba(0,0,0,0.25)" }}
                      >
                        <div
                          className="absolute inset-[-5px]"
                          style={{
                            border: "0.5px solid rgba(0,0,0,0.25)",
                            transform: "rotate(45deg)",
                          }}
                        />
                        <span className="text-black">{step.icon}</span>
                      </div>
                    </div>
                    {i < steps.length - 1 && (
                      <div className="w-[2px] h-8 bg-[#e5e5e5]" />
                    )}
                  </div>
                  <div className="pb-2 flex-1">
                    {/* Image above text on mobile */}
                    <div className="mb-3 rounded-xl overflow-hidden border border-[#e5e5e5] bg-[#f7f7f7] aspect-[16/9] relative">
                      <Image 
                        src={step.image}
                        alt={step.imageAlt}
                        width={600}
                        height={450}
                        className="absolute inset-0 w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-bold tracking-widest text-gray-300 uppercase">
                        {step.number}
                      </span>
                      <span className="text-xs font-semibold text-gray-400 bg-[#f0f0f0] px-2 py-0.5 rounded-full">
                        {step.label}
                      </span>
                    </div>
                    <h3 className="font-sans font-semibold text-base text-black mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>

                {/* ── Desktop layout ── */}
                <div className="hidden md:block">
                  <StepRow step={step} index={i} onVisible={handleVisible} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
