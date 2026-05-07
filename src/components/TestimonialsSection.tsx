"use client";

import { useLanguage } from "@/providers/LanguageProvider";
import Image from "next/image";
import type { Testimonial } from "@/lib/testimonials";

// ─── Types ────────────────────────────────────────────────────────────────────

type TestimonialsSectionProps = {
  testimonials: Testimonial[];
};

type SliderItem = {
  name: string;
  role: string;
  location?: string;
  text: string;
  rating?: number;
  image?: string;
};

// ─── Avatar Fallback ──────────────────────────────────────────────────────────

function Avatar({ name, image }: { name: string; image?: string }) {
  if (image) {
    return (
      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-white shadow-sm flex-shrink-0 bg-gray-100">
        <Image src={image} alt={name} width={56} height={56} className="w-full h-full object-cover" />
      </div>
    );
  }

  // Premium initials fallback
  const initial = name.charAt(0).toUpperCase();
  return (
    <div className="w-14 h-14 rounded-full border-2 border-white shadow-sm flex-shrink-0 bg-gradient-to-br from-[#0f3e30] to-[#1a5c48] flex items-center justify-center text-white font-serif text-xl font-bold">
      {initial}
    </div>
  );
}

// ─── Stars ────────────────────────────────────────────────────────────────────

function Stars({ rating = 5 }: { rating?: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`w-4 h-4 ${i < rating ? "text-[#d9b368]" : "text-gray-200"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  const { t, language } = useLanguage();
  const isAr = language === "ar";
  
  const data = t.testimonials;
  const items: SliderItem[] = (data.fallback as SliderItem[]) || testimonials.map((t) => ({
    name: t.author,
    role: t.role,
    location: t.location,
    text: t.quote,
    rating: t.rating || 5,
    image: t.photo
  }));

  return (
    <section className="py-24 px-6 bg-[#fcfaf8]" id="testimonials">
      <div className="max-w-[1200px] mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Image 
              style={{ height: "auto" }} 
              src="/alhamdulillah.png"
              alt="Alhamdulillah"
              className="w-32 sm:w-48 opacity-80"
              width={800}
              height={90}
            />
          </div>
          
          {data.badge && (
            <div className="inline-block bg-[#0f3e30]/5 text-[#0f3e30] font-semibold tracking-wider uppercase text-xs px-4 py-1.5 rounded-full mb-4 font-sans">
              {data.badge}
            </div>
          )}

          <h2 className="font-serif text-[2.5rem] sm:text-[3.5rem] font-medium text-[#0f3e30] text-center mb-6 leading-tight">
            {data.heading}
          </h2>

          {data.subtitle && (
            <p className="text-gray-600 font-sans text-lg max-w-[600px] mx-auto leading-relaxed">
              {data.subtitle}
            </p>
          )}
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((item, idx) => (
            <div 
              key={idx}
              dir={isAr ? "rtl" : "ltr"}
              className={`bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:border-[#d9b368]/30 transition-all duration-300 flex flex-col h-full ${isAr ? "text-right" : "text-left"}`}
            >
              <div className={`flex items-center gap-4 mb-6 ${isAr ? "flex-row-reverse" : ""}`}>
                <Avatar name={item.name} image={item.image} />
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#0f3e30] leading-tight">
                    {item.name}
                  </h3>
                  <p className="text-sm text-gray-500 font-sans mt-0.5">
                    {item.role}{item.location ? ` • ${item.location}` : ""}
                  </p>
                </div>
              </div>

              <div className={`mb-4 ${isAr ? "flex justify-end" : ""}`}>
                <Stars rating={item.rating} />
              </div>

              <p className="text-gray-600 font-sans text-sm leading-relaxed flex-grow italic">
                "{item.text}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}