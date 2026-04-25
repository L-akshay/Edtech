"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

const students = [
  {
    num: "01",
    text: "Working professionals in the UK, USA, Canada, and Australia who want structured learning around demanding schedules",
  },
  {
    num: "02",
    text: "Parents wanting their children to develop genuine love for the Quran, not just attendance habits",
  },
  {
    num: "03",
    text: "Converts to Islam seeking foundational Islamic education from qualified, accessible instructors",
  },
  {
    num: "04",
    text: "Lifelong learners returning to the Quran after years away, wanting to rebuild on a correct foundation",
  },
  {
    num: "05",
    text: "Intermediate readers who have noticed pronunciation errors and want systematic Tajweed correction",
  },
  {
    num: "06",
    text: "Committed students pursuing full Hifz with verified retention rather than rushed completion",
  },
];

export default function WhoStudiesWithUs() {
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const delay = Number(el.dataset.delay ?? 0);
            setTimeout(() => {
              el.style.opacity = "1";
              el.style.transform = "translateY(0)";
            }, delay);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.15 }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative overflow-hidden py-20 px-6 md:px-2">
      <div className="relative z-10 mx-auto max-w-6xl flex gap-8 items-start">

        {/* === LEFT IMAGE COLUMN === */}
        <div className="hidden xl:flex flex-col gap-10 flex-shrink-0 w-58 pt-24">
          <Image 
  style={{ height: "auto" }}  src="/cartoon-3.png" alt="" width={232} height={200} className="rounded-md my-10"/>
          <Image 
  style={{ height: "auto" }}  src="/cartoon-4.png" alt="" width={232} height={200} className="rounded-md my-10"/>
        </div>

        {/* === MAIN CONTENT === */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="mb-14 text-center">
            <h2 className="text-4xl font-normal text-black md:text-5xl">
              Who Studies{" "}
              <em className="italic text-black/70">With Us</em>
            </h2>

            {/* Ornamental divider */}
            <div className="mt-6 flex items-center justify-center gap-4">
              <div className="h-px w-16" style={{ background: "rgba(0,0,0,0.2)" }} />
              <div className="h-2 w-2 rotate-45 bg-black" />
              <div className="h-px w-16" style={{ background: "rgba(0,0,0,0.2)" }} />
            </div>
          </div>

          {/* List */}
          <ul className="relative">
            {/* Vertical timeline line */}
            <div
              className="absolute left-7 top-5 bottom-5 w-px"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, rgba(0,0,0,0.15) 10%, rgba(0,0,0,0.15) 90%, transparent)",
              }}
            />

            {students.map((s, i) => (
              <li
                key={s.num}
                ref={(el) => { itemRefs.current[i] = el; }}
                data-delay={i * 100}
                className="group flex items-start gap-6 border-b border-black/[0.07] py-5 last:border-none"
                style={{
                  opacity: 0,
                  transform: "translateY(24px)",
                  transition: "opacity 0.6s ease, transform 0.6s ease",
                }}
              >
                {/* Number diamond marker */}
                <div className="relative z-10 flex-shrink-0">
                  <div
                    className="relative flex h-9 w-9 items-center justify-center bg-white"
                    style={{ border: "0.5px solid rgba(0,0,0,0.25)" }}
                  >
                    <div
                      className="absolute inset-[-5px] transition-colors duration-300 group-hover:border-black/50"
                      style={{
                        border: "0.5px solid rgba(0,0,0,0.25)",
                        transform: "rotate(45deg)",
                      }}
                    />
                    <span className="text-[11px] tracking-widest text-black/25 transition-colors duration-300 group-hover:text-black/90">
                      {s.num}
                    </span>
                  </div>
                </div>

                {/* Text */}
                <p className="pt-1 text-[1.05rem] leading-relaxed text-black/55 transition-colors duration-300 group-hover:text-black">
                  {s.text}
                </p>
              </li>
            ))}
          </ul>

          {/* Footer ornament */}
          <div className="mt-12 text-center text-xl tracking-[0.6em] text-black/20">
            ✦ &nbsp; ✦ &nbsp; ✦
          </div>
        </div>

        {/* === RIGHT IMAGE COLUMN === */}
        <div className="hidden xl:flex flex-col gap-10 flex-shrink-0 w-58 pt-24">
          <Image 
  style={{ height: "auto" }}  src="/cartoon-1.png" alt="" width={232} height={200} className="rounded-md my-10"/>
          <Image 
  style={{ height: "auto" }}  src="/cartoon-2.png" alt="" width={232} height={200} className="rounded-md my-10"/>
        </div>

      </div>
    </section>
  );
}