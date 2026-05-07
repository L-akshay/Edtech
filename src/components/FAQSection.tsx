"use client";
import { useState } from "react";

import { useLanguage } from "@/providers/LanguageProvider";

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { t, language } = useLanguage();

  return (
    <section className="py-20 px-6" id="faqs">
      <div className="max-w-[720px] mx-auto">

        {/* Header */}
        <div className="text-center mb-14">
          <h2 className="font-serif text-[2.2rem] sm:text-[3rem] font-normal text-black">
            {t.faq.heading}
          </h2>
        </div>

        {/* Items */}
        <div className="flex flex-col gap-3">
          {t.faq.items.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i}>
                {/* Question row — pill shape like Teachable */}
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  dir={language === "ar" ? "rtl" : "ltr"}
                  className={`w-full flex items-center justify-between gap-4 bg-[#f5f5f5] hover:bg-[#efefef] transition-colors rounded-full px-6 py-4 ${language === 'ar' ? 'text-right' : 'text-left'}`}
                >
                  <span className="font-sans text-sm font-medium text-black">
                    {faq.question}
                  </span>

                  {/* Icon: + rotates to × */}
                  <span
                    className={`flex-shrink-0 w-6 h-6 flex items-center justify-center text-black transition-transform duration-300 ${
                      isOpen ? "rotate-45" : "rotate-0"
                    }`}
                    aria-hidden
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 14 14"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M7 1v12M1 7h12"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </button>

                {/* Answer — transparent bg, smooth expand */}
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    isOpen ? "max-h-60 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p 
                    dir={language === "ar" ? "rtl" : "ltr"}
                    className={`font-sans text-sm text-gray-600 leading-relaxed px-6 pt-4 pb-2 ${language === 'ar' ? 'text-right' : ''}`}
                  >
                    {faq.answer}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FAQSection;
