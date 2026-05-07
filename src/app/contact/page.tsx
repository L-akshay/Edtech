"use client";
import { useState } from "react";
import { NavbarLanding } from "@/components/NavbarLanding";
import FooterSection from "@/components/FooterSection";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/providers/LanguageProvider";

function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={i}>
            <button
              onClick={() => setOpenIndex(isOpen ? null : i)}
              className="w-full flex items-center justify-between gap-4 bg-[#f5f5f5] hover:bg-[#efefef] transition-colors rounded-full px-6 py-4 text-left"
            >
              <span className="font-sans text-sm font-medium text-black">
                {item.question}
              </span>
              <span
                className={`flex-shrink-0 w-6 h-6 flex items-center justify-center text-black transition-transform duration-300 ${
                  isOpen ? "rotate-45" : "rotate-0"
                }`}
                aria-hidden
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </span>
            </button>
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                isOpen ? "max-h-60 opacity-100" : "max-h-0 opacity-0"
              }`}
            >
              <p className="font-sans text-sm text-gray-600 leading-relaxed px-6 pt-4 pb-2">
                {item.answer}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ContactPage() {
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

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-[720px] mx-auto text-center">
          <div className="flex items-center justify-center">
            <Image 
  style={{ height: "auto" }} 
              src="/bismillah.png"
              alt="Bismillah"
              className="w-64 sm:w-80"
              width={800}
              height={90}
            />
          </div>
          <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-normal text-black leading-tight mb-6 whitespace-pre-wrap">
            {t.contact.heroTitle}
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed max-w-[560px] mx-auto mb-10">
            {t.contact.heroSubtitle}
          </p>
          <Link href="/#contact-cta" className="btn-accent text-base px-10 py-4">
            {t.contact.heroBtn}
          </Link>
        </div>
      </section>

      <main className="px-6">
        <div className="max-w-[860px] mx-auto">

          {/* Primary contact */}
          <section id="assessment" className="py-20 ">

            <div className="flex flex-col md:flex-row gap-12 items-start">
              <div className="flex-1">
                <h2 className="font-serif text-[1.8rem] sm:text-[2.2rem] font-normal text-black leading-snug mb-5">
                  {t.contact.assessmentHeading}
                </h2>
                <p className="text-gray-500 text-sm leading-relaxed mb-4">
                  {t.contact.assessmentP1}
                </p>
                <p className="text-gray-400 text-sm mb-8">
                  {t.contact.assessmentP2}
                </p>
                <Link
                  href="/#contact-cta"
                  className="inline-flex items-center justify-center bg-black text-white font-semibold text-sm px-8 py-3.5 rounded-full hover:bg-black/80 transition-colors"
                >
                  {t.contact.assessmentBtn}
                </Link>
              </div>

              {/* Response times */}
              <div className="w-full md:w-[280px] flex-shrink-0 border border-[#ebebeb] rounded-2xl p-6 bg-white">
                <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-5">
                  {t.contact.responseHeading}
                </p>
                <div className="flex flex-col gap-4">
                  {t.contact.responseTimes.map((r, i) => (
                    <div key={i} className="flex flex-col gap-0.5">
                      <span className="text-xs font-semibold text-black">{r.channel}</span>
                      <span className="text-xs text-gray-400">{r.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Other ways to reach */}
          <section className="py-20">
            <h2 className="font-serif text-[1.8rem] sm:text-[2.2rem] font-normal text-black leading-snug mb-5">
              {t.contact.otherWaysHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {/* Email */}
              <div className="border border-[#ebebeb] rounded-2xl p-6 flex flex-col gap-3 bg-white">
                <div className="w-9 h-9 rounded-full bg-black flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M2 4l6 5 6-5" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
                    <rect x="1" y="3" width="14" height="10" rx="2" stroke="white" strokeWidth="1.4"/>
                  </svg>
                </div>
                <h3 className="font-sans font-semibold text-sm text-black">Email</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {t.contact.emailDesc}
                </p>
                <Link
                  href="mailto:support@quranmasteronline.com"
                  className="text-xs font-semibold text-black border-b border-black pb-0.5 self-start hover:opacity-50 transition-opacity mt-auto"
                >
                  support@quranmasteronline.com
                </Link>
              </div>

              {/* WhatsApp */}
              <div className="border border-[#ebebeb] rounded-2xl p-6 flex flex-col gap-3 bg-white">
                <div className="w-9 h-9 rounded-full bg-black flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M8 1.5A6.5 6.5 0 0 0 2.1 10.7L1.5 14.5l3.9-.6A6.5 6.5 0 1 0 8 1.5z" stroke="white" strokeWidth="1.4"/>
                    <path d="M5.5 6.5c.3.7.8 1.4 1.5 2s1.4 1 2 1.2" stroke="white" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                </div>
                <h3 className="font-sans font-semibold text-sm text-black">WhatsApp</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {t.contact.whatsappDesc}
                </p>
                <Link
                  href="https://wa.me/15551234567"
                  className="text-xs font-semibold text-black border-b border-black pb-0.5 self-start hover:opacity-50 transition-opacity mt-auto"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  +1 (555) 123-4567
                </Link>
              </div>

              {/* Live Chat */}
              <div className="border border-[#ebebeb] rounded-2xl p-6 flex flex-col gap-3 bg-white">
                <div className="w-9 h-9 rounded-full bg-black flex items-center justify-center flex-shrink-0">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M2 3h12v8H9l-3 2v-2H2V3z" stroke="white" strokeWidth="1.4" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="font-sans font-semibold text-sm text-black">Live Chat</h3>
                <p className="text-xs text-gray-500 leading-relaxed">
                  {t.contact.chatDesc}
                </p>
                <span className="text-xs text-gray-400 mt-auto">
                  {t.contact.chatHours}
                </span>
              </div>
            </div>
          </section>

          {/* What we can help with */}
          <section className="py-20">
            <h2 className="font-serif text-[1.8rem] sm:text-[2.2rem] font-normal text-black leading-snug mb-5">
              {t.contact.helpHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {t.contact.helpTopics.map((topic, i) => (
                <div key={i} className="flex items-start gap-3">
                  {/* Number diamond marker */}
                <div className="relative z-10 flex-shrink-0 p-3">
                  <div
                    className="relative flex h-9 w-9 items-center justify-center bg-white"
                    style={{ border: "0.5px solid rgba(0,0,0,0.35)" }}
                  >
                    {/* Rotated outer frame — Islamic geometric motif */}
                      <div
                        className="absolute inset-[-5px] transition-colors duration-300 group-hover:border-black/30"
                        style={{
                          border: "0.5px solid rgba(0,0,0,0.25)",
                          transform: "rotate(45deg)",
                        }}
                        />
                      <span
                        className={`text-[11px] tracking-widest text-black transition-colors duration-300 group-hover:text-black`}
                      >
                        {i+1}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{topic}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Why reaching out is worth it */}
          <section className="py-20">
            <h2 className="font-serif text-[1.8rem] sm:text-[2.2rem] font-normal text-black leading-snug mb-5">
              {t.contact.whyReachHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
              {t.contact.whyReach.map((w, i) => (
                <div key={i}>
                  <h3 className="font-sans font-semibold text-sm text-black mb-2">{w.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{w.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-10 text-sm text-gray-500 leading-relaxed max-w-[560px]">
              {t.contact.whyReachFooter}
            </p>
          </section>

          {/* FAQ */}
          <section className="py-20">
            <div className="text-center mb-14">
              <h2 className="font-serif text-[2.2rem] sm:text-[2.8rem] font-normal text-black">
                {t.faq.heading}
              </h2>
            </div>
            <div className="max-w-[720px] mx-auto">
              <Accordion items={t.faq.items} />
            </div>
          </section>

        </div>
      </main>

      <FooterSection />
    </div>
  );
}