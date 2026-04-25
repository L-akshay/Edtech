"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { Testimonial } from "@/lib/testimonials";
import Image from "next/image";

// ─── Types ────────────────────────────────────────────────────────────────────

type TestimonialsSectionProps = {
  testimonials: Testimonial[];
};

type SliderItem = {
  name: string;
  role: string;
  location?: string;
  text: string;
};

// ─── Fallback data ─────────────────────────────────────────────────────────────

const defaultTestimonials: SliderItem[] = [
  {
    name: "Omar Sheikh",
    role: "Adult Learner",
    location: "United Kingdom",
    text: "I started as a complete beginner at 35. Within 6 months I was reading the Quran fluently. The flexible scheduling made it easy to fit around my work.",
  },
  {
    name: "Ahmed Hassan",
    role: "Hifz Student",
    location: "Australia",
    text: "The structured Hifz program has helped me memorize 15 Juz in under a year. My tutor has been with me every step of the way. Alhamdulillah.",
  },
  {
    name: "Sarah Johnson",
    role: "Parent of two students",
    location: "United States",
    text: "My children have been learning for over a year. The tutors are incredibly patient. My daughter has memorized 5 Juz already — something I never thought possible.",
  },
  {
    name: "Fatima Ali",
    role: "University Student",
    location: "Canada",
    text: "The Tajweed course is exceptional. My tutor breaks down every rule clearly. I can already hear the difference in my recitation. Highly recommend.",
  },
];

// ─── Slider ───────────────────────────────────────────────────────────────────

const ANGLE = 35;

function TestimonialSlider({ items }: { items: SliderItem[] }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const boxesRef = useRef<HTMLDivElement[]>([]);
  const rotations = useRef<number[]>([]);
  const [active, setActive] = useState(1);
  const isTweening = useRef(false);

  useEffect(() => {
    if (!stageRef.current) return;

    gsap.set(stageRef.current, {
      perspective: 1400,
      transformStyle: "preserve-3d",
    });

    boxesRef.current.forEach((el, i) => {
      const rot = (i-1) * -ANGLE;
      rotations.current[i] = rot;
      const distance = Math.abs(i - active);

      gsap.set(el, {
        rotationY: rot,
        transformOrigin: "50% 50% 550px",
        transformStyle: "preserve-3d",
        filter: distance === 0 ? "blur(0px)" : distance === 1 ? "blur(2px)" : "blur(6px)",
        opacity: distance === 0 ? 1 : distance === 1 ? 0.9 : 0.6,
      });
    });
  }, []);

  const handleSlide = (dir: "next" | "prev") => {
    if (isTweening.current) return;
    if (dir === "next" && active >= items.length - 1) return;
    if (dir === "prev" && active <= 0) return;

    isTweening.current = true;
    const nextActive = dir === "next" ? active + 1 : active - 1;
    setActive(nextActive);

    boxesRef.current.forEach((el, i) => {
      const nextRot = rotations.current[i] + (dir === "next" ? ANGLE : -ANGLE);
      rotations.current[i] = nextRot;

      const distance = Math.abs(i - nextActive);
      const blur = distance === 0 ? 0 : distance === 1 ? 2 : 6;
      const opacity = distance === 0 ? 1 : distance === 1 ? 0.95 : 0.6;

      gsap.to(el, {
        rotationY: nextRot,
        ease: "elastic.out(4,2)",
        filter: `blur(${blur}px)`,
        opacity,
        duration: 2,
        z: distance === 0 ? 40 : 0,
        onComplete:
          i === nextActive ? () => { isTweening.current = false; } : undefined,
      });
    });
  };

  return (
    <div className="relative w-full max-w-6xl mx-auto">
      {/* 3-D stage */}
      <div
        ref={stageRef}
        className="relative h-[320px] flex items-center justify-center overflow-x-clip"
        style={{ perspective: "1400px" }}
      >
        {items.map((t, i) => (
          <div
            key={i}
            ref={(el) => { if (el) boxesRef.current[i] = el; }}
            className="absolute w-[280px] md:w-[340px] rounded-2xl overflow-hidden border border-[#e5e5e5] bg-white"
            style={{ backfaceVisibility: "hidden" }}
          >
            {/* Black header strip */}
            <div className="bg-black/90 px-5 py-3 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center font-serif font-bold text-base flex-shrink-0">
                {t.name[0]}
              </div>
              <div>
                <p className="font-sans font-semibold text-sm text-white leading-tight">
                  {t.name}
                </p>
                <p className="font-sans text-xs text-white/60">{t.role}</p>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 flex flex-col gap-3">
              {/* Stars */}
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, s) => (
                  <svg key={s} className="w-3.5 h-3.5 fill-black" viewBox="0 0 20 20">
                    <path d="M10 1l2.39 4.84 5.34.78-3.86 3.76.91 5.32L10 13.27l-4.78 2.51.91-5.32L2.27 6.62l5.34-.78z" />
                  </svg>
                ))}
              </div>

              <p className="font-sans text-sm text-gray-700 leading-relaxed">
                &ldquo;{t.text}&rdquo;
              </p>

              {t.location && (
                <p className="font-sans text-xs text-gray-400 mt-auto">
                  {t.location}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-6 mt-10">
        <button
          onClick={() => handleSlide("prev")}
          disabled={active === 0}
          aria-label="Previous testimonial"
          className="w-10 h-10 rounded-full border border-black bg-white flex items-center justify-center text-lg transition-opacity disabled:opacity-30 hover:bg-black hover:text-white"
        >
          ←
        </button>

        {/* Dot indicators */}
        <div className="flex gap-2">
          {items.map((_, i) => (
            <span
              key={i}
              className="block rounded-full transition-all duration-300"
              style={{
                width: i === active ? "20px" : "6px",
                height: "6px",
                background: i === active ? "#000" : "#d1d5db",
              }}
            />
          ))}
        </div>

        <button
          onClick={() => handleSlide("next")}
          disabled={active >= items.length - 1}
          aria-label="Next testimonial"
          className="w-10 h-10 rounded-full border border-black bg-white flex items-center justify-center text-lg transition-opacity disabled:opacity-30 hover:bg-black hover:text-white"
        >
          →
        </button>
      </div>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const items: SliderItem[] =
    testimonials.length > 0
      ? testimonials.map((t) => ({
          name: t.author,
          role: t.role,
          location: t.location,
          text: t.quote,
        }))
      : defaultTestimonials;

  return (
    <section className="pb-24 px-6" id="testimonials">
      <div className="max-w-[1100px] mx-auto">
        {/* Calligraphy image */}
        <div className="flex items-center justify-center">
          <Image 
  style={{ height: "auto" }} 
            src="/alhamdulillah.png"
            alt="Alhamdulillah"
            className="w-24 sm:w-40"
            width={800}
            height={90}
          />
        </div>

        {/* Heading */}
        <h2 className="font-serif text-[2.2rem] sm:text-[3rem] font-normal text-black text-center mb-4">
          Our students&apos; success stories write themselves
        </h2>

        {/* Ornamental divider */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="h-px w-16 bg-black/20" />
          <div className="w-2 h-2 rotate-45 bg-black" />
          <div className="h-px w-16 bg-black/20" />
        </div>

        {/* Slider */}
        <TestimonialSlider items={items} />
      </div>
    </section>
  );
}