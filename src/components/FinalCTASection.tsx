"use client";
import { useState } from "react";
import Image from "next/image";

import { useLanguage } from "@/providers/LanguageProvider";

function FinalCTASection() {
  const { t, language } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!name.trim() || !email.trim() || !message.trim()) return;

  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, message }),
  });

  if (res.ok) setSubmitted(true);
};

  return (
    <section className="py-28 px-6 bg-black" id="contact-cta">
      <div className="max-w-[1000px] mx-auto">
        <div className="flex flex-col lg:flex-row gap-16 items-start">

          {/* Left — copy */}
          <div 
            dir={language === "ar" ? "rtl" : "ltr"}
            className={`lg:w-[42%] flex-shrink-0 ${language === 'ar' ? 'text-right' : ''}`}
          >
            <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase mb-5">
              {t.contactCta.badge}
            </p>
            <div className={`flex ${language === 'ar' ? 'justify-end' : ''}`}>
            <Image 
              style={{ height: "auto" }} 
              src="/bismillah.png"
              alt="Bismillah"
              className="w-64 sm:w-70 brightness-0 invert opacity-90 h-auto"
              width={800}
              height={90}
            />
          </div>
            <h2 className="font-serif text-[2.2rem] sm:text-[3rem] font-normal text-white leading-tight mb-6">
              {t.contactCta.heading}
            </h2>
            <p className="text-gray-400 text-base leading-relaxed mb-8">
              {t.contactCta.subheading}
            </p>

            {/* Trust signals */}
            <div className="flex flex-col gap-3">
              {[
                t.contactCta.trust1,
                t.contactCta.trust2,
                t.contactCta.trust3,
              ].map((item, i) => (
                <div key={i} className={`flex items-start gap-3 ${language === 'ar' ? 'flex-row-reverse' : ''}`}>
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#d4f000] flex-shrink-0" />
                  <p className="text-sm text-gray-400 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — form */}
          <div className="w-full lg:flex-1">
            {submitted ? (
              <div className="border border-white/10 rounded-2xl p-10 text-center flex flex-col items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#d4f000] flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4 10l4 4 8-8" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="font-serif text-xl font-normal text-white">{t.contactCta.successTitle}</h3>
                <p className="text-sm text-gray-400 max-w-[300px] leading-relaxed">
                  {t.contactCta.successMsg}
                </p>
                <button
                  onClick={() => { setSubmitted(false); setName(""); setEmail(""); setMessage(""); }}
                  className="mt-2 text-xs text-gray-500 hover:text-white transition-colors underline"
                >
                  {t.contactCta.sendAnother}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                dir={language === "ar" ? "rtl" : "ltr"}
                className={`border border-white/10 rounded-2xl p-8 flex flex-col gap-5 ${language === 'ar' ? 'text-right' : ''}`}
              >
                {/* Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    {t.contactCta.labelName}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.contactCta.phName}
                    required
                    className={`bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-white/30 transition-colors ${language === 'ar' ? 'text-right' : ''}`}
                  />
                </div>

                {/* Email */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    {t.contactCta.labelEmail}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.contactCta.phEmail}
                    required
                    className={`bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-white/30 transition-colors ${language === 'ar' ? 'text-right' : ''}`}
                  />
                </div>

                {/* Message */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
                    {t.contactCta.labelMsg}
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.contactCta.phMsg}
                    required
                    rows={4}
                    className={`bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-white/30 transition-colors resize-none ${language === 'ar' ? 'text-right' : ''}`}
                  />
                </div>

                <button
                  type="submit"
                  className="btn-accent text-sm py-3.5 rounded-full font-semibold mt-1"
                >
                  {t.contactCta.btnSubmit}
                </button>

                <p className="text-xs text-gray-600 text-center">
                  {t.contactCta.footerText}
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCTASection;
