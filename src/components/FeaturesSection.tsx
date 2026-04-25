// "use client";

// import { useRef } from "react";
// import type { FeaturesContent } from "@/lib/home";
// import Image from "next/image";

// const caseStudies = [
//   {
//     number: "01",
//     name: "Sarah, 28",
//     subtitle: "Non-Reader to Confident Reciter",
//     background: "No prior Arabic knowledge",
//     goal: "Independent Quranic reading",
//     challenge:
//       "Sarah had wanted to read the Quran since childhood. Every attempt — apps, YouTube tutorials, sporadic mosque classes — ended in frustration. The root problem was not motivation. It was the absence of structured, corrective feedback in real time. By the time she joined she could not distinguish several similar-looking letters and had developed several ingrained mispronunciations.",
//     approach:
//       "Sarah was placed in our Quranic Arabic Foundations programme. Her instructor began with mouth-position mechanics before moving to letter recognition, ensuring each sound was produced correctly from the start. Session recordings allowed the instructor to identify and address specific phonetic gaps week by week. Practice assignments were designed to reinforce each lesson's skill within her two-sessions-per-week constraint.",
//     results: [
//       "Month 2 — Recognising all letters in isolation and connected form with consistent accuracy",
//       "Month 4 — Reading short Surahs at a natural pace with no phonetic prompting",
//       "Month 6 — Reading Surah Al-Fatiha with full Tajweed rules applied independently",
//       "Month 8 — Attending Friday prayers and following recitation without assistance for the first time",
//     ],
//     imgSrc: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80",
//   },
//   {
//     number: "02",
//     name: "Ahmed, 34",
//     subtitle: "Structured Hifz After Three Years of Stalling",
//     background: "Elementary reading level, working professional",
//     goal: "Complete Hifz memorisation",
//     challenge:
//       "Ahmed had been attempting memorisation informally for three years. He had isolated passages memorised but no coherent system linking them. When his local teacher relocated he lost his only accountability structure and progress stalled entirely. He could only commit 45 minutes daily due to work and family obligations.",
//     approach:
//       "We enrolled Ahmed in our Structured Hifz Programme with a retention-first approach. Instead of maximising new verses per week, we designed a daily schedule balancing new memorisation with layered review. His instructor introduced memory-anchoring techniques specific to Quranic content: phonetic patterns, verse-end rhyme structures, and thematic grouping. Weekly accountability check-ins tracked retention rates, not just verse count.",
//     results: [
//       "Year 1 — 8 chapters memorised with a verified retention rate above 95%",
//       "Year 2 — 18 chapters complete; cited by community members for accuracy during Tarawih",
//       "Year 3 — 28 of 30 chapters complete, on schedule to finish within eight months",
//     ],
//     imgSrc: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
//   },
//   {
//     number: "03",
//     name: "Fatima, 31",
//     subtitle: "Tajweed Mastery for Teaching Others",
//     background: "Functional reader with informal learning background",
//     goal: "Lead a women's Tajweed study circle",
//     challenge:
//       "Fatima could read the Quran but knew her pronunciation had gaps she could not independently identify. She wanted to lead a halaqah at her local mosque but felt the responsibility required more than basic reading ability. Online resources gave her contradictory guidance. What she needed was authoritative explanation of the reasoning behind each rule.",
//     approach:
//       "Fatima's programme focused on the Advanced Tajweed Specialisation track. Her instructor explained not only the 20 rules but why each exists, what phonetic function it serves, and how it behaves across word positions. Recorded recitation analysis allowed both instructor and student to identify subtle errors. By midpoint, she was studying the pedagogical methods she would eventually use when teaching others.",
//     results: [
//       "Month 4 — Full application of all primary Tajweed rules across tested Surahs without prompting",
//       "Month 6 — Launched women's halaqah with 12 participants",
//       "Ongoing — Several halaqah students now apply rules independently and teach family members",
//     ],
//     imgSrc: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=800&q=80",
//   },
//   {
//     number: "04",
//     name: "Mariam & Aisha, 8",
//     subtitle: "Building Genuine Love, Not Just Habit",
//     background: "Child with no formal Quranic background",
//     goal: "Strong Quranic foundation with intrinsic motivation",
//     challenge:
//       "Mariam had tried mosque classes twice. Both times Aisha lost interest within months. The format was group-based, the pace generic, and correction often came without explanation. Mariam wanted her daughter to love the Quran — not to check a box. She was as concerned about attitude and engagement as she was about skill.",
//     approach:
//       "Aisha was enrolled in our Children's Quranic Development programme with an instructor selected for both pedagogical expertise and the ability to make content genuinely interesting for young learners. Sessions used narrative connections to Quranic content, age-appropriate exploration of meaning, and frequent short wins to sustain momentum. Mariam received weekly parent guidance notes on how to support practice at home.",
//     results: [
//       "Month 3 — Reading 5 short Surahs confidently; no longer needed prompting to begin practice",
//       "Month 6 — Reading 8 chapters; began asking parents questions about verse meanings independently",
//       "Family outcome — Mariam reports the household's relationship with the Quran changed; Aisha now initiates it",
//     ],
//     imgSrc: "https://images.unsplash.com/photo-1476703993599-0035a21b17a9?w=800&q=80",
//   },
// ];

// /* ─── component ───────────────────────────────────────────────────── */

// export default function FeaturesSection({
//   content,
// }: {
//   content?: FeaturesContent | null;
// }) {
//   return (
//     <>
//       {/* ═══════════════════════════════════════════════════════════════
//           CASE STUDIES
//       ═══════════════════════════════════════════════════════════════ */}
//       <div style={{ padding: "7rem 1.5rem" }}>
//         <div style={{ maxWidth: "1100px", margin: "0 auto" }}>

//           {/* Header */}
//           <div style={{ textAlign: "center", marginBottom: "5rem" }}>
//             <p style={{
//               fontSize: "0.7rem",
//               letterSpacing: "0.22em",
//               textTransform: "uppercase",
//               color: "#888",
//               marginBottom: "1rem",
//               fontFamily: "sans-serif",
//             }}>
//               Case Studies
//             </p>
//             <h2 style={{
//               fontFamily: "'Playfair Display', serif",
//               fontSize: "clamp(1.9rem, 4vw, 3rem)",
//               fontWeight: 400,
//               color: "#111",
//               lineHeight: 1.15,
//               margin: "0 0 1.2rem",
//             }}>
//               Learners Transforming Their Quranic Journey
//             </h2>
//             <p style={{
//               color: "#666",
//               fontSize: "clamp(0.9rem, 1.3vw, 1rem)",
//               maxWidth: "620px",
//               margin: "0 auto",
//               lineHeight: 1.7,
//               fontFamily: "sans-serif",
//             }}>
//               From first-time readers to dedicated Hafiz students — every path is different.
//               What stays constant is personalised guidance, structured accountability, and measurable progress.
//             </p>
//           </div>

//           {/* Case study rows */}
//           {caseStudies.map((cs, idx) => {
//             const isEven = idx % 2 === 0;
//             return (
//               <div
//                 key={idx}
//                 style={{
//                   display: "grid",
//                   gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
//                   gap: "4rem",
//                   alignItems: "center",
//                   marginBottom: idx < caseStudies.length - 1 ? "7rem" : 0,
//                   paddingBottom: idx < caseStudies.length - 1 ? "7rem" : 0,
//                   borderBottom: idx < caseStudies.length - 1 ? "1px solid #f0f0f0" : "none",
//                 }}
//               >
//                 {/* Image column */}
//                 <div style={{ order: isEven ? 0 : 1 }}>
//                   <div style={{
//                     position: "relative",
//                     borderRadius: "1.25rem",
//                     overflow: "hidden",
//                     aspectRatio: "4/5",
//                   }}>
//                     <Image 
  // style={{ height: "auto" }} 
//                       src={cs.imgSrc}
//                       alt={cs.name}
//                       style={{
//                         width: "100%",
//                         height: "100%",
//                         objectFit: "cover",
//                         display: "block",
//                       }}
//                     />
//                     {/* Number badge */}
//                     <div style={{
//                       position: "absolute",
//                       top: "1.25rem",
//                       left: "1.25rem",
//                       background: "#111",
//                       color: "#fff",
//                       fontFamily: "'Playfair Display', serif",
//                       fontSize: "0.85rem",
//                       fontWeight: 600,
//                       padding: "0.35rem 0.8rem",
//                       borderRadius: "100px",
//                       letterSpacing: "0.05em",
//                     }}>
//                       {cs.number}
//                     </div>
//                   </div>
//                 </div>

//                 {/* Text column */}
//                 <div style={{ order: isEven ? 1 : 0 }}>
//                   {/* Meta */}
//                   <div style={{
//                     display: "flex",
//                     gap: "1.5rem",
//                     marginBottom: "1.5rem",
//                     flexWrap: "wrap",
//                   }}>
//                     <span style={{
//                       fontSize: "0.72rem",
//                       letterSpacing: "0.15em",
//                       textTransform: "uppercase",
//                       color: "#999",
//                       fontFamily: "sans-serif",
//                     }}>
//                       {cs.background}
//                     </span>
//                     <span style={{ color: "#ddd" }}>|</span>
//                     <span style={{
//                       fontSize: "0.72rem",
//                       letterSpacing: "0.15em",
//                       textTransform: "uppercase",
//                       color: "#999",
//                       fontFamily: "sans-serif",
//                     }}>
//                       Goal: {cs.goal}
//                     </span>
//                   </div>

//                   {/* Name + subtitle */}
//                   <h3 style={{
//                     fontFamily: "'Playfair Display', serif",
//                     fontSize: "clamp(1.6rem, 2.8vw, 2.2rem)",
//                     fontWeight: 400,
//                     color: "#111",
//                     lineHeight: 1.15,
//                     marginBottom: "0.4rem",
//                   }}>
//                     {cs.name}
//                   </h3>
//                   <p style={{
//                     fontFamily: "sans-serif",
//                     fontSize: "0.85rem",
//                     color: "#888",
//                     marginBottom: "2rem",
//                     letterSpacing: "0.02em",
//                   }}>
//                     {cs.subtitle}
//                   </p>

//                   {/* Challenge */}
//                   <p style={{
//                     fontSize: "0.72rem",
//                     letterSpacing: "0.18em",
//                     textTransform: "uppercase",
//                     color: "#aaa",
//                     fontFamily: "sans-serif",
//                     marginBottom: "0.5rem",
//                   }}>
//                     The Challenge
//                   </p>
//                   <p style={{
//                     fontFamily: "sans-serif",
//                     fontSize: "0.9rem",
//                     color: "#555",
//                     lineHeight: 1.75,
//                     marginBottom: "1.5rem",
//                   }}>
//                     {cs.challenge}
//                   </p>

//                   {/* Approach */}
//                   <p style={{
//                     fontSize: "0.72rem",
//                     letterSpacing: "0.18em",
//                     textTransform: "uppercase",
//                     color: "#aaa",
//                     fontFamily: "sans-serif",
//                     marginBottom: "0.5rem",
//                   }}>
//                     The Approach
//                   </p>
//                   <p style={{
//                     fontFamily: "sans-serif",
//                     fontSize: "0.9rem",
//                     color: "#555",
//                     lineHeight: 1.75,
//                     marginBottom: "1.5rem",
//                   }}>
//                     {cs.approach}
//                   </p>

//                   {/* Results */}
//                   <p style={{
//                     fontSize: "0.72rem",
//                     letterSpacing: "0.18em",
//                     textTransform: "uppercase",
//                     color: "#aaa",
//                     fontFamily: "sans-serif",
//                     marginBottom: "0.75rem",
//                   }}>
//                     The Results
//                   </p>
//                   <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
//                     {cs.results.map((r, ri) => (
//                       <li key={ri} style={{
//                         display: "flex",
//                         alignItems: "flex-start",
//                         gap: "0.75rem",
//                         marginBottom: "0.6rem",
//                         fontFamily: "sans-serif",
//                         fontSize: "0.88rem",
//                         color: "#444",
//                         lineHeight: 1.6,
//                       }}>
//                         <span style={{
//                           marginTop: "0.45rem",
//                           width: "5px",
//                           height: "5px",
//                           borderRadius: "50%",
//                           background: "#111",
//                           flexShrink: 0,
//                           display: "inline-block",
//                         }} />
//                         {r}
//                       </li>
//                     ))}
//                   </ul>
//                 </div>
//               </div>
//             );
//           })}

//           {/* Closing statement */}
//           <div style={{
//             marginTop: "5rem",
//             padding: "3rem",
//             background: "#f9f9f9",
//             borderRadius: "1.25rem",
//             textAlign: "center",
//           }}>
//             <p style={{
//               fontFamily: "'Playfair Display', serif",
//               fontSize: "clamp(1.1rem, 2vw, 1.5rem)",
//               fontWeight: 400,
//               color: "#111",
//               lineHeight: 1.6,
//               maxWidth: "700px",
//               margin: "0 auto 1.5rem",
//             }}>
//               The pattern across these outcomes is not exceptional talent or optimal circumstances.
//               What changed was structure, accountability, and instruction calibrated to the individual.
//             </p>
//             <p style={{
//               fontFamily: "sans-serif",
//               fontSize: "0.9rem",
//               color: "#888",
//               maxWidth: "500px",
//               margin: "0 auto 2rem",
//               lineHeight: 1.7,
//             }}>
//               Your situation is different from any of the above. Your path should be too.
//             </p>
//             <Link
//               href="#pricing"
//               style={{
//                 display: "inline-flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 background: "#111",
//                 color: "#fff",
//                 fontFamily: "sans-serif",
//                 fontWeight: 600,
//                 fontSize: "0.9rem",
//                 padding: "0.85rem 2.5rem",
//                 borderRadius: "100px",
//                 textDecoration: "none",
//                 letterSpacing: "0.03em",
//               }}
//             >
//               Start Your Free Trial
//             </Link>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// }