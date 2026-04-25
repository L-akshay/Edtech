import type { HeroContent } from "@/lib/home";
import Image from "next/image";
import Link from "next/link";

function HeroSection({ content }: { content: HeroContent }) {
  const headline = content.headline ?? "Learn Quran from the\nComfort of Your Home";
  const subheadline =
    content.subheadline ??
    "Connect with certified Quran tutors for live, one-on-one sessions. Tajweed, reading, and memorization — for every age and level.";
  const ctas = content.ctas ?? [
    { text: "Start Free Trial", link: "/#pricing" },
    { text: "Explore Courses", link: "/courses" },
  ];

  return (
    <section className="relative w-full min-h-screen overflow-hidden pb-5 mb-20">
      {/* Looping background video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        src="/hero-section.mp4"
      />

      {/* Dark overlay so text is readable */}
      <div className="absolute inset-0 bg-black/55" />

      {/* Text content on top */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 text-center pt-16">
        <div className="max-w-[860px] w-full mx-auto">
          {/* Bismillah — centered, white tinted */}
          <div className="flex items-center justify-center mb-6">
            <Image 
  style={{ height: "auto" }} 
              src="/bismillah.png"
              alt="Bismillah"
              className="w-64 sm:w-80 brightness-0 invert opacity-90"
              width={80}
              height={80}
            />
          </div>
          <h1 className="font-serif text-[2.6rem] sm:text-[3.2rem] lg:text-[4.2rem] font-normal leading-[1.08] tracking-tight text-white mb-6 whitespace-pre-line">
            {headline}
          </h1>
          <p className="text-lg sm:text-xl text-white/80 max-w-[580px] mx-auto mb-10 leading-relaxed">
            {subheadline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {ctas[0] && (
              <Link href={ctas[0].link} className="btn-accent text-base px-8 py-4">
                {ctas[0].text}
              </Link>
            )}
            {ctas[1] && (
              <Link
                href={ctas[1].link}
                className="text-base px-8 py-4 rounded-full border-2 border-white text-white font-semibold hover:bg-white hover:text-black transition-colors whitespace-nowrap"
              >
                {ctas[1].text}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
