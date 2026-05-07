"use client";
import { useEffect, useRef, useState } from "react";
import { NavbarLanding } from "@/components/NavbarLanding"
import FooterSection from "@/components/FooterSection"
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/providers/LanguageProvider";

// ── Animation helpers ─────────────────────────────────────────────────────
function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true) },
      { threshold: 0.15 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
    >
      {children}
    </div>
  )
}

// ── Story section ─────────────────────────────────────────────────────────
function StorySection() {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col gap-16">
      {/* Story paragraphs with timeline */}
      <div className="relative flex flex-col gap-0">
        <div className="absolute left-[18px] top-0 bottom-0 w-[1px] bg-[#e5e5e5]" />
        {t.about.storyParagraphs.map((p, i) => (
          <FadeIn key={i} delay={i * 120}>
            <div className="flex gap-8 pb-12 last:pb-0">
              <div className="relative flex-shrink-0 w-9 flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-black border-2 border-white ring-1 ring-black mt-1 z-10" />
              </div>
              <div className="flex-1 pt-0">
                <span className="text-[10px] font-bold tracking-widest text-gray-400 uppercase block mb-2">
                  {p.label}
                </span>
                <p className="text-gray-600 text-base leading-[1.85]">{p.text}</p>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>

      <div className="flex justify-center">
        <FadeIn delay={80}>
          <Image 
    style={{ width: "auto" }}  src="/reading-room.png" alt="quran" className="rounded-md h-120 w-full object-cover" width={800} height={500} />
        </FadeIn>
      </div>
    </div>
  )
}

// ── Values grid ───────────────────────────────────────────────────────────
function ValuesGrid({ values }: { values: { title: string; body: string }[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      {values.map((v, i) => (
        <FadeIn key={i} delay={i * 80}>
          <div className="group relative border border-[#ebebeb] rounded-2xl p-7 bg-white overflow-hidden cursor-default transition-all duration-300 hover:border-black hover:shadow-lg hover:-translate-y-1">
            <div className="absolute inset-0 bg-black translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
            <h3 className="relative z-10 font-sans font-semibold text-sm text-black group-hover:text-white mb-3 transition-colors duration-300">
              {v.title}
            </h3>
            <p className="relative z-10 text-sm text-gray-500 group-hover:text-white/70 leading-relaxed transition-colors duration-300">
              {v.body}
            </p>
          </div>
        </FadeIn>
      ))}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function AboutPage() {
  const { t } = useLanguage();
  return (
    <div
      className="w-full min-h-screen"
      style={{
        backgroundImage: `
          linear-gradient(rgba(250, 250, 250, 0.7), rgba(245, 245, 245, 0.7)),
          url('/bg-pattern.png')
        `,
        backgroundRepeat: "repeat",
        backgroundSize: "auto",
      }}
    >
      <NavbarLanding />

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="flex items-center justify-center">
            <Image 
  style={{ height: "auto" }}  src="/bismillah.png" alt="Bismillah" className="w-64 sm:w-80" width={320} height={80} />
          </div>
          <h1 className="font-serif text-[2.6rem] sm:text-[3.6rem] font-normal text-black leading-tight mb-7 whitespace-pre-wrap">
            {t.about.title}
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed max-w-[700px] mx-auto">
            {t.about.subtitle}
          </p>

          <div className="mt-14">
            <Image 
  style={{ height: "auto" }}  src="/quran.png" alt="quran" className="rounded-md h-[450px] w-full object-cover" width={900} height={400} />
          </div>
        </div>
      </section>

      <main className="px-6">
        <div className="max-w-[860px] mx-auto">

          {/* ── Our Story ─────────────────────────────────────────────── */}
          <section className="py-20">
            <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-10">
              {t.about.storyHeading}
            </p>
            <StorySection />
          </section>

          {/* ── Mission ───────────────────────────────────────────────── */}
          <section className="py-20">
            {/* Two-column: text left, image right on md+ */}
            <div className="flex flex-col md:flex-row gap-10 md:gap-14 items-center">
              <div className="flex-1">
                <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-6">
                  {t.about.missionHeading}
                </p>
                <p className="font-serif text-[1.7rem] sm:text-[2.2rem] font-normal text-black leading-snug">
                  {t.about.missionText}
                </p>
              </div>

              <div className="w-full md:w-[300px] lg:w-[360px] flex-shrink-0">            
                <Image 
  style={{ height: "auto" }}  src="/quran-reading.jpg" alt="quran" className="rounded-md h-70 w-full object-cover" width={1000} height={800} />
              </div>
            </div>
          </section>

          {/* ── Values ────────────────────────────────────────────────── */}
          <section className="py-10">
            <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-12">
              {t.about.valuesHeading}
            </p>
            <ValuesGrid values={t.about.values} />

            <div className="mt-12 flex items-center justify-center">
              <FadeIn>  
                <Image 
  style={{ height: "auto" }}  src="/mosque.png" alt="quran"  width={1000} height={100} className="rounded-md h-[450px] w-full object-cover" />
              </FadeIn>
            </div>
          </section>

          {/* ── Teaching Approach ─────────────────────────────────────── */}
          <section className="py-20">
            <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-12">
              {t.about.approachHeading}
            </p>

            <div className="py-10 flex justify-center">
            <FadeIn>
              <Image 
  style={{ height: "auto" }}  src="/islamic-studies.jpg" alt="quran" className="rounded-md h-110 w-full object-cover" width={1000} height={600} />
            </FadeIn>
            </div>

            <div className="flex flex-col gap-10">
              {t.about.approach.map((a, i) => (
                <div key={i} className="flex gap-6 items-start">
                  <div className="relative z-10 flex-shrink-0">
                    <div
                      className="relative flex h-9 w-9 items-center justify-center bg-white"
                      style={{ border: "0.5px solid rgba(0,0,0,0.25)" }}
                    >
                      <div
                        className="absolute inset-[-5px] transition-colors duration-300"
                        style={{
                          border: "0.5px solid rgba(0,0,0,0.25)",
                          transform: "rotate(45deg)",
                        }}
                      />
                      <span className="text-[11px] tracking-widest text-black/80">{i + 1}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-sans font-semibold text-sm text-black mb-2">{a.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{a.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── Instructor Standards ───────────────────────────────────── */}
          <section className="py-20">
            {/* Two-column: image left, text right on md+ */}
            <div className="flex flex-col-reverse md:flex-row gap-10 md:gap-14 items-center">

              <div className="w-full md:w-[300px] lg:w-[360px] flex-shrink-0">
                <Image 
  style={{ height: "auto" }}  src="/how-it-works/assessment.png" alt="quran" className="rounded-md h-100 w-full object-cover" width={1000} height={600} />
              </div>

              <div className="flex-1">
                <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-6">
                  {t.about.standardsHeading}
                </p>
                <div className="space-y-5 text-gray-600 text-sm leading-[1.85]">
                  <p>
                    {t.about.standardsText1}
                  </p>
                  <p>
                    {t.about.standardsText2}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ── Commitment ────────────────────────────────────────────── */}
          <section className="py-20">
            {/* Two-column: text left, image right on md+ */}
            <div className="flex flex-col md:flex-row gap-10 md:gap-14 items-center">
              <div className="flex-1">
                <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-6">
                  {t.about.commitmentHeading}
                </p>
                <p className="font-serif text-[1.5rem] sm:text-[1.9rem] font-normal text-black leading-snug mb-6">
                  {t.about.commitmentTitle}
                </p>
                <p className="text-gray-500 text-sm leading-relaxed max-w-[600px]">
                  {t.about.commitmentBody}
                </p>
              </div>

              <div className="w-full md:w-[280px] lg:w-[340px] flex-shrink-0">
                <Image 
  style={{ height: "auto" }}  src="/how-it-works/support.png" alt="quran" className="rounded-md h-100 w-full object-cover" width={1000} height={600} />
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* ── Bottom CTA ──────────────────────────────────────────────────── */}
      <section className="relative py-12 px-6 overflow-hidden bg-[#fafafa]">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative max-w-[700px] mx-auto text-center">
          <h2 className="font-serif text-[2.5rem] sm:text-[3.5rem] font-normal text-black leading-tight mb-6">
            {t.about.bottomCtaTitle}
          </h2>
          <p className="text-gray-400 text-lg font-sans mb-10">
            {t.about.bottomCtaSubtitle}
          </p>
          <Link href="/#contact-cta" className="btn-accent text-base px-10 py-4">
            {t.nav.startTrial}
          </Link>
        </div>
      </section>

      <FooterSection />
    </div>
  )
}