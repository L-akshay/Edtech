"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  ClipboardCheck,
  GraduationCap,
  ShieldCheck,
  Video,
} from "lucide-react";
import type { HeroContent } from "@/lib/home";
import { useLanguage } from "@/providers/LanguageProvider";

type AuthCta = {
  href: string;
  heroLabel: string;
};

const defaultAuthCta: AuthCta = {
  href: "/login",
  heroLabel: "Login to Dashboard",
};

function HeroSection({
  content,
  authCta = defaultAuthCta,
}: {
  content: HeroContent;
  authCta?: AuthCta;
}) {
  const { t, language } = useLanguage();
  const headline = t.hero.headline || content.headline;
  const subheadline = t.hero.subheadline || content.subheadline;
  const [enrollFor, setEnrollFor] = useState<"myself" | "child">("myself");

  const trustSignals = [
    { label: "Live Quran Classes", icon: Video },
    { label: "Certified Teachers", icon: GraduationCap },
    { label: "Homework Tracking", icon: ClipboardCheck },
    { label: "Safe Private Learning", icon: ShieldCheck },
  ];

  return (
    <section className="relative flex min-h-[calc(100svh-4.5rem)] w-full items-center overflow-hidden pb-12 pt-28 sm:pt-32">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
        src="/hero-section.mp4"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/72 via-black/42 to-black/24" />
      <div className="absolute inset-0 bg-black/18" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />

      <div className="relative z-10 mx-auto grid w-full max-w-[1220px] items-center gap-10 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.72fr)]">
        <div className={`max-w-3xl ${language === "ar" ? "text-right" : ""}`}>
          <div className={`mb-6 flex ${language === "ar" ? "justify-end" : ""}`}>
            <Image
              style={{ height: "auto" }}
              src="/bismillah.png"
              alt="Bismillah"
              className="w-52 brightness-0 invert opacity-90 sm:w-64"
              width={320}
              height={80}
            />
          </div>

          <p className="mb-4 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-accent backdrop-blur">
            Live Quran learning
          </p>

          <h1 className="max-w-4xl whitespace-pre-line font-serif text-[2.5rem] font-bold leading-[1.06] tracking-tight text-white sm:text-[3.25rem] lg:text-[4rem] 2xl:text-[4.5rem]">
            {headline}
          </h1>

          <p className="mt-6 max-w-[660px] text-base leading-8 text-white/80 sm:text-lg">
            {subheadline}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={authCta.href} className="btn-accent px-7 py-3.5">
              {authCta.heroLabel}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-bold text-white shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-primary"
            >
              <BookOpenCheck className="h-4 w-4" />
              Explore Courses
            </Link>
            <Link
              href="#howitworks"
              className="inline-flex items-center justify-center px-4 py-3 text-sm font-bold text-white/80 transition-colors hover:text-white"
            >
              How It Works
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {trustSignals.map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-white/10 p-3 text-white shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/15"
              >
                <Icon className="mb-3 h-5 w-5 text-accent" />
                <p className="text-sm font-semibold leading-5">{label}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-2xl border border-white/20 bg-white/90 p-3 shadow-xl shadow-black/20 md:hidden">
            <p className="px-2 pb-2 text-sm font-semibold text-muted-foreground">
              {t.hero.enrollFor}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {[
                ["myself", t.hero.mySelf],
                ["child", t.hero.myChild],
              ].map(([value, label]) => (
                <label
                  key={value}
                  className={`cursor-pointer rounded-full px-4 py-2 text-center text-sm font-semibold transition-all ${
                    enrollFor === value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/60 text-muted-foreground"
                  }`}
                >
                  <input
                    type="radio"
                    name="mobileEnrollFor"
                    value={value}
                    checked={enrollFor === value}
                    onChange={() => setEnrollFor(value as "myself" | "child")}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
            <Link
              href={`/#contact-cta?for=${enrollFor}`}
              className="btn-dark mt-3 w-full px-5 py-2.5 text-sm"
            >
              {t.hero.startNow}
            </Link>
          </div>
        </div>

        <div className="relative hidden min-w-0 lg:block">
          <div className="absolute -left-8 top-12 h-36 w-36 rounded-full border border-accent/20" />
          <div className="relative min-w-0 overflow-hidden rounded-2xl border border-white/20 bg-white/92 p-5 shadow-2xl shadow-black/25 backdrop-blur">
            <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
                  Learning dashboard
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-primary">
                  Live class, homework, progress
                </h2>
              </div>
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                LIVE
              </span>
            </div>
            <div className="space-y-4">
              {[
                ["Today", "Personalized Tajweed lesson"],
                ["Practice", "Homework reviewed after class"],
                ["Progress", "Reading goals tracked weekly"],
              ].map(([kicker, text]) => (
                <div
                  key={kicker}
                  className="rounded-2xl border border-border/80 bg-background/60 p-4"
                >
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    {kicker}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-primary">
                    {text}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-2xl bg-primary p-4 text-primary-foreground">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">Safe private classroom</p>
                <ShieldCheck className="h-5 w-5 text-accent" />
              </div>
              <p className="mt-2 text-xs leading-5 text-primary-foreground/70">
                Private dashboards keep students, parents, and teachers focused.
              </p>
            </div>
          </div>
        </div>

        <div className="hidden rounded-full border border-white/25 bg-white/94 p-2 shadow-xl shadow-black/20 backdrop-blur md:col-span-2 md:block">
          <div className="flex items-center gap-2">
            <span className="px-4 text-sm font-semibold text-muted-foreground">
              {t.hero.enrollFor}
            </span>
            <div className="flex flex-1 items-center justify-center gap-2">
              {[
                ["myself", t.hero.mySelf],
                ["child", t.hero.myChild],
              ].map(([value, label]) => (
                <label
                  key={value}
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                    enrollFor === value
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <input
                    type="radio"
                    name="enrollFor"
                    value={value}
                    checked={enrollFor === value}
                    onChange={() => setEnrollFor(value as "myself" | "child")}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
            <Link
              href={`/#contact-cta?for=${enrollFor}`}
              className="btn-dark px-5 py-2.5 text-sm"
            >
              {t.hero.startNow}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
