import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { NavbarLanding } from "@/components/NavbarLanding";
import FooterSection from "@/components/FooterSection";

export const metadata: Metadata = {
  title: "Courses — Learn Quran Online",
  description:
    "Detailed structure, realistic timelines, and honest outcome descriptions for all four Quran learning programmes.",
};

const programmes = [
  {
    number: "01",
    image: "/quran-reading.jpg",
    tag: "Beginner",
    title: "Quranic Arabic Foundations",
    meta: "12–16 weeks  ·  2 sessions weekly  ·  Beginner",
    overview:
      "This is where most adult learners begin. The programme teaches reading from its foundational mechanics — not by rushing through the alphabet but by establishing correct pronunciation from the first session. Students leave with the ability to read actual Quranic text independently, not just isolated letter exercises.",
    timeline: [
      { period: "Weeks 1–4", detail: "Arabic letter mechanics, mouth-position training, vowel mark fundamentals" },
      { period: "Weeks 5–8", detail: "Connected letter forms, combination patterns, basic word recognition" },
      { period: "Weeks 9–12", detail: "Reading short Surahs from actual Quranic text with instructor guidance" },
      { period: "Weeks 13–16", detail: "Independent reading of longer passages at natural pace with accuracy" },
    ],
    method:
      "Two sessions weekly (50 minutes each) combined with daily 20-minute recorded practice submissions. The instructor reviews each recording, identifies specific errors, and provides precise correction notes. Progress is tracked at four-week intervals with a formal skill assessment.",
    outcomes: [
      "Arabic letter recognition with correct mouth-position mechanics",
      "Short and long vowels, diacritical marks, and their reading rules",
      "Letter combination patterns and connected-form fluency",
      "Progressive application to authentic Quranic passages",
      "Recorded practice review with targeted correction",
      "Monthly skill assessments with written progress summary",
    ],
  },
  {
    number: "02",
    image: "/tajweed.jpg",
    tag: "Intermediate",
    title: "Tajweed Rules Mastery",
    meta: "8–12 weeks  ·  2 sessions weekly  ·  Intermediate",
    overview:
      "Functional readers who want precision. This programme addresses the gap between reading and reading correctly — covering all 20 Tajweed rules with phonetic rationale, practical application in context, and recorded feedback loops that identify what the learner cannot hear themselves.",
    timeline: [
      { period: "Weeks 1–3", detail: "Foundational rules — Noon and Meem Sakin, Madd categories, Qalqalah" },
      { period: "Weeks 4–6", detail: "Intermediate rules — Idgham, Ikhfa, Iqlab applied across different phonetic environments" },
      { period: "Weeks 7–9", detail: "Advanced rules — Lam and Ra characteristics, Hamzah types, Waqf rules" },
      { period: "Weeks 10–12", detail: "Integration practice — all rules applied naturally across full Surah recitations" },
    ],
    method:
      "Each rule set spans 2–3 sessions. The instructor guides application through live recitation analysis, identifying errors the student cannot self-detect. Recorded submissions between sessions allow the instructor to track improvement and adjust focus. Assessment at weeks 6 and 12.",
    outcomes: [
      "Systematic study of all 20 Tajweed rules with phonetic explanation",
      "Rule application across different word positions and surrounding sounds",
      "Identifying subtle pronunciation errors through recorded analysis",
      "Distinguishing between phonetically similar sounds that affect meaning",
      "Practice applied to selected Surahs, not isolated exercises",
      "Assessment of rule application without conscious prompting",
    ],
  },
  {
    number: "03",
    image: "/memorization.jpg",
    tag: "Committed Learners",
    title: "Structured Hifz Programme",
    meta: "2.5–3.5 years  ·  1–2 sessions weekly  ·  Committed Learners",
    overview:
      "Full Quran memorisation is achievable with the right methodology. This programme builds on a retention-first structure, integrates Tajweed from day one, and uses layered review protocols to move content into long-term memory rather than relying on repetition volume. Designed for working adults with realistic daily time constraints.",
    timeline: [
      { period: "Phase 1", detail: "Assessment, methodology introduction, and first Juz with full retention verification" },
      { period: "Phase 2", detail: "Systematic progression through Juz with layered review — new, recent, and older material each session" },
      { period: "Phase 3", detail: "Consolidation of all memorised content with weekly retention checks" },
      { period: "Completion", detail: "Full Quran memorised with verified retention rate above 95%" },
    ],
    method:
      "Sessions balance new memorisation with layered review. Memory-anchoring techniques specific to Quranic content are introduced: phonetic patterns, verse-end rhyme structures, and thematic grouping. Weekly accountability check-ins track retention rates, not just verse count.",
    outcomes: [
      "Customised memorisation approach matched to your learning style",
      "Layered review protocol: new, recent, and older material each session",
      "Memory-anchoring techniques specific to Quranic text patterns",
      "Weekly verification of retention rate, not only verse count",
      "Tajweed integrated from the start — not applied later as a fix",
      "Instructor availability for questions and accountability between sessions",
    ],
  },
  {
    number: "04",
    image: "/islamic-studies.jpg",
    tag: "All Levels",
    title: "Quranic Interpretation Essentials",
    meta: "Flexible duration  ·  1–2 sessions weekly  ·  All Levels",
    overview:
      "Reading and memorising the Quran becomes a different experience when you understand what you are engaging with. This programme explores selected Surahs through their historical context, vocabulary depth, thematic structure, and connection to lived experience. Available standalone or in combination with other programmes.",
    timeline: [
      { period: "Module 1", detail: "Historical context and revelation circumstances — Asbab al-Nuzul for selected Surahs" },
      { period: "Module 2", detail: "Vocabulary depth — key terms, root meanings, and usage patterns across the Quran" },
      { period: "Module 3", detail: "Thematic structure — how Surahs are organised and what connects their sections" },
      { period: "Module 4", detail: "Classical Tafseer sources — introduction to scholarly method and primary references" },
    ],
    method:
      "Each Surah study spans 3–5 sessions. The instructor guides vocabulary analysis, contextual background, and thematic unpacking. Students receive reading materials from established Tafseer sources for independent study between sessions. Discussion is encouraged — passive listening is not the format.",
    outcomes: [
      "Historical context and revelation circumstances for selected Surahs",
      "Vocabulary depth: key words, their root meanings, and usage patterns",
      "Thematic connections across different chapters and contexts",
      "Introduction to classical Tafseer sources and scholarly method",
      "Relevance of understanding to practice and personal reflection",
      "Available standalone or alongside any other programme",
    ],
  },
];

const combinations = [
  {
    title: "Foundations + Tajweed",
    duration: "20–28 weeks",
    description: "Learn to read correctly from the start. The most common pathway for new learners.",
  },
  {
    title: "Tajweed + Interpretation",
    duration: "10–14 weeks",
    description: "Precision and understanding combined. For readers who want both accuracy and depth.",
  },
  {
    title: "Hifz + Interpretation",
    duration: "Multi-year",
    description: "Memorisation enriched by meaning. Parallel interpretation modules run alongside Hifz sessions.",
  },
  {
    title: "Foundations + Interpretation",
    duration: "Flexible",
    description: "Read and understand simultaneously for a connected early learning experience.",
  },
];

export default function CoursesPage() {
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

      {/* Hero */}
      <section className="pt-20 px-6">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="flex items-center justify-center">
            <Image 
  style={{ height: "auto" }} 
              src="/bismillah.png"
              alt="Bismillah"
              width={320}
              height={80}
              className="w-64 sm:w-80"
            />
          </div>
          <h1 className="font-serif text-[2.4rem] sm:text-[3.4rem] font-normal text-black leading-tight mb-6">
            Four programmes.<br />One goal.
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed max-w-[800px] mx-auto mb-4">
            Each programme below reflects years of work with learners across different backgrounds
            and goals. Detailed structure, realistic timelines, and honest outcome descriptions —
            so you can evaluate fit before committing.
          </p>
          <p className="text-gray-400 text-sm leading-relaxed max-w-[560px] mx-auto mb-10">
            Programmes are not off-the-shelf courses — they are structured learning pathways
            delivered through personalised one-on-one instruction. Each includes a progression
            timeline, skill milestones, and a teaching methodology tailored to its objectives.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/#pricing" className="btn-accent text-base px-10 py-4">
              Start Free Trial
            </Link>
            <Link href="/#contact-cta" className="btn-outline text-base px-10 py-4">
              Book Assessment Call
            </Link>
          </div>
        </div>
      </section>

      {/* Programme detail rows */}
      <main className="px-6 py-24">
        <div className="max-w-[1100px] mx-auto flex flex-col">
          {programmes.map((prog, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div key={idx} className="py-24 first:pt-0">
                <div className={`flex flex-col ${isEven ? "md:flex-row" : "md:flex-row-reverse"} gap-16 items-stretch`}>

                  {/* Image — stretches full height of content */}
                  <div className="w-full md:w-[40%] flex-shrink-0">
                    <div className="relative w-full h-64 md:h-full min-h-[500px] rounded-2xl overflow-hidden sticky top-24">
                      <Image 
                        style={{ width: "auto" }} 
                        src={prog.image}
                        alt={prog.title}
                        width={800}
                        height={800}
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="w-full md:w-[60%] flex flex-col gap-8">

                    {/* Header */}
                    <div>
                      <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-3">
                        {prog.tag}
                      </p>
                      <h2 className="font-serif text-[1.9rem] sm:text-[2.4rem] font-normal text-black leading-snug mb-2">
                        {prog.title}
                      </h2>
                      <p className="text-xs text-gray-400 tracking-wide">{prog.meta}</p>
                    </div>

                    {/* Overview */}
                    <div>
                      <p className="text-xs font-bold tracking-widest text-black uppercase mb-3">Overview</p>
                      <p className="text-sm text-gray-600 leading-relaxed">{prog.overview}</p>
                    </div>

                    {/* Progression Timeline */}
                    <div>
                      <p className="text-xs font-bold tracking-widest text-black uppercase mb-4">
                        Progression Timeline
                      </p>
                      <div className="flex flex-col gap-3">
                        {prog.timeline.map((t, ti) => (
                          <div key={ti} className="flex gap-4 items-start">
                            <span className="text-xs font-semibold text-black bg-[#f5f5f5] px-3 py-1.5 rounded-full whitespace-nowrap flex-shrink-0">
                              {t.period}
                            </span>
                            <p className="text-sm text-gray-500 leading-relaxed pt-1">{t.detail}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Teaching Method */}
                    <div>
                      <p className="text-xs font-bold tracking-widest text-black uppercase mb-3">
                        Teaching Method
                      </p>
                      <p className="text-sm text-gray-600 leading-relaxed">{prog.method}</p>
                    </div>

                    {/* Learning Outcomes */}
                    <div>
                      <p className="text-xs font-bold tracking-widest text-black uppercase mb-4">
                        Learning Outcomes
                      </p>
                      <ul className="flex flex-col gap-2.5">
                        {prog.outcomes.map((o, oi) => (
                          <li key={oi} className="flex items-start gap-3">
                            <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-black flex-shrink-0" />
                            <span className="text-sm text-gray-600 leading-relaxed">{o}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href="/#contact-cta"
                      className="inline-flex items-center justify-center self-start bg-black text-white font-semibold text-sm px-8 py-3.5 rounded-full hover:bg-black/80 transition-colors"
                    >
                      Book Assessment Call
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Combination Pathways */}
      <section className="pb-20 px-6 border-t border-[#f0f0f0]">
        <div className="max-w-[1100px] mx-auto">
          <div className="text-center mb-14">
            <h2 className="font-serif text-[2rem] sm:text-[2.6rem] font-normal text-black mb-4">
              Programmes that work together
            </h2>
            <p className="text-gray-500 text-base max-w-[500px] mx-auto leading-relaxed">
              All combinations begin with an assessment call to confirm realistic scope
              based on your available time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {combinations.map((c, i) => (
              <div key={i} className="bg-white border border-[#ebebeb] rounded-2xl p-6 flex flex-col gap-3">
                <span className="text-xs font-semibold text-black bg-[#f5f5f5] px-3 py-1.5 rounded-full self-start">
                  {c.duration}
                </span>
                <h3 className="font-sans font-semibold text-sm text-black leading-snug">
                  {c.title}
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <FooterSection />
    </div>
  );
}
