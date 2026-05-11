"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { NavbarLanding } from "@/components/NavbarLanding";
import FooterSection from "@/components/FooterSection";
import { useLanguage } from "@/providers/LanguageProvider";

/* ── tiny icons ─────────────────────────────────────────────────── */
const Star = ({size=20,filled=true}:{size?:number;filled?:boolean}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth="2"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
);
const Check = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);

/* ── game data (mode → lesson IDs) ──────────────────────────────── */
const MODE_LESSONS: Record<string,string[]> = {
  arabicLetters: ["alif","baa","taa","thaa","jeem","haa","khaa"],
  shortSurahs: ["surahFatiha","surahIkhlaas","surahFalaq","surahNaas","surahKawthar"],
  dailyDuas: ["beforeEating","afterEating","beforeSleeping","wakingUp"],
  namazBasics: ["salahSteps","tashahhud","duroodShareef","afterSalahDua"],
};
const ALL_LESSONS = Object.values(MODE_LESSONS).flat();
const MODE_ICONS: Record<string,string> = { arabicLetters:"📖", shortSurahs:"🕌", dailyDuas:"🤲", namazBasics:"🧎" };

/* Real Quran audio from free CDN (Mishary Rashid Alafasy recitation)
   Format: https://cdn.islamic.network/quran/audio/128/ar.alafasy/{ayahNumber}.mp3
   ayahNumber is the absolute ayah number in the Quran (1-6236)
   Surah Al-Fatiha = ayahs 1-7, Al-Ikhlas = 6222-6225, etc. */
const AUDIO_URLS: Record<string,string> = {
  surahFatiha:  "https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3",
  surahIkhlaas: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/6222.mp3",
  surahFalaq:   "https://cdn.islamic.network/quran/audio/128/ar.alafasy/6226.mp3",
  surahNaas:    "https://cdn.islamic.network/quran/audio/128/ar.alafasy/6231.mp3",
  surahKawthar: "https://cdn.islamic.network/quran/audio/128/ar.alafasy/6205.mp3",
};

/* ── level helpers ──────────────────────────────────────────────── */
function getLevel(stars:number, r:any) {
  if (stars >= 20) return { name: r.quranStar, num: 4, next: null, pct: 100 };
  if (stars >= 10) return { name: r.levelThree, num: 3, next: r.quranStar, pct: ((stars-10)/10)*100 };
  if (stars >= 5)  return { name: r.levelTwo, num: 2, next: r.levelThree, pct: ((stars-5)/5)*100 };
  return { name: r.levelOne, num: 1, next: r.levelTwo, pct: (stars/5)*100 };
}

/* ════════════════════════════════════════════════════════════════ */
export default function QuranQuestPage() {
  const { t, language } = useLanguage();
  const isAr = language === "ar";
  const d = t.playAndLearn;

  const panelRef = useRef<HTMLDivElement>(null);

  /* state */
  const [mode, setMode] = useState("arabicLetters");
  const [lessonId, setLessonId] = useState("alif");
  const [tab, setTab] = useState<"listen"|"repeat"|"read"|"practice"|"quiz">("read");
  const [completed, setCompleted] = useState<string[]>([]);
  const [stars, setStars] = useState(0);
  const [toast, setToast] = useState("");
  const [quizOpts, setQuizOpts] = useState<{text:string;ok:boolean}[]>([]);
  const [quizState, setQuizState] = useState<"idle"|"correct"|"wrong">("idle");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [slowMode, setSlowMode] = useState(false);

  /* hydrate localStorage */
  useEffect(() => {
    try {
      const c = localStorage.getItem("qq_completed");
      const s = localStorage.getItem("qq_stars");
      if (c) setCompleted(JSON.parse(c));
      if (s) setStars(Number(s));
    } catch {}
  }, []);

  const persist = useCallback((c:string[], s:number) => {
    try { localStorage.setItem("qq_completed", JSON.stringify(c)); localStorage.setItem("qq_stars", String(s)); } catch {}
  }, []);

  /* derived */
  const lessons = MODE_LESSONS[mode];
  const lesson = (d.lessons as any)[lessonId];
  const isCompleted = completed.includes(lessonId);
  const lvl = getLevel(stars, d.rewards);
  const hasAudio = !!AUDIO_URLS[lessonId];

  /* actions */
  const pickLesson = (id:string) => { setLessonId(id); setTab(AUDIO_URLS[id] ? "listen" : "read"); setQuizState("idle"); if (window.innerWidth < 1024 && panelRef.current) setTimeout(()=>panelRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),80); };
  const pickMode = (m:string) => { setMode(m); const first = MODE_LESSONS[m][0]; setLessonId(first); setTab(AUDIO_URLS[first] ? "listen" : "read"); setQuizState("idle"); };
  const flash = useCallback((msg:string) => { setToast(msg); setTimeout(()=>setToast(""),3000); }, []);

  /* ── audio playback using real Quran CDN ── */
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playAudio = useCallback(() => {
    const url = AUDIO_URLS[lessonId];
    if (!url) {
      // No audio file mapped for this lesson yet
      flash("🔇 " + d.gamePanel.audioComingSoon);
      return;
    }

    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    setIsSpeaking(true);
    const audio = new Audio(url);
    audio.playbackRate = slowMode ? 0.7 : 1;
    audioRef.current = audio;

    audio.onended = () => { setIsSpeaking(false); audioRef.current = null; };
    audio.onerror = () => { setIsSpeaking(false); audioRef.current = null; flash("⚠ Audio failed to load."); };

    audio.play().catch(() => {
      setIsSpeaking(false);
      flash("⚠ Audio failed to play.");
    });
  }, [lessonId, slowMode, d.gamePanel.audioComingSoon, flash]);

  const completeLesson = () => {
    if (isCompleted) return;
    const nc = [...completed, lessonId];
    const ns = stars + 1;
    setCompleted(nc); setStars(ns); persist(nc, ns);
    flash(d.gamePanel.completedMessage);
  };

  /* quiz */
  useEffect(() => {
    if (tab !== "quiz" || !lesson) return;
    setQuizState("idle");
    const pool = lessons.filter(id => id !== lessonId);
    const shuffled = [...pool].sort(()=>0.5-Math.random()).slice(0,2);
    const opts = [
      { text: lesson.meaning, ok: true },
      ...shuffled.map((id:string) => ({ text: (d.lessons as any)[id]?.meaning || "—", ok: false }))
    ].sort(()=>0.5-Math.random());
    setQuizOpts(opts);
  }, [tab, lessonId]);

  const answerQuiz = (ok:boolean) => {
    if (ok) {
      setQuizState("correct");
      if (!isCompleted) { const nc=[...completed,lessonId]; const ns=stars+1; setCompleted(nc); setStars(ns); persist(nc,ns); }
    } else setQuizState("wrong");
  };

  /* ── render ───────────────────────────────────────────────────── */
  return (
    <div className="w-full min-h-screen bg-[#f8f6f1] text-[#1a1a1a]">
      <NavbarLanding />
      <main className="pt-20 md:pt-28 pb-0">

        {/* ═══ HERO ═══ */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#0f3e30] via-[#145239] to-[#0a2b21] text-white py-16 md:py-24 px-6">
          <div className="absolute inset-0 opacity-[0.04]" style={{backgroundImage:"radial-gradient(circle,#d9b368 1px,transparent 1px)",backgroundSize:"32px 32px"}} />
          <div className="max-w-[1200px] mx-auto relative z-10 flex flex-col lg:flex-row items-center gap-12">
            {/* text */}
            <div className={`flex-1 text-center ${isAr?"lg:text-right":"lg:text-left"}`}>
              <span className="inline-block bg-[#d9b368]/20 text-[#d9b368] font-bold tracking-widest uppercase text-xs px-5 py-2 rounded-full mb-6 border border-[#d9b368]/30">{d.hero.badge}</span>
              <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 leading-[1.1] tracking-tight">{d.hero.title}</h1>
              <p className="text-lg md:text-xl text-white/75 max-w-lg mb-10 leading-relaxed mx-auto lg:mx-0">{d.hero.subtitle}</p>
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                <button onClick={()=>panelRef.current?.scrollIntoView({behavior:"smooth"})} className="bg-[#d9b368] text-[#0f3e30] px-8 py-4 rounded-2xl text-lg font-bold hover:bg-[#c8a555] transition-all shadow-lg shadow-[#d9b368]/20 hover:-translate-y-0.5 active:translate-y-0">{d.hero.startGame}</button>
                <Link href="#cta-bottom" className="border-2 border-white/25 text-white px-8 py-4 rounded-2xl text-lg font-bold hover:bg-white/10 transition-all">{d.hero.bookTrial}</Link>
              </div>
              <div className="flex flex-wrap gap-2 mt-8 justify-center lg:justify-start">
                {d.hero.badges.map((b:string,i:number)=>(<span key={i} className="bg-white/10 border border-white/10 text-white/80 text-xs font-semibold px-3 py-1.5 rounded-full">{b}</span>))}
              </div>
            </div>
            {/* dashboard card */}
            <div className="flex-1 flex justify-center w-full max-w-sm lg:max-w-md">
              <div className="w-full bg-white/10 backdrop-blur-lg border border-white/15 rounded-3xl p-8 shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[#d9b368] font-bold text-sm uppercase tracking-wider">{d.hero.level} {lvl.num}</span>
                  <span className="text-white/60 text-sm font-semibold">{lvl.name}</span>
                </div>
                <div className="w-full h-3 bg-white/10 rounded-full overflow-hidden mb-6"><div className="h-full bg-gradient-to-r from-[#d9b368] to-[#f0d590] rounded-full transition-all duration-700" style={{width:`${lvl.pct}%`}}/></div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="bg-white/5 rounded-2xl p-4"><p className="text-2xl font-bold text-[#d9b368]">{stars}</p><p className="text-xs text-white/50 mt-1">{d.hero.stars}</p></div>
                  <div className="bg-white/5 rounded-2xl p-4"><p className="text-2xl font-bold text-white">{completed.length}</p><p className="text-xs text-white/50 mt-1">{d.rewards.completedLessons}</p></div>
                  <div className="bg-white/5 rounded-2xl p-4"><p className="text-2xl font-bold text-white">{ALL_LESSONS.length}</p><p className="text-xs text-white/50 mt-1">Total</p></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ GAME AREA ═══ */}
        <section className="py-12 md:py-20 px-6" ref={panelRef}>
          <div className="max-w-[1400px] mx-auto" dir={isAr?"rtl":"ltr"}>

            {/* mode selector */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              {Object.keys(MODE_LESSONS).map(m => {
                const active = mode===m;
                return (
                  <button key={m} onClick={()=>pickMode(m)} className={`p-5 rounded-2xl border-2 transition-all text-center flex flex-col items-center gap-2 ${active?"bg-[#0f3e30] border-[#0f3e30] text-white shadow-lg shadow-[#0f3e30]/15":"bg-white border-gray-200 text-gray-700 hover:border-[#d9b368] hover:shadow-md"}`}>
                    <span className="text-3xl">{MODE_ICONS[m]}</span>
                    <span className="font-bold text-sm">{(d.modes as any)[m]}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* lesson cards */}
              <div className="flex-1 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {lessons.map(id => {
                    const l = (d.lessons as any)[id];
                    if (!l) return null;
                    const done = completed.includes(id);
                    const sel = lessonId===id;
                    return (
                      <button key={id} onClick={()=>pickLesson(id)} className={`relative p-5 rounded-2xl border-2 transition-all text-start flex flex-col gap-3 group ${sel?"bg-[#0f3e30] border-[#0f3e30] text-white shadow-lg":"bg-white border-gray-200 hover:border-[#0f3e30]/40 hover:shadow-md"}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <p className={`text-2xl font-bold font-serif leading-none mb-1 ${sel?"text-[#d9b368]":"text-[#0f3e30]"}`} dir="rtl">{l.sampleText}</p>
                            <h3 className={`font-bold text-base truncate ${sel?"text-white":"text-gray-900"}`}>{isAr?l.arabicTitle:l.title}</h3>
                            <p className={`text-xs truncate ${sel?"text-white/60":"text-gray-500"}`}>{l.transliteration}</p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            {AUDIO_URLS[id] && <span className={`text-xs ${sel?"text-[#d9b368]":"text-[#0f3e30]/50"}`} title="Audio available">🔊</span>}
                            {done && <div className={`w-7 h-7 rounded-full flex items-center justify-center ${sel?"bg-[#d9b368] text-[#0f3e30]":"bg-green-100 text-green-600"}`}><Check/></div>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-auto">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${sel?"bg-white/15 text-white/80":"bg-gray-100 text-gray-500"}`}>{l.difficulty || d.lessonLabels.beginner}</span>
                          <span className={`text-[10px] font-semibold ${sel?"text-white/50":"text-gray-400"}`}>{l.duration} {d.lessonLabels.min}</span>
                          {done && <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${sel?"bg-[#d9b368]/20 text-[#d9b368]":"bg-green-50 text-green-600"}`}>{d.lessonLabels.completed}</span>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* practice panel */}
              <div className="w-full lg:w-[460px] flex-shrink-0">
                <div className="sticky top-24 bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden flex flex-col" style={{minHeight:560}}>
                  {/* header */}
                  <div className="bg-gradient-to-br from-[#0f3e30] to-[#145239] p-6 text-white">
                    <p className="text-[#d9b368] text-xs font-bold uppercase tracking-widest mb-2">{d.gamePanel.selectedLesson}</p>
                    <h2 className="font-serif text-2xl font-bold leading-tight">{lesson ? (isAr?lesson.arabicTitle:lesson.title) : "..."}</h2>
                    <p className="text-white/60 text-sm mt-1">{lesson?.transliteration}</p>
                  </div>

                  {/* mode tabs — dynamic based on audio availability */}
                  <div className="flex border-b border-gray-100 bg-gray-50/80">
                    {(hasAudio
                      ? ["listen","repeat","practice","quiz"] as const
                      : ["read","practice","quiz"] as const
                    ).map(t2 => (
                      <button key={t2} onClick={()=>{setTab(t2);setQuizState("idle");}} className={`flex-1 py-3.5 text-xs font-bold transition-all border-b-2 ${tab===t2?"border-[#0f3e30] text-[#0f3e30] bg-white":"border-transparent text-gray-400 hover:text-gray-600"}`}>
                        {(d.gamePanel as any)[t2]}
                      </button>
                    ))}
                  </div>

                  {/* content */}
                  <div className="flex-1 p-6 flex flex-col overflow-y-auto">
                    {lesson && tab === "quiz" && (
                      <div className="flex flex-col h-full">
                        <p className="font-bold text-lg text-[#0f3e30] mb-2">{d.quiz.title}</p>
                        <p className="text-gray-600 mb-1 text-sm">{d.quiz.chooseAnswer}</p>
                        <p className="font-serif text-3xl text-[#0f3e30] mb-6 text-center py-4" dir="rtl">{lesson.sampleText}</p>
                        <div className="flex flex-col gap-3">
                          {quizOpts.map((o,i) => (
                            <button key={i} onClick={()=>answerQuiz(o.ok)} disabled={quizState!=="idle"} className={`p-4 rounded-xl border-2 text-start font-medium transition-all text-sm ${quizState==="idle"?"bg-white border-gray-200 hover:border-[#0f3e30] hover:shadow":o.ok?"bg-green-50 border-green-400 text-green-800":"bg-gray-50 border-gray-200 opacity-40"}`}>{o.text}</button>
                          ))}
                        </div>
                        {quizState==="correct" && <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 font-bold text-center flex items-center justify-center gap-2"><Star size={18}/>{d.quiz.correct}</div>}
                        {quizState==="wrong" && <div className="mt-6 text-center"><p className="text-red-500 font-bold mb-2">{d.quiz.wrong}</p><button onClick={()=>setQuizState("idle")} className="text-sm font-bold text-[#0f3e30] underline">{d.quiz.tryAgain}</button></div>}
                      </div>
                    )}

                    {lesson && tab === "practice" && (
                      <div className="flex flex-col items-center justify-center h-full text-center gap-6">
                        <p className="font-serif text-6xl text-[#0f3e30]" dir="rtl">{lesson.sampleText}</p>
                        <p className="text-gray-500 text-lg">{lesson.transliteration}</p>
                        <div className="bg-[#0f3e30]/5 rounded-xl p-4 max-w-xs"><p className="text-sm text-[#0f3e30] font-medium">{d.gamePanel.practiceInstruction}</p></div>
                        <p className="bg-gray-50 p-3 rounded-xl text-sm text-gray-600 font-medium max-w-xs">{lesson.meaning}</p>
                      </div>
                    )}

                    {/* ── Read tab (non-audio lessons) ── */}
                    {lesson && tab === "read" && (
                      <div className="flex flex-col items-center justify-center h-full text-center gap-6">
                        <p className="font-serif text-7xl text-[#0f3e30] leading-none" dir="rtl">{lesson.sampleText}</p>
                        <p className="text-gray-500 text-lg">{lesson.transliteration}</p>
                        <p className="text-gray-700 font-medium text-base bg-gray-50 px-5 py-3 rounded-xl max-w-xs">{lesson.meaning}</p>
                        <div className="bg-[#0f3e30]/5 rounded-xl p-4 max-w-xs">
                          <p className="text-sm text-[#0f3e30] font-medium">{d.gamePanel.practiceInstruction}</p>
                        </div>
                      </div>
                    )}

                    {/* ── Listen / Repeat tabs (audio lessons only) ── */}
                    {lesson && (tab === "listen" || tab === "repeat") && (
                      <div className="flex flex-col items-center justify-center h-full text-center gap-6">
                        <p className={`font-serif text-7xl text-[#0f3e30] leading-none transition-all duration-300 ${isSpeaking ? "scale-110 text-[#d9b368]" : ""}`} dir="rtl">{lesson.sampleText}</p>
                        <p className="text-gray-500 text-lg">{lesson.transliteration}</p>
                        <p className="text-gray-700 font-medium text-base bg-gray-50 px-5 py-3 rounded-xl max-w-xs">{lesson.meaning}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <button onClick={()=>setSlowMode(!slowMode)} className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${slowMode ? "border-[#d9b368] bg-[#d9b368]/10 text-[#d9b368]" : "border-gray-200 text-gray-400 hover:border-gray-400"}`} title="Slow Mode">🐢</button>
                          <button onClick={playAudio} disabled={isSpeaking} className={`w-16 h-16 rounded-full text-white flex items-center justify-center shadow-lg hover:scale-105 transition-all ${isSpeaking ? "bg-[#d9b368] animate-pulse" : "bg-[#0f3e30] hover:bg-[#0a2b21]"}`}>{isSpeaking ? <span className="text-lg">🔊</span> : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>}</button>
                          {tab === "repeat" && <button onClick={()=>{playAudio(); setTimeout(playAudio,4000);}} className="w-10 h-10 rounded-full border-2 border-gray-200 text-gray-400 flex items-center justify-center hover:border-[#0f3e30] hover:text-[#0f3e30] transition-all" title="Repeat">🔁</button>}
                        </div>
                        {isSpeaking && <p className="text-sm text-[#0f3e30] font-semibold animate-pulse">{tab === "listen" ? d.gamePanel.listen : d.gamePanel.repeat}...</p>}
                      </div>
                    )}
                  </div>

                  {/* bottom bar */}
                  <div className="p-4 border-t border-gray-100 bg-gray-50/50">
                    <button onClick={completeLesson} disabled={isCompleted} className={`w-full py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all ${isCompleted?"bg-green-100 text-green-700":"bg-[#d9b368] text-[#0f3e30] hover:bg-[#c8a555] shadow-md active:shadow-sm"}`}>
                      {isCompleted ? <><Check/>{d.lessonLabels.completed}</> : <><Star size={18}/>{d.gamePanel.completeLesson}</>}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ REWARDS STRIP ═══ */}
        <section className="py-12 px-6 bg-white border-y border-gray-200">
          <div className="max-w-[900px] mx-auto">
            <h2 className="font-serif text-3xl font-bold text-[#0f3e30] text-center mb-8">{d.rewards.title}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-[#0f3e30]/5 rounded-2xl p-6 text-center"><p className="text-3xl font-bold text-[#d9b368]">{stars}</p><p className="text-sm text-gray-600 mt-1 font-medium">{d.rewards.totalStars}</p></div>
              <div className="bg-[#0f3e30]/5 rounded-2xl p-6 text-center"><p className="text-3xl font-bold text-[#0f3e30]">{completed.length}</p><p className="text-sm text-gray-600 mt-1 font-medium">{d.rewards.completedLessons}</p></div>
              <div className="bg-[#0f3e30]/5 rounded-2xl p-6 text-center"><p className="text-xl font-bold text-[#0f3e30]">{lvl.name}</p><p className="text-sm text-gray-600 mt-1 font-medium">{d.rewards.currentLevel}</p></div>
              <div className="bg-[#0f3e30]/5 rounded-2xl p-6 text-center"><div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mb-2"><div className="h-full bg-[#d9b368] rounded-full transition-all duration-700" style={{width:`${lvl.pct}%`}}/></div><p className="text-sm text-gray-600 font-medium">{lvl.next ? `${d.rewards.nextLevel}: ${lvl.next}` : "🎉"}</p></div>
            </div>
          </div>
        </section>

        {/* ═══ PARENT SECTION ═══ */}
        <section className="py-20 px-6 bg-[#f8f6f1]">
          <div className="max-w-[900px] mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-[#0f3e30] mb-10">{d.parentSection.title}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {d.parentSection.items.map((item:string,i:number) => (
                <div key={i} className={`bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-start gap-3 ${isAr?"flex-row-reverse text-right":"text-left"}`}>
                  <div className="w-6 h-6 rounded-full bg-[#d9b368]/20 text-[#d9b368] flex items-center justify-center flex-shrink-0 mt-0.5"><Check/></div>
                  <span className="text-gray-700 font-medium text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ CTA ═══ */}
        <section id="cta-bottom" className="py-20 px-6 bg-gradient-to-br from-[#0f3e30] to-[#0a2b21] text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-[0.04]" style={{backgroundImage:"radial-gradient(circle,#d9b368 1px,transparent 1px)",backgroundSize:"32px 32px"}} />
          <div className="max-w-[700px] mx-auto text-center relative z-10">
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6 leading-tight">{d.cta.title}</h2>
            <p className="text-white/75 text-lg mb-10 leading-relaxed">{d.cta.description}</p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="#contact-cta" className="bg-[#d9b368] text-[#0f3e30] px-10 py-5 rounded-2xl text-lg font-bold hover:bg-[#c8a555] transition-all shadow-lg">{d.cta.bookTrial}</Link>
              <Link href="/courses" className="border-2 border-white/25 text-white px-10 py-5 rounded-2xl text-lg font-bold hover:bg-white/10 transition-all">{d.cta.viewCourses}</Link>
            </div>
          </div>
        </section>
      </main>

      {/* toast */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white border border-green-200 shadow-2xl px-6 py-4 rounded-2xl flex items-center gap-3 z-50 animate-bounce">
          <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center"><Check/></div>
          <p className="font-bold text-gray-800 text-sm">{toast}</p>
        </div>
      )}
      <FooterSection />
    </div>
  );
}
