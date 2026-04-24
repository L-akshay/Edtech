"use client";
import { useState } from "react";

const faqs = [
  {
    question: "Will I be pressured to enrol?",
    answer:
      "No. Our assessment calls are genuinely informational. If we are not the right fit, we will tell you that. Enrolment only makes sense when both sides are confident it will work.",
  },
  {
    question: "Is the assessment call really free with no obligation?",
    answer:
      "Yes. No payment. No follow-up pressure. The conversation is designed to give you clarity, not to close a sale.",
  },
  {
    question: "What if I am at an advanced level?",
    answer:
      "Tell us during the assessment. We discuss advanced programme options, specialist Tajweed or Hifz tracks, and combination pathways for experienced learners.",
  },
  {
    question: "Can I contact outside business hours?",
    answer:
      "Email and WhatsApp messages can be sent at any time. We respond during business hours. Assessment call bookings are available 24/7 through our scheduling system.",
  },
  {
    question: "How is my personal data handled?",
    answer:
      "We collect only what is necessary to arrange and deliver your programme. We do not sell or share data. We comply with applicable data protection regulations for all countries we operate in.",
  },
  {
    question: "What if I have accessibility requirements?",
    answer:
      "Tell us before or during the assessment call. We accommodate a range of requirements within our technical and instructional capabilities and will be direct about what is and is not feasible.",
  },
];

function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="py-20 px-6" id="faqs">
      <div className="max-w-[720px] mx-auto">

        {/* Header */}
        <div className="text-center mb-14">
          <h2 className="font-serif text-[2.2rem] sm:text-[3rem] font-normal text-black">
            Frequently asked questions
          </h2>
        </div>

        {/* Items */}
        <div className="flex flex-col gap-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div key={i}>
                {/* Question row — pill shape like Teachable */}
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 bg-[#f5f5f5] hover:bg-[#efefef] transition-colors rounded-full px-6 py-4 text-left"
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
                  <p className="font-sans text-sm text-gray-600 leading-relaxed px-6 pt-4 pb-2">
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
