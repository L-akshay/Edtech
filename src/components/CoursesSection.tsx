"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLanguage } from "@/providers/LanguageProvider";

const courseData = [
  {
    id: 0,
    tabIcon: "/icons/reading.png",
    emoji: "🎙️",
    image: "/quran-reading.jpg",
    slug: "quran-reading",
  },
  {
    id: 1,
    tabIcon: "/icons/memo.png",
    emoji: "🧠",
    image: "/memorization.jpg",
    slug: "quran-memorization",
  },
  {
    id: 2,
    tabIcon: "/icons/tajweed.png",
    image: "/tajweed.jpg",
    slug: "tajweed",
  },
  {
    id: 3,
    tabIcon: "/icons/islamic.png",
    emoji: "🌙",
    image: "/islamic-studies.jpg",
    slug: "language-courses",
  },
];

// Ornamental divider matching the reference
function Divider() {
  return (
    <div className="flex items-center justify-center gap-3 my-3">
      <div className="h-px w-10 bg-black/20" />
      <span className="text-black/30 text-xs">✦</span>
      <div className="h-px w-10 bg-black/20" />
    </div>
  );
}

export default function CoursesSection() {
  const [active, setActive] = useState(0);
  const { t } = useLanguage();
  const activeCourseData = courseData[active];
  const activeCourseText = t.courses.items[active];

  return (
    <section className="py-0 px-0" id="courses">

      {/* ── Dark header with tabs ── */}
      <div
        className="relative py-16 px-6 text-center"
       style={{
        backgroundImage: "linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)),url('/islamic-bg.png')",
        backgroundSize: "cover",        // makes image cover full area
        backgroundPosition: "center",   // keeps image centered
        backgroundRepeat: "no-repeat",  // avoids repeating
      }}
      >
        {/* Calligraphy */}
        <div className="flex justify-center mb-4">
          <Image
            src="/bismillah.png"
            alt="Bismillah"
            width={280}
            height={70}
            className="brightness-0 invert opacity-80"
            style={{ height: "auto" }}
          />
        </div>

        <h2 className="font-serif text-[2rem] sm:text-[2.8rem] font-bold text-white mb-2">
          {t.courses.title}
        </h2>
        <Divider />
        <p className="text-white/60 text-sm sm:text-base max-w-[680px] mx-auto leading-relaxed mb-12">
          {t.courses.description}
        </p>

        {/* ── Tabs ── */}
        <div className="flex flex-wrap justify-center gap-0 max-w-[700px] mx-auto">
          {courseData.map((c, idx) => {
            const isActive = active === c.id;
            const itemText = t.courses.items[idx];
            return (
              <button
                key={c.id}
                onClick={() => setActive(c.id)}
                className={`relative flex flex-col items-center gap-3 px-8 py-5 min-w-[140px] transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-white text-black rounded-t-xl shadow-lg z-10"
                    : "bg-white/10 text-white/60 hover:bg-white/20"
                }`}
              >
                {/* Icon */}
                <div className={`w-14 h-14 flex items-center justify-center rounded-full ${isActive ? "bg-white" : "bg-white/10"}`}>
                  {isActive ? (
                    <Image
                      src={c.tabIcon}
                      alt={itemText.tabLabel}
                      width={40}
                      height={40}
                      className="object-contain"
                      unoptimized
                    />
                  ) : (
                    <Image
                      src={c.tabIcon}
                      alt={itemText.tabLabel}
                      width={40}
                      height={40}
                      className="object-contain grayscale opacity-50"
                      unoptimized
                    />
                  )}
                </div>
                <span className={`text-xs font-semibold whitespace-nowrap ${isActive ? "text-black" : "text-white/60"}`}>
                  {itemText.tabLabel}
                </span>

                {/* Active indicator triangle */}
                {isActive && (
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-0 h-0"
                    style={{
                      borderLeft: "12px solid transparent",
                      borderRight: "12px solid transparent",
                      borderTop: "12px solid white",
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Active course detail panel ── */}
      <div className="px-6 py-16">
        <div className="max-w-[1100px] mx-auto flex flex-col md:flex-row gap-12 items-center">

          {/* Left — text */}
          <div className="flex-1">
            {/* Emoji + icon */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">{activeCourseData.emoji}</span>
              <Image
                src={activeCourseData.tabIcon}
                alt={activeCourseText.title}
                width={48}
                height={48}
                className="object-contain"
                unoptimized
              />
            </div>

            <h3 className="font-serif text-[2rem] sm:text-[2.6rem] font-bold text-black mb-2 leading-tight">
              {activeCourseText.title}
            </h3>
            {/* <Divider /> */}

            <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-8 max-w-[480px]">
              {activeCourseText.description}
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap items-center gap-5">
              <Link
                href="/#contact-cta"
                className="bg-black text-white text-sm font-bold px-7 py-3 rounded-md hover:bg-black/80 transition-colors"
              >
                {t.courses.getEnrolled}
              </Link>
              <Link
                href={`/courses/${activeCourseData.slug}`}
                className="text-sm font-semibold text-black flex items-center gap-1 hover:opacity-60 transition-opacity rtl:flex-row-reverse"
              >
                <span className="rtl:rotate-180">→</span>
                {t.courses.moreDetails}
              </Link>
            </div>
          </div>

          {/* Right — image */}
          <div className="w-full md:w-[45%] flex-shrink-0">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3]">
              <Image
                src={activeCourseData.image}
                alt={activeCourseText.title}
                width={700}
                height={525}
                className="object-cover"
                unoptimized
              />
              {/* Green corner accent matching reference */}
              {/* <div className="absolute bottom-3 right-3 w-16 h-16 border-4 border-black/20 rounded-sm pointer-events-none" /> */}
            </div>
          </div>
        </div>
      </div>

      {/* ── View all CTA ── */}
      <div className="pb-16 text-center">
        <Link
          href="/courses"
          className="btn-outline text-sm px-10 py-3"
        >
          {t.courses.viewAll}
        </Link>
      </div>
    </section>
  );
}
