import Image from "next/image";
import Link from "next/link";

const courses = [
  {
    number: "01",
    image: "/quran-reading.jpg",
    title: "Quranic Arabic Foundations",
    tag: "Beginners & Non-Readers",
    description:
      "Designed for adults and older children with no prior Arabic reading ability. The programme moves from letter mechanics through to independent reading of actual Quranic text, with pronunciation correct from the first session rather than retrofitted later.",
  },
  {
    number: "02",
    image: "/tajweed.jpg",
    title: "Tajweed Rules Mastery",
    tag: "Intermediate Learners",
    description:
      "For learners who read but want precision. Covers all 20 Tajweed rules with phonetic rationale behind each — not just what the rule is but why it exists and how it functions across different phonetic contexts. Can be taken standalone or combined with the Foundations programme.",
  },
  {
    number: "03",
    image: "/memorization.jpg",
    title: "Structured Hifz Programme",
    tag: "Memorisation",
    description:
      "Full Quran memorisation is achievable with the right methodology. Builds on a retention-first structure, integrates Tajweed from day one, and uses layered review protocols to move content into long-term memory. Designed for working adults with realistic daily time constraints.",
  },
  {
    number: "04",
    image: "/islamic-studies.jpg",
    title: "Quranic Interpretation Essentials",
    tag: "Understanding & Depth",
    description:
      "Reading and memorising the Quran becomes a different experience when you understand what you are engaging with. Explores selected Surahs through historical context, vocabulary depth, thematic structure, and connection to lived experience. Available standalone or in combination with other programmes.",
  },
];

function CoursesSection() {
  return (
    <section className="py-20 px-6 " id="courses">
      <div className="max-w-[1200px] mx-auto">

        {/* Heading */}
        <div className="text-center mb-20">
          <div className="flex items-center justify-center">
            <Image 
              style={{ height: "auto" }} 
              src="/quote.png"
              alt="Bismillah"
              className="w-64 sm:w-90"
                  width={600}
                  height={224}
            />
          </div>
          <h2 className="font-serif text-[2.4rem] sm:text-[3.2rem] font-normal text-black mb-6 leading-tight">
            Learn in every way your heart desires
          </h2>
          <p className="text-gray-500 text-lg max-w-[640px] mx-auto leading-relaxed">
            Four structured programmes — each designed around a specific learning goal,
            delivered one-on-one with a certified tutor.
          </p>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-left mb-16">
          {courses.map((course, i) => (
            <div
              key={i}
              className="card-hover group cursor-pointer bg-white rounded-2xl overflow-hidden border border-[#e5e5e5] flex flex-col h-full"
            >
              {/* Image */}
              <div className="relative w-full h-56 overflow-hidden flex-shrink-0">
                <Image 
                  // style={{ width: "auto", height: "auto" }} 
                  src={course.image}
                  alt={course.title}
                  width={600}
                  height={324}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  unoptimized
                />
                {/* <span className="absolute top-4 left-4 bg-black text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                  {course.number}
                </span> */}
              </div>

              {/* Text */}
              <div className="p-7 flex flex-col gap-3 flex-1">
                <span className="text-xs font-semibold tracking-widest text-gray-400 uppercase">
                  {course.tag}
                </span>
                <h3 className="font-sans font-semibold text-lg text-black leading-snug">
                  {course.title}
                </h3>
                <p className="text-sm text-gray-500 font-sans leading-relaxed flex-1">
                  {course.description}
                </p>
                <Link
                  href="/courses"
                  className="mt-3 text-sm font-semibold text-black border-b border-black pb-0.5 self-start hover:opacity-50 transition-opacity"
                >
                  Learn more →
                </Link>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

export default CoursesSection;
