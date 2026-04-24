"use client";
import { useEffect, useRef, useState } from "react";
import { NavbarLanding } from "@/components/NavbarLanding"
import FooterSection from "@/components/FooterSection"


const values = [
  {
    title: "Expertise Over Convenience",
    body: "We will not simplify instruction to make teaching easier. Proper Quranic education has depth. Technology helps us deliver that depth without geographic constraint — it does not replace it.",
  },
  {
    title: "Transparency Over Claims",
    body: "Our instructor qualifications are verifiable. Our programme timelines are realistic. Our pricing is disclosed before commitment. Trust is built through accuracy, not marketing language.",
  },
  {
    title: "Accountability Over Motivation",
    body: "Consistent progress requires structure, not inspiration. We provide recorded feedback, monthly assessments, and regular check-ins. Motivation is your business. Accountability is ours.",
  },
  {
    title: "Genuine Competence",
    body: "Success means demonstrable skill: actual reading ability, verifiable retention, real understanding. Not completion certificates, not course hours — measurable competence.",
  },
  {
    title: "Individual Adaptation",
    body: "No single method works for every learner. Your programme adapts to your learning style, schedule, and goals — not the other way around.",
  },
  {
    title: "Accessibility",
    body: "Quranic learning is not for the privileged few with optimal circumstances. We remove artificial barriers while maintaining educational rigour.",
  },
]

const approach = [
  {
    title: "Structured Curriculum",
    body: "Learning is progression through defined skill levels, each building on previous mastery. This structure prevents the gaps that appear when learners jump ahead or skip foundational mechanics. It also makes progress visible — both to the student and instructor.",
  },
  {
    title: "Diagnosis Before Instruction",
    body: "Every programme begins with a genuine assessment. Not a placement quiz — an actual conversation and skill evaluation that identifies where you are, what specific gaps exist, and what approach will address them.",
  },
  {
    title: "Corrective Feedback Loops",
    body: "Students submit daily practice recordings. Instructors analyse them and provide specific, actionable correction. This creates accountability between sessions and allows errors to be caught before they become habits.",
  },
  {
    title: "Retention-First Memorisation",
    body: "For Hifz students, volume of memorisation is meaningless without retention. Our review protocols are designed to move content into long-term memory through spaced repetition. Students who follow the system retain what they memorise.",
  },
  {
    title: "Community Connection",
    body: "Learning in isolation is harder than learning with peers facing similar challenges. We facilitate connection among students at similar stages for shared accountability, motivation, and practical benefit.",
  },
]

const storyParagraphs = [
  {
    label: "The Problem",
    text: "Learn Quran Online grew from a specific frustration: serious, committed adults who wanted to learn the Quran were being failed by the options available to them. Apps offered gamified stimulation without correction. Group classes moved at the pace of the median student, not the individual. Local instructors were often excellent reciters but had little formal training in how to teach — which are different skills.",
  },
  {
    label: "The Insight",
    text: "The barriers were real. But they were also solvable. Online instruction, handled correctly, removes the geography constraint entirely. Personalised curriculum design removes the generic-pace constraint. Careful instructor selection and training removes the expertise gap.",
  },
  {
    label: "The Result",
    text: "That is what Learn Quran Online is: a structured, accountable, personalised learning environment for adults and children who take Quranic education seriously and want results proportional to their effort.",
  },
]

// ── Image Placeholder ─────────────────────────────────────────────────────
function ImagePlaceholder({
  label,
  aspectClass = "aspect-[4/3]",
  className = "",
}: {
  label: string;
  aspectClass?: string;
  className?: string;
}) {
  return (
    <div
      className={`${aspectClass} ${className} w-full rounded-2xl bg-[#f0ede8] border border-dashed border-[#c8c4bc] flex flex-col items-center justify-center gap-3 overflow-hidden`}
    >
      {/* Camera / image icon */}
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#a09890"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="8" width="18" height="13" rx="2" />
        <path d="M8 8V6a4 4 0 0 1 8 0v2" />
        <circle cx="12" cy="14" r="3" />
      </svg>
      <span className="text-[11px] font-medium tracking-widest text-[#a09890] uppercase text-center px-4 leading-relaxed">
        {label}
      </span>
    </div>
  )
}

// ── Animation helpers ─────────────────────────────────────────────────────
function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true) },
      { threshold: 0.15 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
    >
      {children}
    </div>
  )
}

// ── Story section ─────────────────────────────────────────────────────────
function StorySection() {
  return (
    <div className="flex flex-col gap-16">
      {/* Story paragraphs with timeline */}
      <div className="relative flex flex-col gap-0">
        <div className="absolute left-[18px] top-0 bottom-0 w-[1px] bg-[#e5e5e5]" />
        {storyParagraphs.map((p, i) => (
          <FadeIn key={i} delay={i * 120}>
            <div className="flex gap-8 pb-12 last:pb-0">
              <div className="relative flex-shrink-0 w-9 flex flex-col items-center">
                <div className="w-3 h-3 rounded-full bg-black border-2 border-white ring-1 ring-black mt-1 z-10" />
              </div>
              <div className="flex-1 pt-0">
                <span className="text-[10px] font-bold tracking-widest text-gray-400 uppercase block mb-2">
                  {p.label}
                </span>
                <p className="text-gray-600 text-base leading-[1.85]">{p.text}</p>
              </div>
            </div>
          </FadeIn>
        ))}
      </div>

      {/* ── IMAGE SLOT: Our Story visual ───────────────────────────────────
           Replace <ImagePlaceholder> with an <img> tag pointing to your photo.
           Suggested: a candid photo of a student/teacher session, or the team.
           Recommended size: 1600×900px (16:9) or 1200×800px (3:2).
      ─────────────────────────────────────────────────────────────────── */}
      <FadeIn delay={80}>
        <img src="/reading-room.png" alt="quran" className="rounded-md w-200"/>
      </FadeIn>
    </div>
  )
}

// ── Values grid ───────────────────────────────────────────────────────────
function ValuesGrid({ values }: { values: { title: string; body: string }[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      {values.map((v, i) => (
        <FadeIn key={i} delay={i * 80}>
          <div className="group relative border border-[#ebebeb] rounded-2xl p-7 bg-white overflow-hidden cursor-default transition-all duration-300 hover:border-black hover:shadow-lg hover:-translate-y-1">
            <div className="absolute inset-0 bg-black translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
            <h3 className="relative z-10 font-sans font-semibold text-sm text-black group-hover:text-white mb-3 transition-colors duration-300">
              {v.title}
            </h3>
            <p className="relative z-10 text-sm text-gray-500 group-hover:text-white/70 leading-relaxed transition-colors duration-300">
              {v.body}
            </p>
          </div>
        </FadeIn>
      ))}
    </div>
  )
}

// ── Page ──────────────────────────────────────────────────────────────────
export default function AboutPage() {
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

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-[760px] mx-auto text-center">
          <div className="flex items-center justify-center">
            <img src="/bismillah.png" alt="Bismillah" className="w-64 sm:w-80" />
          </div>
          <h1 className="font-serif text-[2.6rem] sm:text-[3.6rem] font-normal text-black leading-tight mb-7">
            Teaching the Quran<br />With Purpose
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed max-w-[700px] mx-auto">
            We do not teach recitation as performance. We teach Quranic learning as a long-term
            discipline — one that requires structure, qualified guidance, and honest accountability
            at every stage.
          </p>

          <div className="mt-14">
            <img src="/quran.png" alt="quran" className="rounded-md w-250"/>
          </div>
        </div>
      </section>

      <main className="px-6">
        <div className="max-w-[860px] mx-auto">

          {/* ── Our Story ─────────────────────────────────────────────── */}
          <section className="py-20">
            <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-10">
              Our Story
            </p>
            <StorySection />
          </section>

          {/* ── Mission ───────────────────────────────────────────────── */}
          <section className="py-20">
            {/* Two-column: text left, image right on md+ */}
            <div className="flex flex-col md:flex-row gap-10 md:gap-14 items-center">
              <div className="flex-1">
                <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-6">
                  Our Mission
                </p>
                <p className="font-serif text-[1.7rem] sm:text-[2.2rem] font-normal text-black leading-snug">
                  To make serious, properly-taught Quranic education accessible to committed learners
                  regardless of where they live, how much time they have, or what level they are starting from.
                </p>
              </div>

              <div className="w-full md:w-[300px] lg:w-[360px] flex-shrink-0">            
                <img src="/reading-room.png" alt="quran" className="rounded-md w-250"/>
              </div>
            </div>
          </section>

          {/* ── Values ────────────────────────────────────────────────── */}
          <section className="py-10">
            <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-12">
              What We Value
            </p>
            <ValuesGrid values={values} />

            <div className="mt-12">
              <FadeIn>  
                <img src="/mosque.png" alt="quran" className="rounded-md w-250 h-100"/>
              </FadeIn>
            </div>
          </section>

          {/* ── Teaching Approach ─────────────────────────────────────── */}
          <section className="py-20">
            <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-12">
              Our Teaching Approach
            </p>

            <div className="py-10">
            <FadeIn>
              <img src="/islamic-studies.jpg" alt="quran" className="rounded-md w-250"/>
            </FadeIn>
            </div>

            <div className="flex flex-col gap-10">
              {approach.map((a, i) => (
                <div key={i} className="flex gap-6 items-start">
                  <div className="relative z-10 flex-shrink-0">
                    <div
                      className="relative flex h-9 w-9 items-center justify-center bg-white"
                      style={{ border: "0.5px solid rgba(0,0,0,0.25)" }}
                    >
                      <div
                        className="absolute inset-[-5px] transition-colors duration-300"
                        style={{
                          border: "0.5px solid rgba(0,0,0,0.25)",
                          transform: "rotate(45deg)",
                        }}
                      />
                      <span className="text-[11px] tracking-widest text-black/80">{i + 1}</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-sans font-semibold text-sm text-black mb-2">{a.title}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{a.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ── Instructor Standards ───────────────────────────────────── */}
          <section className="py-20">
            {/* Two-column: image left, text right on md+ */}
            <div className="flex flex-col-reverse md:flex-row gap-10 md:gap-14 items-center">

              <div className="w-full md:w-[300px] lg:w-[360px] flex-shrink-0">
                <img src="/how-it-works/assessment.png" alt="quran" className="rounded-md w-250"/>
              </div>

              <div className="flex-1">
                <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-6">
                  Our Instructor Standards
                </p>
                <div className="space-y-5 text-gray-600 text-sm leading-[1.85]">
                  <p>
                    Instructors are selected against specific criteria. Recitation ability is necessary but
                    insufficient. We look for formal academic background in Quranic sciences, evidence of
                    effective teaching across different learner types, clear communication ability, professional
                    conduct, and alignment with our student-first values.
                  </p>
                  <p>
                    Every instructor has formal training. Every instructor participates in ongoing quality review.
                    If an instructor-student match is not working, we adjust — learning effectiveness takes
                    precedence over continuity for its own sake.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ── Commitment ────────────────────────────────────────────── */}
          <section className="py-20">
            {/* Two-column: text left, image right on md+ */}
            <div className="flex flex-col md:flex-row gap-10 md:gap-14 items-center">
              <div className="flex-1">
                <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-6">
                  Our Commitment to Students
                </p>
                <p className="font-serif text-[1.5rem] sm:text-[1.9rem] font-normal text-black leading-snug mb-6">
                  Honest feedback is part of what you are paying for.
                </p>
                <p className="text-gray-500 text-sm leading-relaxed max-w-[600px]">
                  We will tell you what your realistic timeline looks like. We will tell you when progress is
                  slower than expected and why. We will tell you if your goals require more commitment than you
                  are currently giving. The alternative is polite underperformance, and that serves no one.
                </p>
              </div>

              <div className="w-full md:w-[280px] lg:w-[340px] flex-shrink-0">
                <img src="/how-it-works/support.png" alt="quran" className="rounded-md w-250"/>
              </div>
            </div>
          </section>

        </div>
      </main>

      {/* ── Bottom CTA ──────────────────────────────────────────────────── */}
      <section className="relative py-12 px-6 overflow-hidden bg-[#fafafa]">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="relative max-w-[700px] mx-auto text-center">
          <h2 className="font-serif text-[2.5rem] sm:text-[3.5rem] font-normal text-black leading-tight mb-6">
            Your journey with the Quran starts here. Let&apos;s begin.
          </h2>
          <p className="text-gray-400 text-lg font-sans mb-10">
            Join thousands of students worldwide who are learning Quran online
            with certified tutors. Your first session is free.
          </p>
          <a href="/#contact-cta" className="btn-accent text-base px-10 py-4">
            Start Free Trial
          </a>
        </div>
      </section>

      <FooterSection />
    </div>
  )
}