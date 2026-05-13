"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/providers/LanguageProvider";

const courseData = [
  {
    id: 0,
    tabIcon: "/icons/reading.png",
    image: "/quran-reading.jpg",
    slug: "quran-reading",
  },
  {
    id: 1,
    tabIcon: "/icons/memo.png",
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
    image: "/islamic-studies.jpg",
    slug: "language-courses",
  },
];

function Divider() {
  return (
    <div className="my-4 flex items-center justify-center gap-3">
      <div className="h-px w-10 bg-accent/45" />
      <span className="text-xs text-accent/70">*</span>
      <div className="h-px w-10 bg-accent/45" />
    </div>
  );
}

export default function CoursesSection() {
  const [active, setActive] = useState(0);
  const { t } = useLanguage();
  const activeCourseData = courseData[active];
  const activeCourseText = t.courses.items[active];

  return (
    <section className="px-0 py-0" id="courses">
      <div
        className="relative px-5 py-16 text-center sm:px-6"
        style={{
          backgroundImage:
            "linear-gradient(rgba(11,74,53,0.78), rgba(11,74,53,0.78)),url('/islamic-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="mb-4 flex justify-center">
          <Image
            src="/bismillah.png"
            alt="Bismillah"
            width={280}
            height={70}
            className="brightness-0 invert opacity-80"
            style={{ height: "auto" }}
          />
        </div>

        <h2 className="mb-2 font-serif text-[2rem] font-bold text-white sm:text-[2.8rem]">
          {t.courses.title}
        </h2>
        <Divider />
        <p className="mx-auto mb-12 max-w-[680px] text-sm leading-relaxed text-white/70 sm:text-base">
          {t.courses.description}
        </p>

        <div className="mx-auto grid max-w-[760px] grid-cols-2 gap-2 sm:grid-cols-4">
          {courseData.map((course, idx) => {
            const isActive = active === course.id;
            const itemText = t.courses.items[idx];

            return (
              <button
                key={course.id}
                onClick={() => setActive(course.id)}
                className={`rounded-2xl border p-4 text-center transition-all duration-200 ${
                  isActive
                    ? "border-white bg-white text-primary shadow-xl"
                    : "border-white/15 bg-white/10 text-white/70 hover:-translate-y-0.5 hover:bg-white/15 hover:text-white"
                }`}
              >
                <span
                  className={`mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full ${
                    isActive ? "bg-accent/15" : "bg-white/10"
                  }`}
                >
                  <Image
                    src={course.tabIcon}
                    alt={itemText.tabLabel}
                    width={40}
                    height={40}
                    className={`object-contain ${isActive ? "" : "grayscale opacity-60"}`}
                    unoptimized
                  />
                </span>
                <span className="text-xs font-bold">{itemText.tabLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-5 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1100px] gap-10 md:grid-cols-[1fr_0.88fr] md:items-center">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/15">
                <Image
                  src={activeCourseData.tabIcon}
                  alt={activeCourseText.title}
                  width={44}
                  height={44}
                  className="object-contain"
                  unoptimized
                />
              </span>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                Course category
              </span>
            </div>

            <h3 className="mb-3 font-serif text-[2rem] font-bold leading-tight text-primary sm:text-[2.6rem]">
              {activeCourseText.title}
            </h3>
            <p className="mb-8 max-w-[520px] text-sm leading-relaxed text-muted-foreground sm:text-base">
              {activeCourseText.description}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link href="/#contact-cta" className="btn-dark px-7 py-3 text-sm">
                {t.courses.getEnrolled}
              </Link>
              <Link
                href={`/courses/${activeCourseData.slug}`}
                className="inline-flex items-center gap-2 text-sm font-bold text-primary transition-opacity hover:opacity-70"
              >
                {t.courses.moreDetails}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border/80 bg-white shadow-xl shadow-primary/10">
            <Image
              src={activeCourseData.image}
              alt={activeCourseText.title}
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover"
              unoptimized
            />
          </div>
        </div>
      </div>

      <div className="pb-16 text-center">
        <Link href="/courses" className="btn-outline px-10 py-3 text-sm">
          {t.courses.viewAll}
        </Link>
      </div>
    </section>
  );
}
