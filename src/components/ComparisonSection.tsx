"use client";
import { useState } from "react";
import Image from "next/image";

const differentiators = [
  {
    title: "One-on-One Instruction",
    description:
      "Not group classes where your progress is determined by the pace of others. Personal instruction from an educator focused entirely on you.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="11" r="5" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M6 28c0-5.5 4.5-10 10-10s10 4.5 10 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    title: "Qualified Instructors",
    description:
      "Formal Islamic education credentials, teaching training, and demonstrated effectiveness with diverse learners. Not enthusiasts. Professionals.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 4L4 10l12 6 12-6-12-6z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M4 10v8M28 10v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M8 18c0 4 3.6 7 8 7s8-3 8-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    title: "Measured Progress",
    description:
      "Monthly skill assessments, recorded feedback analysis, and documented milestones. You know exactly where you are.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 24l6-8 5 5 5-10 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="3" y="4" width="26" height="24" rx="2" stroke="currentColor" strokeWidth="1.8"/>
      </svg>
    ),
  },
  {
    title: "Transparent Costs",
    description:
      "Full pricing disclosed before any commitment. No hidden tiers. No overage charges. No surprises.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M16 9v2M16 21v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M12 13.5c0-1.7 1.8-2.5 4-2.5s4 .8 4 2.5-2 2.5-4 2.5-4 .8-4 2.5 1.8 2.5 4 2.5 4-.8 4-2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    title: "Honest Timelines",
    description:
      "We estimate conservatively. Students typically progress faster than our projections — which is better than the reverse.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M16 9v7l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    title: "Accountability Infrastructure",
    description:
      "Daily homework, recording submissions, check-ins, and retention verification. Not motivational content. Structural support.",
    icon: (
      <svg viewBox="0 0 32 32" fill="none" className="w-7 h-7" xmlns="http://www.w3.org/2000/svg">
        <path d="M6 16l6 6L26 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
];

function ComparisonSection() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section className="py-28 px-6">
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
          <h2 className="font-serif text-[2.2rem] sm:text-[3rem] font-normal text-black mb-5">
            What makes us different
          </h2>
          <p className="text-gray-500 text-lg max-w-[520px] mx-auto leading-relaxed">
            Every element of how we operate is designed around one outcome — your genuine
            progress, measured and verified.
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
                className={`rounded-2xl p-7 flex flex-col gap-4 cursor-default border transition-all duration-200 ${
                  isActive
                    ? "bg-black border-black shadow-2xl -translate-y-1"
                    : "bg-white border-[#ebebeb]"
                }`}
              >
                {/* Icon circle */}
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
                    isActive ? "bg-white/10" : "bg-[#f5f5f5]"
                  }`}
                >
                  <span className={isActive ? "text-white" : "text-black"}>
                    {item.icon}
                  </span>
                </div>

                {/* Title */}
                <h3
                  className={`font-sans font-semibold text-base leading-snug transition-colors duration-200 ${
                    isActive ? "text-white" : "text-black"
                  }`}
                >
                  {item.title}
                </h3>

                {/* Description */}
                <p
                  className={`text-sm leading-relaxed transition-colors duration-200 ${
                    isActive ? "text-white/70" : "text-gray-500"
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
