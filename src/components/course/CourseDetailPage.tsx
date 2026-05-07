"use client";
import { useLanguage } from "@/providers/LanguageProvider";
import { NavbarLanding } from "@/components/NavbarLanding";
import FooterSection from "@/components/FooterSection";
import Image from "next/image";
import Link from "next/link";

type CourseKey = "quranReading" | "tajweed" | "quranMemorization" | "qaida" | "languageCourses";

interface CourseDetailPageProps {
  courseKey: CourseKey;
  imageSrc: string;
}

export default function CourseDetailPage({ courseKey, imageSrc }: CourseDetailPageProps) {
  const { t } = useLanguage();
  const course = t.coursesPages[courseKey];

  return (
    <div
      className="w-full min-h-screen"
      style={{
        backgroundImage: `
          linear-gradient(rgba(250, 250, 250, 0.7), rgba(245, 245, 245, 0.7)),
          url('/bg-pattern.png')
        `,
        backgroundRepeat: "repeat",
        backgroundSize: "auto",
      }}
    >
      <NavbarLanding />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div 
          className={`max-w-[1000px] mx-auto flex flex-col md:flex-row items-center gap-10 ${useLanguage().language === 'ar' ? 'md:flex-row-reverse' : ''}`}
          dir={useLanguage().language === "ar" ? "rtl" : "ltr"}
        >
          <div className={`flex-1 ${useLanguage().language === 'ar' ? 'text-right' : ''}`}>
            <h1 className="font-serif text-[2.6rem] sm:text-[3.6rem] font-bold text-black leading-tight mb-4">
              {course.title}
            </h1>
            <p className="text-xl font-medium text-gray-700 mb-4">
              {course.subtitle}
            </p>
            <p className="text-gray-500 text-base leading-relaxed mb-8">
              {course.description}
            </p>
            <Link href="/#contact-cta" className="btn-accent text-base px-8 py-3.5">
              {course.ctaButton}
            </Link>
          </div>
          <div className="w-full md:w-[45%] flex-shrink-0">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] shadow-lg">
              <Image
                src={imageSrc}
                alt={course.title}
                width={600}
                height={450}
                className="object-cover"
                unoptimized
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="px-6 py-16 bg-white">
        <div 
          className="max-w-[1000px] mx-auto grid grid-cols-1 md:grid-cols-2 gap-16"
          dir={useLanguage().language === "ar" ? "rtl" : "ltr"}
        >
          {/* Left Column */}
          <div className={`space-y-12 ${useLanguage().language === 'ar' ? 'text-right' : ''}`}>
            <div>
              <h2 className="font-serif text-[2rem] font-bold text-black mb-6">
                {course.learnTitle}
              </h2>
              <ul className="space-y-4">
                {course.learnItems.map((item: string, i: number) => (
                  <li key={i} className={`flex items-start gap-3 ${useLanguage().language === 'ar' ? 'flex-row-reverse' : ''}`}>
                    <span className="w-5 h-5 rounded-full bg-black flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5L4 7L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-serif text-[2rem] font-bold text-black mb-6">
                {course.whoTitle}
              </h2>
              <ul className="space-y-4">
                {course.whoItems.map((item: string, i: number) => (
                  <li key={i} className={`flex items-start gap-3 ${useLanguage().language === 'ar' ? 'flex-row-reverse' : ''}`}>
                    <span className="w-2 h-2 rounded-full bg-[#d4f000] flex-shrink-0 mt-2 border border-black/10" />
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column */}
          <div className={`space-y-12 ${useLanguage().language === 'ar' ? 'text-right' : ''}`}>
            <div>
              <h2 className="font-serif text-[2rem] font-bold text-black mb-6">
                {course.featuresTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {course.features.map((feature: string, i: number) => (
                  <div key={i} className="border border-gray-200 rounded-xl p-4 bg-gray-50">
                    <span className="font-medium text-gray-800 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-serif text-[2rem] font-bold text-black mb-6">
                {course.formatTitle}
              </h2>
              <div className="bg-[#fafafa] border border-gray-200 rounded-xl p-6">
                <ul className="space-y-4">
                  {course.formatItems.map((item: string, i: number) => (
                    <li key={i} className={`flex items-center gap-3 border-b border-gray-100 last:border-0 pb-3 last:pb-0 ${useLanguage().language === 'ar' ? 'flex-row-reverse' : ''}`}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-black">
                        <path d="M8 1.5C4.41015 1.5 1.5 4.41015 1.5 8C1.5 11.5899 4.41015 14.5 8 14.5C11.5899 14.5 14.5 11.5899 14.5 8C14.5 4.41015 11.5899 1.5 8 1.5ZM8 4.5V8.5H11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span className="text-gray-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Bottom CTA */}
      <section className="py-20 px-6 bg-[#fafafa]">
        <div 
          className={`max-w-[700px] mx-auto text-center ${useLanguage().language === 'ar' ? 'text-right' : ''}`}
          dir={useLanguage().language === "ar" ? "rtl" : "ltr"}
        >
          <h2 className="font-serif text-[2.5rem] sm:text-[3.2rem] font-bold text-black leading-tight mb-4">
            {course.ctaTitle}
          </h2>
          <p className="text-gray-500 text-lg mb-8">
            {course.ctaDescription}
          </p>
          <div className="flex justify-center">
            <Link href="/#contact-cta" className="btn-accent text-base px-10 py-4">
              {course.ctaButton}
            </Link>
          </div>
        </div>
      </section>

      <FooterSection />
    </div>
  );
}
