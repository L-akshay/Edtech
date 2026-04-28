"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const courses = [
  {
    id: 0,
    tabLabel: "Quran Reading",
    tabIcon: "/icons/reading.png",
    emoji: "🎙️",
    image: "/quran-reading.jpg",
    title: "Learn Quran Reading",
    tag: "Beginners & Non-Readers",
    description:
      "We made the Holy Quran learning so undemanding and comfortable throughout our online scholastic system. We have experienced and expert Holy Quran tutors who dare to dig deeper into your interest to learn the Holy Quran more deeply. Try once to stick forever with us.",
    slug: "quranic-arabic-foundations",
  },
  {
    id: 1,
    tabLabel: "Quran Memorization",
    tabIcon: "/icons/memo.png",
    emoji: "🧠",
    image: "/memorization.jpg",
    title: "Quran Memorization",
    tag: "Memorisation",
    description:
    "We especially offer the Quran memorization courses to spread out the power of the Holy Quran among millions of hearts. Learn the Quran even to secure your next life. We primarily have non-manual Hafiz-e-Quran teachers to polish up your Quran memorizing skills stage by stage.",
    slug: "structured-hifz-programme",
  },
  {
    id: 2,
    tabLabel: "Tajweed – 3 Modules",
    tabIcon: "/icons/tajweed.png",
    // emoji: "📖",
    image: "/tajweed.jpg",
    title: "Learn Tajweed",
    tag: "Intermediate Learners",
    description:
      "We offer the Quran Tajweed learning through its professional tajweed teachers. If you know how to read the Quran and intend to augment your Tajweed skills, you are at the right place as we would drive your interest towards the expertise in the Holy Quran.",
    slug: "tajweed-rules-mastery",
  },
  {
    id: 3,
    tabLabel: "Islamic Studies",
    tabIcon: "/icons/islamic.png",
    emoji: "🌙",
    image: "/islamic-studies.jpg",
    title: "Islamic Studies",
    tag: "Understanding & Depth",
    description:
      "Supplement your Quranic learning with foundational Islamic knowledge. Explore selected Surahs through their historical context, vocabulary depth, thematic structure, and connection to lived experience. Available standalone or in combination with other programmes.",
    slug: "quranic-interpretation-essentials",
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
  const course = courses[active];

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
          Our Plan for Individual Courses
        </h2>
        <Divider />
        <p className="text-white/60 text-sm sm:text-base max-w-[680px] mx-auto leading-relaxed mb-12">
          We undergo the versatile modules of the Quran&apos;s tajweed learning to make you perfect anyhow.
          Our professional learning programs divided the learning Tajweed into three several stages to make
          you comfortable while learning Tajweed.
        </p>

        {/* ── Tabs ── */}
        <div className="flex flex-wrap justify-center gap-0 max-w-[700px] mx-auto">
          {courses.map((c) => {
            const isActive = active === c.id;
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
                      alt={c.tabLabel}
                      width={40}
                      height={40}
                      className="object-contain"
                      unoptimized
                    />
                  ) : (
                    <Image
                      src={c.tabIcon}
                      alt={c.tabLabel}
                      width={40}
                      height={40}
                      className="object-contain grayscale opacity-50"
                      unoptimized
                    />
                  )}
                </div>
                <span className={`text-xs font-semibold whitespace-nowrap ${isActive ? "text-black" : "text-white/60"}`}>
                  {c.tabLabel}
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
              <span className="text-4xl">{course.emoji}</span>
              <Image
                src={course.tabIcon}
                alt={course.title}
                width={48}
                height={48}
                className="object-contain"
                unoptimized
              />
            </div>

            <h3 className="font-serif text-[2rem] sm:text-[2.6rem] font-bold text-black mb-2 leading-tight">
              {course.title}
            </h3>
            {/* <Divider /> */}

            <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-8 max-w-[480px]">
              {course.description}
            </p>

            {/* Buttons */}
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="/#contact-cta"
                className="bg-black text-white text-sm font-bold px-7 py-3 rounded-md hover:bg-black/80 transition-colors"
              >
                Get Enrolled Now
              </a>
              <Link
                href={`/courses#${course.slug}`}
                className="text-sm font-semibold text-black flex items-center gap-1 hover:opacity-60 transition-opacity"
              >
                More Details →
              </Link>
            </div>
          </div>

          {/* Right — image */}
          <div className="w-full md:w-[45%] flex-shrink-0">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3]">
              <Image
                src={course.image}
                alt={course.title}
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
          View All Programmes
        </Link>
      </div>
    </section>
  );
}
